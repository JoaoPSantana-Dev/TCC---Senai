"use client";

import { useId, useRef, useState, type ChangeEvent } from "react";
import { alerta } from "@/lib/alerta";
import {
  avisarHorariosAtualizados,
  enviarPlanilha,
  extensoesPlanilha,
  lerFalhaImportacao,
  mensagemDeErro,
  modosImportacao,
  nomesDias,
  validarArquivoPlanilha,
  type FalhaImportacao,
  type ModoImportacao,
  type ProblemaPlanilha,
  type ResumoImportacao,
} from "@/lib/horariosAula";
import { JanelaHorarios } from "./JanelaHorarios";
import {
  botaoPrimario,
  botaoSecundario,
  classeErro,
  classeRotulo,
  focoVisivel,
} from "./estilos";

type Fase = "vazio" | "conferindo" | "conferida" | "importando";

// passo 1: escolhe a planilha e o app só confere com validar=true, sem gravar nada
// passo 2: com o resumo na tela, o administrador confirma e aí sim grava
export function ImportarPlanilhaModal({ aoFechar }: { aoFechar: () => void }) {
  const idArquivo = useId();
  const pedidoAtual = useRef(0); // ignora a resposta de uma conferência que já ficou velha

  const [arquivo, setArquivo] = useState<File | null>(null);
  const [modo, setModo] = useState<ModoImportacao>("substituir");
  const [fase, setFase] = useState<Fase>("vazio");
  const [resumo, setResumo] = useState<ResumoImportacao | null>(null);
  const [falha, setFalha] = useState<FalhaImportacao | null>(null);
  const [erroArquivo, setErroArquivo] = useState<string | null>(null);

  async function conferir(escolhido: File) {
    const pedido = ++pedidoAtual.current;
    setFase("conferindo");
    setResumo(null);
    setFalha(null);

    try {
      const { ok, dados } = await enviarPlanilha(escolhido, modo, true);
      if (pedido !== pedidoAtual.current) return;

      if (ok) {
        setResumo(dados as ResumoImportacao);
        setFase("conferida");
      } else {
        setFalha(
          lerFalhaImportacao(dados, "Não foi possível conferir a planilha"),
        );
        setFase("vazio");
      }
    } catch {
      if (pedido !== pedidoAtual.current) return;
      setFalha(lerFalhaImportacao(null, "Falha ao conectar com o servidor"));
      setFase("vazio");
    }
  }

  function aoEscolherArquivo(evento: ChangeEvent<HTMLInputElement>) {
    const escolhido = evento.target.files?.[0] ?? null;
    pedidoAtual.current++; // cancela qualquer conferência em andamento
    setResumo(null);
    setFalha(null);

    if (!escolhido) {
      setArquivo(null);
      setErroArquivo(null);
      setFase("vazio");
      return;
    }

    const problema = validarArquivoPlanilha(escolhido);
    setErroArquivo(problema);
    if (problema) {
      setArquivo(null);
      setFase("vazio");
      evento.target.value = "";
      return;
    }

    setArquivo(escolhido);
    void conferir(escolhido);
  }

  async function importar() {
    if (!arquivo || !resumo) return;

    if (modo === "substituir") {
      const confirmou = await alerta.confirmar({
        titulo: "Substituir todos os horários?",
        descricao:
          "Todos os horários atuais serão apagados e trocados pelos da planilha. Isso não pode ser desfeito.",
        textoConfirmar: "Substituir",
        alertaPerigo: true,
      });
      if (!confirmou) return;
    }

    setFase("importando");
    try {
      const { ok, dados } = await enviarPlanilha(arquivo, modo, false);
      if (!ok) {
        alerta.erro(
          "Não foi possível importar",
          mensagemDeErro(dados, "Tente de novo em instantes"),
        );
        setFalha(lerFalhaImportacao(dados, "Não foi possível importar"));
        setFase("conferida");
        return;
      }

      const salvo = dados as ResumoImportacao;
      alerta.sucesso(
        "Horários importados",
        `${salvo.totalAulas} aulas em ${salvo.turmas.length} turma(s)`,
      );
      avisarHorariosAtualizados();
      aoFechar();
    } catch {
      alerta.erro("Falha ao conectar com o servidor");
      setFase("conferida");
    }
  }

  const ocupado = fase === "conferindo" || fase === "importando";

  return (
    <JanelaHorarios
      titulo="Importar planilha"
      descricao="Envie o Excel (.xlsx) ou um .csv com os horários das turmas"
      aoFechar={aoFechar}
      rodape={
        <>
          <button
            type="button"
            onClick={aoFechar}
            disabled={fase === "importando"}
            className={botaoSecundario}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={importar}
            disabled={fase !== "conferida" || !resumo}
            className={botaoPrimario}
          >
            {fase === "importando"
              ? "Importando..."
              : resumo
                ? `Importar ${resumo.totalAulas} aulas`
                : "Importar"}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <p className="text-sm text-zinc-600">
          A primeira linha da tabela precisa ter as colunas{" "}
          <strong className="font-semibold text-zinc-800">
            Turma, Dia, Início, Fim e Disciplina
          </strong>
          . Professor e Sala são opcionais. Se houver qualquer erro, nada é
          salvo.
        </p>

        <div className="flex flex-col gap-1">
          <label htmlFor={idArquivo} className={classeRotulo}>
            Planilha
          </label>
          <input
            id={idArquivo}
            type="file"
            accept={extensoesPlanilha}
            onChange={aoEscolherArquivo}
            disabled={fase === "importando"}
            aria-invalid={erroArquivo ? true : undefined}
            className={`w-full rounded-xl border border-zinc-300 bg-white p-2 text-sm file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-red-600 file:px-4 file:py-1.5 file:text-sm file:font-semibold file:text-white hover:border-zinc-400 file:hover:cursor-pointer file:hover:bg-red-700 ${focoVisivel}`}
          />
          {erroArquivo && <p className={classeErro}>{erroArquivo}</p>}
        </div>

        <fieldset
          className="flex flex-col gap-2"
          disabled={fase === "importando"}
        >
          <legend className={`${classeRotulo} mb-1`}>
            O que fazer com os horários atuais
          </legend>
          {modosImportacao.map((opcao) => (
            <label
              key={opcao.valor}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 ${
                modo === opcao.valor
                  ? "border-red-600 bg-red-50"
                  : "border-zinc-200 hover:border-zinc-400"
              }`}
            >
              <input
                type="radio"
                name="modo-importacao"
                value={opcao.valor}
                checked={modo === opcao.valor}
                onChange={() => setModo(opcao.valor)}
                className="mt-1 accent-red-600"
              />
              <span className="flex flex-col">
                <span className="text-sm font-semibold text-zinc-900">
                  {opcao.titulo}
                </span>
                <span className="text-sm text-zinc-600">{opcao.descricao}</span>
              </span>
            </label>
          ))}
        </fieldset>

        <div aria-live="polite">
          {ocupado && fase === "conferindo" && (
            <p role="status" className="text-sm text-zinc-600">
              Conferindo a planilha...
            </p>
          )}

          {falha && <ResultadoFalha falha={falha} />}
          {resumo && fase !== "conferindo" && (
            <ResultadoConferencia resumo={resumo} />
          )}
        </div>
      </div>
    </JanelaHorarios>
  );
}

//=============================================================================

function ResultadoFalha({ falha }: { falha: FalhaImportacao }) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
    >
      <p className="text-sm font-semibold text-red-800">{falha.mensagem}</p>
      {falha.erros.length > 0 && (
        <ListaProblemas
          problemas={falha.erros}
          total={falha.totalErros}
          rotuloTotal="erros"
        />
      )}
      {falha.avisos.length > 0 && (
        <ListaProblemas
          titulo="Avisos"
          problemas={falha.avisos}
          total={falha.avisos.length}
          rotuloTotal="avisos"
        />
      )}
    </div>
  );
}

function ResultadoConferencia({ resumo }: { resumo: ResumoImportacao }) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
      <p className="text-sm font-semibold text-zinc-900">
        Planilha conferida: {resumo.totalAulas} aulas em {resumo.turmas.length}{" "}
        turma(s). Nada foi salvo ainda.
      </p>

      <ul className="flex flex-wrap gap-2">
        {resumo.turmas.map((item) => (
          <li
            key={item.turma}
            className="rounded-full border border-zinc-300 bg-white px-3 py-1 text-xs text-zinc-800"
          >
            {item.turma}: {item.aulas} aulas
          </li>
        ))}
      </ul>

      {resumo.abasIgnoradas.length > 0 && (
        <p className="text-sm text-zinc-600">
          Abas ignoradas por não terem a tabela:{" "}
          {resumo.abasIgnoradas.join(", ")}
        </p>
      )}

      {resumo.avisos.length > 0 && (
        <ListaProblemas
          titulo="Avisos (não impedem a importação)"
          problemas={resumo.avisos}
          total={resumo.totalAvisos}
          rotuloTotal="avisos"
        />
      )}

      {resumo.previa && resumo.previa.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-zinc-800">
            Prévia das primeiras {resumo.previa.length} aulas
          </p>
          <div className="max-h-64 overflow-auto rounded-lg border border-zinc-200 bg-white">
            <table className="w-full min-w-xl border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-zinc-100 text-zinc-700">
                <tr>
                  <th scope="col" className="p-2 font-medium">
                    Turma
                  </th>
                  <th scope="col" className="p-2 font-medium">
                    Dia
                  </th>
                  <th scope="col" className="p-2 font-medium">
                    Horário
                  </th>
                  <th scope="col" className="p-2 font-medium">
                    Disciplina
                  </th>
                  <th scope="col" className="p-2 font-medium">
                    Professor
                  </th>
                  <th scope="col" className="p-2 font-medium">
                    Sala
                  </th>
                </tr>
              </thead>
              <tbody>
                {resumo.previa.map((aula, indice) => (
                  <tr key={indice} className="border-t border-zinc-200">
                    <td className="p-2">{aula.turma}</td>
                    <td className="p-2">{nomesDias[aula.diaSemana]}</td>
                    <td className="p-2 whitespace-nowrap">
                      {aula.horaInicio} às {aula.horaFim}
                    </td>
                    <td className="p-2">{aula.disciplina}</td>
                    <td className="p-2">{aula.professor ?? "-"}</td>
                    <td className="p-2">{aula.sala ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function ListaProblemas({
  titulo,
  problemas,
  total,
  rotuloTotal,
}: {
  titulo?: string;
  problemas: ProblemaPlanilha[];
  total: number;
  rotuloTotal: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      {titulo && <p className="text-sm font-medium text-zinc-800">{titulo}</p>}
      <ul className="max-h-48 list-disc space-y-1 overflow-y-auto pl-5 text-sm text-zinc-800">
        {problemas.map((problema, indice) => (
          <li key={indice}>
            Aba {problema.aba}, linha {problema.linha}
            {problema.coluna ? `, coluna ${problema.coluna}` : ""}:{" "}
            {problema.mensagem}
          </li>
        ))}
      </ul>
      {total > problemas.length && (
        <p className="text-xs text-zinc-600">
          Mostrando {problemas.length} de {total} {rotuloTotal}
        </p>
      )}
    </div>
  );
}
