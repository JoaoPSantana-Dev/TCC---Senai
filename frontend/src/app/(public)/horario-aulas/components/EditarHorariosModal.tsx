"use client";

import { useEffect, useId, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { alerta } from "@/lib/alerta";
import {
  aulaParaFormulario,
  aulaVazia,
  avisarHorariosAtualizados,
  buscarHorarios,
  buscarTurmas,
  chamarHorarios,
  dadosParaEnvio,
  mensagemDeErro,
  nomeDaSala,
  nomesDias,
  turmaBase,
  type DadosAula,
  type HorarioAula,
} from "@/lib/horariosAula";
import { FormularioAula } from "./FormularioAula";
import { JanelaHorarios } from "./JanelaHorarios";
import {
  botaoPerigo,
  botaoPrimario,
  botaoSecundario,
  classeCampo,
  classeRotulo,
} from "./estilos";

// "nova" abre o formulário vazio, uma aula abre o formulário preenchido, null mostra a lista
type Edicao = "nova" | HorarioAula | null;

interface HorariosCarregados {
  turma: string;
  horarios: HorarioAula[];
}

export function EditarHorariosModal({ aoFechar }: { aoFechar: () => void }) {
  const idSelect = useId();

  const [turmas, setTurmas] = useState<string[] | null>(null); // null = carregando
  const [escolhida, setEscolhida] = useState("");
  const [carregados, setCarregados] = useState<HorariosCarregados | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [versao, setVersao] = useState(0); // sobe depois de salvar ou excluir
  const [edicao, setEdicao] = useState<Edicao>(null);
  const [salvando, setSalvando] = useState(false);

  const turma =
    turmas && turmas.includes(escolhida) ? escolhida : (turmas?.[0] ?? "");
  const carregandoHorarios = turma !== "" && carregados?.turma !== turma;
  const horarios = carregados?.turma === turma ? carregados.horarios : [];

  useEffect(() => {
    let ativo = true;
    buscarTurmas()
      .then((lista) => {
        if (!ativo) return;
        setTurmas(lista);
        setErro(null);
      })
      .catch((e: Error) => {
        if (!ativo) return;
        setTurmas((atual) => atual ?? []);
        setErro(e.message);
      });
    return () => {
      ativo = false;
    };
  }, [versao]);

  useEffect(() => {
    if (!turma) return;

    let ativo = true;
    buscarHorarios(turma)
      .then((lista) => {
        if (!ativo) return;
        setCarregados({ turma, horarios: lista });
        setErro(null);
      })
      .catch((e: Error) => {
        if (!ativo) return;
        setCarregados({ turma, horarios: [] });
        setErro(e.message);
      });
    return () => {
      ativo = false;
    };
  }, [turma, versao]);

  function depoisDeMudar() {
    setVersao((v) => v + 1);
    avisarHorariosAtualizados();
  }

  async function salvar(dados: DadosAula) {
    if (edicao === null) return;

    setSalvando(true);
    try {
      const corpo = dadosParaEnvio(dados);
      const nova = edicao === "nova";
      const { ok, dados: resposta } = nova
        ? await chamarHorarios("", "POST", corpo)
        : await chamarHorarios(`/${edicao.idHorariosAula}`, "PATCH", corpo);

      if (!ok) {
        alerta.erro(
          "Não foi possível salvar a aula",
          mensagemDeErro(resposta, "Tente de novo em instantes"),
        );
        return;
      }

      alerta.sucesso(nova ? "Aula adicionada" : "Aula atualizada");
      setEscolhida(turmaBase(corpo.turma)); // mostra a turma da aula que acabou de salvar, os lados A e B ficam na turma
      setEdicao(null);
      depoisDeMudar();
    } catch {
      alerta.erro("Falha ao conectar com o servidor");
    } finally {
      setSalvando(false);
    }
  }

  async function excluir(aula: HorarioAula) {
    const confirmou = await alerta.confirmar({
      titulo: "Excluir esta aula?",
      descricao: `${aula.disciplina}, ${nomesDias[aula.diaSemana]}, ${aula.horaInicio} às ${aula.horaFim} (${aula.turma})`,
      textoConfirmar: "Excluir",
      alertaPerigo: true,
    });
    if (!confirmou) return;

    try {
      const { ok, dados } = await chamarHorarios(
        `/${aula.idHorariosAula}`,
        "DELETE",
      );
      if (!ok) {
        alerta.erro(
          "Não foi possível excluir a aula",
          mensagemDeErro(dados, "Tente de novo em instantes"),
        );
        return;
      }
      alerta.sucesso("Aula excluída");
      depoisDeMudar();
    } catch {
      alerta.erro("Falha ao conectar com o servidor");
    }
  }

  //===========================================================================
  // formulário de uma aula nova ou existente

  if (edicao !== null) {
    const nova = edicao === "nova";
    return (
      <JanelaHorarios
        titulo={nova ? "Nova aula" : "Editar aula"}
        descricao={nova ? undefined : `${edicao.turma}, ${edicao.disciplina}`}
        aoFechar={aoFechar}
      >
        <FormularioAula
          inicial={nova ? aulaVazia(turma) : aulaParaFormulario(edicao)}
          turmasExistentes={turmas ?? []}
          salvando={salvando}
          rotuloSalvar={nova ? "Adicionar aula" : "Salvar alterações"}
          aoSalvar={salvar}
          aoCancelar={() => setEdicao(null)}
        />
      </JanelaHorarios>
    );
  }

  //===========================================================================
  // lista das aulas da turma

  return (
    <JanelaHorarios
      titulo="Editar horários"
      descricao="Escolha a turma, depois edite, exclua ou adicione aulas"
      aoFechar={aoFechar}
      rodape={
        <>
          <button type="button" onClick={aoFechar} className={botaoSecundario}>
            Fechar
          </button>
          <button
            type="button"
            onClick={() => setEdicao("nova")}
            className={botaoPrimario}
          >
            <Plus aria-hidden="true" className="size-4" />
            Nova aula
          </button>
        </>
      }
    >
      {turmas === null ? (
        <p role="status" className="py-8 text-center text-zinc-600">
          Carregando turmas...
        </p>
      ) : turmas.length === 0 ? (
        <p className="py-8 text-center text-zinc-600">
          {erro ??
            "Nenhuma aula cadastrada ainda. Adicione a primeira ou importe uma planilha."}
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex max-w-xs flex-col gap-1">
            <label htmlFor={idSelect} className={classeRotulo}>
              Turma
            </label>
            <select
              id={idSelect}
              value={turma}
              onChange={(e) => setEscolhida(e.target.value)}
              className={classeCampo}
            >
              {turmas.map((nome) => (
                <option key={nome} value={nome}>
                  {nome}
                </option>
              ))}
            </select>
          </div>

          {erro && (
            <p role="alert" className="text-sm text-red-600">
              {erro}
            </p>
          )}

          {carregandoHorarios ? (
            <p role="status" className="py-8 text-center text-zinc-600">
              Carregando aulas...
            </p>
          ) : horarios.length === 0 ? (
            <p className="py-8 text-center text-zinc-600">
              A turma {turma} não tem aulas cadastradas.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-zinc-200">
              <table className="w-full min-w-2xl border-collapse text-left text-sm">
                <caption className="sr-only">Aulas da turma {turma}</caption>
                <thead className="bg-zinc-100 text-zinc-700">
                  <tr>
                    <th scope="col" className="p-3 font-medium">
                      Dia
                    </th>
                    <th scope="col" className="p-3 font-medium">
                      Horário
                    </th>
                    <th scope="col" className="p-3 font-medium">
                      Disciplina
                    </th>
                    <th scope="col" className="p-3 font-medium">
                      Divisão da turma
                    </th>
                    <th scope="col" className="p-3 font-medium">
                      Professor
                    </th>
                    <th scope="col" className="p-3 font-medium">
                      Sala
                    </th>
                    <th scope="col" className="p-3 font-medium">
                      <span className="sr-only">Ações</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {horarios.map((aula) => (
                    <tr
                      key={aula.idHorariosAula}
                      className="border-t border-zinc-200 align-top"
                    >
                      <td className="p-3 whitespace-nowrap">
                        {nomesDias[aula.diaSemana]}
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        {aula.horaInicio} às {aula.horaFim}
                      </td>
                      <td className="p-3">
                        <span className="font-medium text-zinc-900">
                          {aula.disciplina}
                        </span>
                      </td>
                      <td className="p-3">
                        {aula.lado ? (
                          <span>Lado {aula.lado}</span>
                        ) : (
                          <span>Todos</span>
                        )}
                      </td>
                      <td className="p-3">{aula.professor ?? "-"}</td>
                      <td className="p-3">{nomeDaSala(aula) ?? "-"}</td>
                      <td className="p-3">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEdicao(aula)}
                            aria-label={`Editar ${aula.disciplina}, ${nomesDias[aula.diaSemana]}, ${aula.horaInicio}`}
                            className={`${botaoSecundario} px-3`}
                          >
                            <Pencil aria-hidden="true" className="size-4" />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => excluir(aula)}
                            aria-label={`Excluir ${aula.disciplina}, ${nomesDias[aula.diaSemana]}, ${aula.horaInicio}`}
                            className={`${botaoPerigo} px-3`}
                          >
                            <Trash2 aria-hidden="true" className="size-4" />
                            Excluir
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </JanelaHorarios>
  );
}
