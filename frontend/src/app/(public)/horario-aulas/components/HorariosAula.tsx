"use client";

import { useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";
import {
  buscarHorarios,
  buscarTurmas,
  chaveCelula,
  diaDaSemana,
  eventoHorariosAtualizados,
  horaDoDia,
  montarGrade,
  nomeDaSala,
  nomesDias,
  type HorarioAula,
} from "@/lib/horariosAula";
import { botaoSecundario, classeCampo, classeRotulo } from "./estilos";

// mostra o horário semanal da turma escolhida, com o dia e a aula de agora em destaque
// quando o administrador importa ou edita, o painel dele avisa por evento e a grade recarrega

interface HorariosCarregados {
  turma: string;
  horarios: HorarioAula[];
}

export function HorariosAula() {
  const idSelect = useId();
  const router = useRouter();

  const [turmas, setTurmas] = useState<string[] | null>(null); // null = carregando
  const [escolhida, setEscolhida] = useState("");
  const [carregados, setCarregados] = useState<HorariosCarregados | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [versao, setVersao] = useState(0); // sobe a cada mudança para buscar de novo
  const [agora, setAgora] = useState<Date | null>(null);

  // se a turma escolhida deixou de existir quando a importação trocou tudo, cai na primeira
  const turma =
    turmas && turmas.includes(escolhida) ? escolhida : (turmas?.[0] ?? "");
  const carregandoHorarios = turma !== "" && carregados?.turma !== turma;
  const horarios = carregados?.turma === turma ? carregados.horarios : [];

  useEffect(() => {
    const recarregar = () => setVersao((v) => v + 1);
    window.addEventListener(eventoHorariosAtualizados, recarregar);
    return () =>
      window.removeEventListener(eventoHorariosAtualizados, recarregar);
  }, []);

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

  // relógio da tela, só no cliente para não divergir do servidor
  useEffect(() => {
    const atualizar = () => setAgora(new Date());
    atualizar();
    const intervalo = setInterval(atualizar, 30_000);
    return () => clearInterval(intervalo);
  }, []);

  const abrirNoMapa = (aula?: HorarioAula) => {
    const params = new URLSearchParams();
    if (turma) params.set("turma", turma);

    const aulaAlvo = aula ?? horarios.find((h) => h.sala || h.salaNome);
    if (aulaAlvo?.sala?.bloco) params.set("bloco", aulaAlvo.sala.bloco);
    if (aulaAlvo?.sala?.andar) params.set("andar", aulaAlvo.sala.andar);

    const nomeSalaAlvo = aulaAlvo?.sala?.nomeSala ?? aulaAlvo?.salaNome;
    if (nomeSalaAlvo) params.set("sala", nomeSalaAlvo);

    router.push(`/mapa?${params.toString()}`);
  };

  const grade = montarGrade(horarios);
  const hoje = agora ? diaDaSemana(agora) : null;
  const horaAgora = agora ? horaDoDia(agora) : null;
  const turnosDaTurma = [...new Set(horarios.map((h) => h.turno))].join(", ");

  if (turmas === null) {
    return (
      <p role="status" className="py-10 text-center text-zinc-600">
        Carregando horários...
      </p>
    );
  }

  if (erro && turmas.length === 0) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-4 rounded-2xl bg-[#f9f9f9] p-8 text-center shadow-md"
      >
        <p className="text-zinc-800">{erro}</p>
        <button
          type="button"
          onClick={() => setVersao((v) => v + 1)}
          className={botaoSecundario}
        >
          Tentar de novo
        </button>
      </div>
    );
  }

  if (turmas.length === 0) {
    return (
      <p className="rounded-2xl bg-[#f9f9f9] p-8 text-center text-zinc-600 shadow-md">
        Nenhum horário cadastrado ainda
      </p>
    );
  }

  return (
    <section className="w-full rounded-2xl bg-[#f9f9f9] p-4 shadow-md sm:p-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex w-full flex-col gap-1 sm:max-w-xs">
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

        <div className="flex flex-wrap items-center gap-3">
          {turnosDaTurma && (
            <p className="text-sm text-zinc-600">Turno: {turnosDaTurma}</p>
          )}

          {turma && horarios.length > 0 && (
            <button
              type="button"
              onClick={() => abrirNoMapa()}
              className="flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-red-700 active:scale-95 cursor-pointer"
            >
              <MapPin aria-hidden="true" className="size-4" />
              Ver salas no mapa
            </button>
          )}
        </div>
      </div>

      {erro && (
        <p role="alert" className="mb-4 text-sm text-red-600">
          {erro}
        </p>
      )}

      {carregandoHorarios ? (
        <p role="status" className="py-10 text-center text-zinc-600">
          Carregando horários da turma {turma}...
        </p>
      ) : horarios.length === 0 ? (
        <p className="py-10 text-center text-zinc-600">
          A turma {turma} não tem aulas cadastradas.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
          <table className="w-full min-w-3xl border-collapse text-left text-sm">
            <caption className="sr-only">
              Horário semanal da turma {turma}
            </caption>
            <thead>
              <tr className="border-b border-zinc-200">
                <th scope="col" className="w-32 p-3 font-medium text-zinc-600">
                  Horário
                </th>
                {grade.dias.map((dia) => (
                  <th
                    key={dia}
                    scope="col"
                    aria-current={dia === hoje ? "date" : undefined}
                    className={`p-3 text-center font-semibold ${
                      dia === hoje ? "bg-red-50 text-red-700" : "text-zinc-800"
                    }`}
                  >
                    {nomesDias[dia]}
                    {dia === hoje && (
                      <span className="ml-2 text-xs font-medium">(hoje)</span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {grade.faixas.map((faixa) => (
                <tr
                  key={faixa.chave}
                  className="border-b border-zinc-200 last:border-b-0"
                >
                  <th
                    scope="row"
                    className="p-3 align-top font-medium whitespace-nowrap text-zinc-700"
                  >
                    {faixa.inicio} às {faixa.fim}
                  </th>

                  {grade.dias.map((dia) => {
                    const aulas =
                      grade.aulas.get(chaveCelula(dia, faixa.chave)) ?? [];
                    const acontecendo =
                      dia === hoje &&
                      horaAgora !== null &&
                      horaAgora >= faixa.inicio &&
                      horaAgora < faixa.fim;

                    return (
                      <td
                        key={dia}
                        className={`p-2 align-top ${
                          dia === hoje ? "bg-red-50/40" : ""
                        }`}
                      >
                        {aulas.length === 0 ? (
                          <span
                            aria-hidden="true"
                            className="px-1 text-zinc-300"
                          >
                            -
                          </span>
                        ) : (
                          <div className="flex flex-col gap-2">
                            {aulas.map((aula) => (
                              <CardAula
                                key={aula.idHorariosAula}
                                aula={aula}
                                acontecendo={acontecendo}
                                onVerMapa={() => abrirNoMapa(aula)}
                              />
                            ))}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function CardAula({
  aula,
  acontecendo,
  onVerMapa,
}: {
  aula: HorarioAula;
  acontecendo: boolean;
  onVerMapa: () => void;
}) {
  const sala = nomeDaSala(aula);

  return (
    <div
      className={`rounded-lg border px-3 py-2 ${
        acontecendo ? "border-red-600 bg-red-50" : "border-zinc-300 bg-zinc-50"
      }`}
    >
      <p className="font-semibold text-zinc-900">{aula.disciplina}</p>
      {aula.lado ? (
        <span className="py-0.5 text-xs font-semibold text-red-500">
          Lado {aula.lado}
        </span>
      ) : (
        <span className="py-0.5 text-xs font-semibold text-red-500">Todos</span>
      )}
      {aula.professor && <p className="text-zinc-600">{aula.professor}</p>}
      {sala && (
        <button
          type="button"
          onClick={onVerMapa}
          className="mt-1 inline-flex items-center gap-1 rounded-md bg-zinc-200/80 px-2 py-0.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-red-600 hover:text-white cursor-pointer"
        >
          <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
          <span className="sr-only">Sala </span>
          <span>{sala} · Ver no mapa</span>
        </button>
      )}
      {acontecendo && (
        <p className="mt-1 text-xs font-semibold text-red-700">
          Acontecendo agora
        </p>
      )}
    </div>
  );
}
