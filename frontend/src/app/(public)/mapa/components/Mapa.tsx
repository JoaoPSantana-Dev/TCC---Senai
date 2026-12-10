"use client";

import Image from "next/image";
import { Titulo } from "@/components/shared/TituloHub";
import { apiUrl } from "@/lib/paginas";
import { useRouter, useSearchParams } from "next/navigation";
import {
  type ChangeEvent,
  type MouseEvent,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";
import {
  PLANTAS,
  type PlantaMapa,
  type PontoMapa,
  chaveSala,
  chavesDoPonto,
} from "./Mapa.data";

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

function urlImagemSala(caminho?: string | null): string | null {
  if (!caminho) return null;
  if (caminho.startsWith("http://") || caminho.startsWith("https://")) {
    return caminho;
  }
  const base = apiUrl.replace(/\/$/, "");
  const path = caminho.startsWith("/") ? caminho : `/${caminho}`;
  return `${base}${path}`;
}

/** Decide qual planta abrir a partir dos filtros da URL. */
function escolherPlanta(
  bloco: string | null,
  andar: string | null,
  sala: string | null,
): { planta: PlantaMapa | null; indisponivel: boolean } {
  const porSala = () => {
    if (!sala) return undefined;
    const alvo = chaveSala(sala);
    return PLANTAS.find((p) =>
      p.pontos.some((pt) => chavesDoPonto(pt).includes(alvo)),
    );
  };

  if (bloco || andar) {
    const encontrada = PLANTAS.find(
      (p) =>
        (!bloco || chaveSala(p.bloco) === chaveSala(bloco)) &&
        (!andar || p.andaresApi.some((a) => chaveSala(a) === chaveSala(andar))),
    );
    const planta = encontrada ?? porSala() ?? null;
    return { planta, indisponivel: planta === null };
  }

  return { planta: porSala() ?? PLANTAS[0] ?? null, indisponivel: false };
}

export function Mapa() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const turmaFiltro = searchParams.get("turma");
  const blocoFiltro = searchParams.get("bloco");
  const andarFiltro = searchParams.get("andar");
  const salaFiltro = searchParams.get("sala");
  const modoCalibrar = searchParams.get("calibrar") === "1";

  const assinatura = [blocoFiltro, andarFiltro, salaFiltro].join("|");
  const [escolhaManual, setEscolhaManual] = useState<{
    assinatura: string;
    chave: string;
  } | null>(null);

  const inicial = useMemo(
    () => escolherPlanta(blocoFiltro, andarFiltro, salaFiltro),
    [blocoFiltro, andarFiltro, salaFiltro],
  );

  const plantaManual =
    escolhaManual?.assinatura === assinatura
      ? PLANTAS.find((p) => p.chave === escolhaManual.chave)
      : undefined;
  const plantaAtiva = plantaManual ?? inicial.planta;

  const [salaBackend, setSalaBackend] = useState<Record<string, SalaAPI>>({});
  const [carregando, setCarregando] = useState(false);
  const [pontoAberto, setPontoAberto] = useState<PontoMapa | null>(null);
  const [coordCalibracao, setCoordCalibracao] = useState<{
    x: number;
    y: number;
  } | null>(null);

  const [arquivoImagem, setArquivoImagem] = useState<File | null>(null);
  const [previewImagem, setPreviewImagem] = useState<string | null>(null);
  const [salvandoImagem, setSalvandoImagem] = useState(false);

  const chavePlanta = plantaAtiva?.chave;

  // Limpa seleção pendente ao fechar ou trocar de sala no modal
  useEffect(() => {
    setArquivoImagem(null);
    setPreviewImagem((anterior) => {
      if (anterior) URL.revokeObjectURL(anterior);
      return null;
    });
  }, [pontoAberto]);

  // Busca no banco as salas da planta (foto, título e aulas da turma).
  useEffect(() => {
    const planta = PLANTAS.find((p) => p.chave === chavePlanta);
    setSalaBackend({});
    if (!planta) return;

    let ativo = true;
    setCarregando(true);

    Promise.all(
      planta.andaresApi.map(async (andar) => {
        const params = new URLSearchParams({ bloco: planta.bloco, andar });
        if (turmaFiltro) params.set("turma", turmaFiltro);
        const res = await fetch(`${apiUrl}/salas?${params.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error();
        return (await res.json()) as SalaAPI[];
      }),
    )
      .then((listas) => {
        if (!ativo) return;
        const mapa: Record<string, SalaAPI> = {};
        for (const lista of listas) {
          if (!Array.isArray(lista)) continue;
          for (const sala of lista) mapa[chaveSala(sala.nomeSala)] = sala;
        }
        setSalaBackend(mapa);
      })
      .catch(() => {
        if (ativo) toast.error("Erro ao carregar dados das salas");
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [chavePlanta, turmaFiltro]);

  // Fecha o modal com Esc.
  useEffect(() => {
    if (!pontoAberto) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPontoAberto(null);
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [pontoAberto]);

  const salaDoPonto = (ponto: PontoMapa): SalaAPI | undefined => {
    for (const chave of chavesDoPonto(ponto)) {
      if (salaBackend[chave]) return salaBackend[chave];
    }
    return undefined;
  };

  const pontoEhDestaque = (ponto: PontoMapa): boolean => {
    if (salaFiltro && chavesDoPonto(ponto).includes(chaveSala(salaFiltro))) {
      return true;
    }
    if (!turmaFiltro) return false;
    const sala = salaDoPonto(ponto);
    return Boolean(sala?.destaque) || (sala?.horarios?.length ?? 0) > 0;
  };

  const aoClicarNoMapa = (e: MouseEvent<HTMLDivElement>) => {
    if (!modoCalibrar) return;
    const caixa = e.currentTarget.getBoundingClientRect();
    const x = Number(
      (((e.clientX - caixa.left) / caixa.width) * 100).toFixed(1),
    );
    const y = Number(
      (((e.clientY - caixa.top) / caixa.height) * 100).toFixed(1),
    );
    setCoordCalibracao({ x, y });
    console.log(`{ x: ${x}, y: ${y} }`);
  };

  const aoEscolherArquivo = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (previewImagem) URL.revokeObjectURL(previewImagem);

    if (!file) {
      setArquivoImagem(null);
      setPreviewImagem(null);
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error("Selecione um arquivo de imagem válido.");
      return;
    }

    setArquivoImagem(file);
    setPreviewImagem(URL.createObjectURL(file));
  };

  const aoCadastrarImagem = async () => {
    if (!pontoAberto || !plantaAtiva || !arquivoImagem) return;

    const salaAtual = salaDoPonto(pontoAberto);
    const idSala = salaAtual?.idSala ?? 0;

    const formData = new FormData();
    formData.append("imagem", arquivoImagem);
    formData.append("nomeSala", salaAtual?.nomeSala ?? pontoAberto.nome);
    formData.append("bloco", salaAtual?.bloco ?? plantaAtiva.bloco);
    formData.append("andar", salaAtual?.andar ?? plantaAtiva.andar);
    if (salaAtual?.titulo || pontoAberto.titulo) {
      formData.append("titulo", salaAtual?.titulo ?? pontoAberto.titulo ?? "");
    }

    try {
      setSalvandoImagem(true);
      const res = await fetch(`/api/salas/${idSala}/imagem`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const erro = await res.json().catch(() => ({}));
        throw new Error(erro.message || "Não foi possível salvar a imagem.");
      }

      const salaAtualizada: SalaAPI = await res.json();

      setSalaBackend((prev) => ({
        ...prev,
        [chaveSala(salaAtualizada.nomeSala)]: {
          ...salaAtual,
          ...salaAtualizada,
        },
      }));

      setArquivoImagem(null);
      if (previewImagem) {
        URL.revokeObjectURL(previewImagem);
        setPreviewImagem(null);
      }

      toast.success("Imagem da sala salva com sucesso!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao enviar imagem.",
      );
    } finally {
      setSalvandoImagem(false);
    }
  };

  const salaAberta = pontoAberto ? salaDoPonto(pontoAberto) : undefined;
  const imagemExibida = previewImagem ?? urlImagemSala(salaAberta?.imagem);

  return (
    <Titulo texto="">
      <div className="rounded-2xl bg-[#f9f9f9] p-5 shadow-md">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-zinc-800">
              {plantaAtiva?.titulo ?? "Mapa da escola"}
            </h2>
            {turmaFiltro && (
              <p className="text-sm text-zinc-600">
                Turma: <b>{turmaFiltro}</b> (sala em destaque na cor vermelha)
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => router.push("/horario-aulas")}
            className="rounded-full bg-zinc-800 px-5 py-2 text-sm font-semibold text-white transition-all active:scale-95 cursor-pointer"
          >
            {turmaFiltro ? "Alterar Turma" : "Ver minha turma"}
          </button>
        </div>

        {PLANTAS.length > 1 && (
          <div
            role="tablist"
            aria-label="Plantas disponíveis"
            className="mb-4 flex flex-wrap gap-2"
          >
            {PLANTAS.map((p) => {
              const ativa = p.chave === plantaAtiva?.chave;
              return (
                <button
                  key={p.chave}
                  type="button"
                  role="tab"
                  aria-selected={ativa}
                  onClick={() =>
                    setEscolhaManual({ assinatura, chave: p.chave })
                  }
                  className={`rounded-full px-5 py-2 text-sm font-semibold transition-all active:scale-95 cursor-pointer ${
                    ativa
                      ? "bg-zinc-800 text-white"
                      : "bg-white text-zinc-700 shadow-sm ring-1 ring-zinc-300"
                  }`}
                >
                  {p.bloco} · {p.andar}
                </button>
              );
            })}
          </div>
        )}

        {!plantaAtiva ? (
          <div className="rounded-xl bg-white p-10 text-center text-zinc-600 shadow-inner">
            <p className="text-lg font-medium">
              O mapa de {blocoFiltro ?? "este bloco"}
              {andarFiltro ? ` — ${andarFiltro}` : ""} ainda não está
              disponível.
            </p>
            <p className="mt-1 text-sm">
              Escolha uma das plantas acima para continuar.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-xl border border-zinc-300 bg-white shadow-inner">
              <div
                className={`relative min-w-225 ${
                  modoCalibrar ? "cursor-crosshair" : ""
                }`}
                onClick={aoClicarNoMapa}
              >
                <Image
                  src={plantaAtiva.imagem}
                  alt={`Planta do ${plantaAtiva.titulo}`}
                  width={plantaAtiva.largura}
                  height={plantaAtiva.altura}
                  sizes="(min-width: 1280px) 1280px, 100vw"
                  priority
                  draggable={false}
                  className="block h-auto w-full select-none"
                />

                {plantaAtiva.pontos.map((ponto) => (
                  <PontoNoMapa
                    key={ponto.id}
                    ponto={ponto}
                    destaque={pontoEhDestaque(ponto)}
                    onAbrir={() => setPontoAberto(ponto)}
                  />
                ))}

                {modoCalibrar && coordCalibracao && (
                  <span
                    className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fuchsia-600 ring-2 ring-white"
                    style={{
                      left: `${coordCalibracao.x}%`,
                      top: `${coordCalibracao.y}%`,
                    }}
                  />
                )}
              </div>
            </div>

            {modoCalibrar && (
              <p className="mt-3 rounded-lg bg-fuchsia-100 px-4 py-2 font-mono text-sm text-fuchsia-900">
                Modo calibração — clique na imagem para obter a posição:{" "}
                {coordCalibracao
                  ? `{ x: ${coordCalibracao.x}, y: ${coordCalibracao.y} }`
                  : "(nenhum clique ainda)"}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-zinc-600">
              <span className="flex items-center gap-2">
                <span className="block h-4 w-4 rounded-full border-2 border-white bg-zinc-900 shadow ring-1 ring-zinc-400" />
                Toque em um ponto para ver a sala
              </span>
              {turmaFiltro || salaFiltro ? (
                <span className="flex items-center gap-2">
                  <span className="block h-4 w-4 rounded-full border-2 border-white bg-red-600 shadow ring-1 ring-red-300" />
                  {turmaFiltro ? "Sala da turma" : "Sala procurada"}
                </span>
              ) : null}
              <span className="flex items-center gap-2">
                <span className="block h-3 w-3 rounded-full border-2 border-zinc-800 bg-white shadow" />
                Sanitários e apoio
              </span>
              {carregando && (
                <span role="status" className="text-zinc-500">
                  Carregando dados das salas...
                </span>
              )}
            </div>
          </>
        )}

        {pontoAberto && plantaAtiva && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={() => setPontoAberto(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Sala ${salaAberta?.nomeSala ?? pontoAberto.titulo}`}
              className="flex max-h-[95vh] w-full max-w-2xl flex-col items-center overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {(() => {
                const nomeExibido = salaAberta?.nomeSala ?? pontoAberto.nome;
                const tituloBancoValido =
                  salaAberta?.titulo &&
                  chaveSala(salaAberta.titulo) !== chaveSala(nomeExibido)
                    ? salaAberta.titulo
                    : undefined;
                const tituloExibido = tituloBancoValido ?? pontoAberto.titulo;
                const mostrarTitulo =
                  tituloExibido &&
                  chaveSala(tituloExibido) !== chaveSala(nomeExibido);

                return (
                  <h2 className="text-center text-2xl font-bold text-zinc-800">
                    {nomeExibido}
                    {mostrarTitulo ? ` — ${tituloExibido}` : ""}
                  </h2>
                );
              })()}
              <p className="mb-4 text-sm text-zinc-500">
                {salaAberta?.bloco ?? plantaAtiva.bloco} ·{" "}
                {salaAberta?.andar ?? plantaAtiva.andar}
              </p>

              <div className="flex min-h-65 w-full items-center justify-center rounded-xl border bg-zinc-50 p-2">
                {imagemExibida ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imagemExibida}
                    alt={`Imagem da sala ${salaAberta?.nomeSala ?? pontoAberto.nome}`}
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

              <div className="mt-4 w-full rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                <p className="mb-2 text-sm font-semibold text-zinc-800">
                  {salaAberta?.imagem
                    ? "Alterar imagem desta sala"
                    : "Cadastrar imagem para esta sala"}
                </p>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={aoEscolherArquivo}
                    disabled={salvandoImagem}
                    className="block w-full text-sm text-zinc-600 file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-zinc-200 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-zinc-800 hover:file:bg-zinc-300"
                  />
                  <button
                    type="button"
                    disabled={!arquivoImagem || salvandoImagem}
                    onClick={aoCadastrarImagem}
                    className="shrink-0 cursor-pointer rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {salvandoImagem ? "Salvando..." : "Salvar imagem"}
                  </button>
                </div>
              </div>

              {turmaFiltro &&
                salaAberta?.horarios &&
                salaAberta.horarios.length > 0 && (
                  <div className="mt-4 w-full rounded-xl bg-zinc-100 p-3 text-sm text-zinc-700">
                    <p className="mb-1 font-semibold">
                      Aulas da turma {turmaFiltro} nesta sala:
                    </p>
                    {salaAberta.horarios.map((h) => (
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
                onClick={() => setPontoAberto(null)}
                className="mt-5 cursor-pointer rounded-full bg-zinc-800 px-6 py-2 font-medium text-white transition-all active:bg-zinc-900"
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

function PontoNoMapa({
  ponto,
  destaque,
  onAbrir,
}: {
  ponto: PontoMapa;
  destaque: boolean;
  onAbrir: () => void;
}) {
  const apoio = ponto.tipo === "apoio";
  const rotulo =
    ponto.titulo && ponto.titulo !== ponto.nome
      ? `${ponto.nome} · ${ponto.titulo}`
      : ponto.nome;

  const alinhamento =
    ponto.x > 82
      ? "right-0"
      : ponto.x < 18
        ? "left-0"
        : "left-1/2 -translate-x-1/2";

  const aparencia = destaque
    ? "h-5 w-5 border-white bg-red-600"
    : apoio
      ? "h-3.5 w-3.5 border-zinc-800 bg-white"
      : "h-4 w-4 border-white bg-zinc-900";

  return (
    <button
      type="button"
      aria-label={`Abrir ${rotulo}`}
      onClick={(e) => {
        e.stopPropagation();
        onAbrir();
      }}
      style={{ left: `${ponto.x}%`, top: `${ponto.y}%` }}
      className={`group absolute -translate-x-1/2 -translate-y-1/2 touch-manipulation items-center justify-center rounded-full outline-none hover:z-30 focus-visible:z-30 flex cursor-pointer ${
        destaque ? "z-20" : "z-10"
      } ${apoio ? "h-9 w-9" : "h-11 w-11"}`}
    >
      {destaque && (
        <span className="absolute h-9 w-9 animate-ping rounded-full bg-red-500/60" />
      )}
      <span
        className={`relative block rounded-full border-2 shadow-md ring-1 ring-black/20 transition-transform group-hover:scale-110 group-focus-visible:ring-4 group-focus-visible:ring-sky-400 group-active:scale-90 ${aparencia}`}
      />
      <span
        className={`pointer-events-none absolute bottom-full mb-0.5 w-max max-w-[16rem] rounded-md bg-zinc-900 px-2 py-1 text-center text-xs font-semibold text-white shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 ${alinhamento} ${
          destaque ? "opacity-100" : "opacity-0"
        }`}
      >
        {rotulo}
      </span>
    </button>
  );
}
