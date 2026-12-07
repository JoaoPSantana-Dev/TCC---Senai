"use client";

import { Titulo } from "@/components/shared/TituloTotem";
import { apiUrl } from "@/lib/paginas";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { type CelulaGrid, PLANTAS_GRID } from "./Mapa.data";

interface HorarioAulaAPI {
  idHorariosAula: number;
  turma: string;
  professor?: string | null;
  disciplina: string;
  turno: string;
  dia?: string;
  diaSemana: number;
  horaInicio: string;
  horaFim: string;
  idSala?: number | null;
}

interface SalaAPI {
  idSala: number;
  nomeSala: string;
  titulo?: string | null;
  andar: string;
  bloco: string;
  imagem?: string | null;
  destaque?: boolean;
  horarios?: HorarioAulaAPI[];
}

const normalizar = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

export function Mapa() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const turmaFiltro = searchParams.get("turma");
  const blocoFiltro = searchParams.get("bloco");
  const andarFiltro = searchParams.get("andar");
  const salaFiltro = searchParams.get("sala");

  const temFiltroAtivo = Boolean(
    turmaFiltro || salaFiltro || (blocoFiltro && andarFiltro)
  );

  const [salaBackend, setSalaBackend] = useState<Record<string, SalaAPI>>({});
  const [salaSelecionada, setSalaSelecionada] = useState<SalaAPI | null>(null);
  const [carregando, setCarregando] = useState(false);

  const plantaAtiva = useMemo(() => {
    if (!temFiltroAtivo) return null;

    if (blocoFiltro || andarFiltro) {
      return (
        PLANTAS_GRID.find(
          (p) =>
            (!blocoFiltro || normalizar(p.bloco) === normalizar(blocoFiltro)) &&
            (!andarFiltro || normalizar(p.andar) === normalizar(andarFiltro))
        ) ?? PLANTAS_GRID[0]
      );
    }

    if (salaFiltro) {
      const alvo = normalizar(salaFiltro);
      return (
        PLANTAS_GRID.find(
          (p) =>
            p.superior.some((c) => normalizar(c.nome) === alvo) ||
            p.inferior.some((c) => normalizar(c.nome) === alvo)
        ) ?? PLANTAS_GRID[0]
      );
    }

    return PLANTAS_GRID[0];
  }, [temFiltroAtivo, blocoFiltro, andarFiltro, salaFiltro]);

  useEffect(() => {
    if (!temFiltroAtivo || !plantaAtiva) return;

    let ativo = true;
    setCarregando(true);

    const params = new URLSearchParams({
      bloco: plantaAtiva.bloco,
      andar: plantaAtiva.andar,
    });
    if (turmaFiltro) params.set("turma", turmaFiltro);

    fetch(`${apiUrl}/salas?${params.toString()}`, { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data: SalaAPI[]) => {
        if (!ativo) return;
        const mapa: Record<string, SalaAPI> = {};
        if (Array.isArray(data)) {
          data.forEach((sala) => {
            mapa[normalizar(sala.nomeSala)] = sala;
          });
        }
        setSalaBackend(mapa);
      })
      .catch(() => {
        if (ativo) toast.error("Erro ao carregar mapa do servidor");
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [temFiltroAtivo, plantaAtiva, turmaFiltro]);

  if (!temFiltroAtivo || !plantaAtiva) {
    return (
      <Titulo texto="Mapa Interativo">
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl bg-[#f9f9f9] p-10 text-center shadow-md">
          <p className="text-lg font-medium text-zinc-600">
            Selecione sua turma na página de Horários de Aula para visualizar o
            mapa da sua sala.
          </p>
          <button
            type="button"
            onClick={() => router.push("/horario-aulas")}
            className="rounded-full bg-zinc-800 px-6 py-3 font-semibold text-white shadow-sm transition-all active:scale-95"
          >
            Ir para Horários de Aula
          </button>
        </div>
      </Titulo>
    );
  }

  const renderBloco = (item: CelulaGrid) => {
    const sala = salaBackend[normalizar(item.nome)];
    const ehSalaDaTurma =
      (salaFiltro && normalizar(item.nome) === normalizar(salaFiltro)) ||
      Boolean(sala?.destaque) ||
      (sala?.horarios?.length ?? 0) > 0;

    const largura = (item.colSpan ?? 1) * 124;

    return (
      <div
        key={item.idPosicao}
        style={{ minWidth: `${largura}px`, width: `${largura}px` }}
        onClick={() =>
          setSalaSelecionada(
            sala ?? {
              idSala: 0,
              nomeSala: item.nome,
              titulo: item.subtitulo,
              bloco: plantaAtiva.bloco,
              andar: plantaAtiva.andar,
              imagem: null,
            }
          )
        }
        className={`flex h-24 cursor-pointer flex-col items-center justify-center border px-2 text-center shadow-sm transition-all select-none active:scale-95 ${
          ehSalaDaTurma
            ? "border-red-800 bg-red-600 text-white ring-4 ring-red-300"
            : "border-zinc-600 bg-[#d6d6d6] text-zinc-800 hover:bg-[#c8c8c8]"
        }`}
      >
        <span className="text-sm leading-tight font-bold">{item.nome}</span>
        {(sala?.titulo || item.subtitulo) && (
          <span
            className={`mt-1 line-clamp-2 text-[11px] leading-tight ${
              ehSalaDaTurma ? "text-red-100" : "text-zinc-600"
            }`}
          >
            {sala?.titulo || item.subtitulo}
          </span>
        )}
      </div>
    );
  };

  return (
    <Titulo texto="">
      <div className="rounded-2xl bg-[#f9f9f9] p-5 shadow-md">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-zinc-800">
              {plantaAtiva.tituloPlanta}
            </h2>
            {turmaFiltro && (
              <p className="text-sm text-zinc-600">
                Turma filtrada: <b>{turmaFiltro}</b> (sala destacada em vermelho)
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => router.push("/horario-aulas")}
            className="rounded-full bg-zinc-800 px-5 py-2 text-sm font-semibold text-white transition-all active:scale-95"
          >
            Alterar Turma
          </button>
        </div>

        {carregando ? (
          <div className="py-12 text-center text-zinc-500">
            Carregando planta do bloco...
          </div>
        ) : (
          <div className="flex max-w-full flex-col overflow-x-auto rounded-xl bg-[#8c8c8c] p-3 shadow-inner">
            <div className="flex items-center gap-1.5">
              {plantaAtiva.superior.map(renderBloco)}
            </div>

            <div className="flex h-10 w-full items-center px-3 text-xs font-semibold tracking-widest text-zinc-200 uppercase">
              Corredor Principal — {plantaAtiva.bloco} ({plantaAtiva.andar})
            </div>

            <div className="flex items-center gap-1.5">
              {plantaAtiva.inferior.map(renderBloco)}
            </div>
          </div>
        )}

        {salaSelecionada && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={() => setSalaSelecionada(null)}
          >
            <div
              className="flex w-full max-w-2xl flex-col items-center rounded-2xl bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-2xl font-bold text-zinc-800">
                {salaSelecionada.nomeSala}
                {salaSelecionada.titulo ? ` — ${salaSelecionada.titulo}` : ""}
              </h2>
              <p className="mb-4 text-sm text-zinc-500">
                {salaSelecionada.bloco} · {salaSelecionada.andar}
              </p>

              <div className="flex min-h-[260px] w-full items-center justify-center rounded-xl border bg-zinc-50 p-2">
                {salaSelecionada.imagem ? (
                  <img
                    src={salaSelecionada.imagem}
                    alt={`Imagem da ${salaSelecionada.nomeSala}`}
                    className="h-auto max-h-[55vh] w-full rounded-lg object-contain"
                  />
                ) : (
                  <div className="p-8 text-center text-zinc-400">
                    <p className="text-base font-medium">
                      Nenhuma foto cadastrada para este ambiente
                    </p>
                  </div>
                )}
              </div>

              {salaSelecionada.horarios &&
                salaSelecionada.horarios.length > 0 && (
                  <div className="mt-4 w-full rounded-xl bg-zinc-100 p-3 text-sm text-zinc-700">
                    <p className="mb-1 font-semibold">Aulas nesta sala:</p>
                    {salaSelecionada.horarios.map((h) => (
                      <p key={h.idHorariosAula}>
                        •{" "}
                        <b>
                          {h.horaInicio}–{h.horaFim} ({h.turno})
                        </b>
                        : {h.disciplina}
                        {h.professor ? ` — Prof. ${h.professor}` : ""}
                      </p>
                    ))}
                  </div>
                )}

              <button
                type="button"
                onClick={() => setSalaSelecionada(null)}
                className="mt-5 rounded-full bg-zinc-800 px-6 py-2 font-medium text-white transition-all active:bg-zinc-900"
              >
                Fechar
              </button>
            </div>
          </div>
        )}
      </div>
    </Titulo>
  );
}