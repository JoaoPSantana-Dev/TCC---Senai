"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { focoVisivel } from "./estilos";

interface JanelaHorariosProps {
  titulo: string;
  descricao?: string;
  aoFechar: () => void;
  children: ReactNode;
  rodape?: ReactNode; // fica fixo embaixo, fora da rolagem
}

// janela do painel do administrador, feita com <dialog>
// o navegador já cuida do esc, do foco preso dentro dela e do fundo escurecido
// o pai monta o componente só quando ela deve aparecer
export function JanelaHorarios({
  titulo,
  descricao,
  aoFechar,
  children,
  rodape,
}: JanelaHorariosProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const idTitulo = useId();

  useEffect(() => {
    const dialogo = ref.current;
    if (dialogo && !dialogo.open) dialogo.showModal();

    // trava a rolagem da página enquanto a janela está aberta
    const anterior = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = anterior;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={idTitulo}
      onClose={aoFechar}
      // clique no fundo escurecido fecha, o alvo é o próprio <dialog>
      onClick={(e) => {
        if (e.target === ref.current) aoFechar();
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-4xl flex-col overflow-hidden rounded-2xl bg-white p-0 text-zinc-900 shadow-xl backdrop:bg-black/40 open:flex"
    >
      <header className="flex items-start justify-between gap-4 border-b border-zinc-200 p-5">
        <div className="min-w-0">
          <h2 id={idTitulo} className="text-lg font-semibold">
            {titulo}
          </h2>
          {descricao && <p className="text-sm text-zinc-600">{descricao}</p>}
        </div>
        <button
          type="button"
          onClick={aoFechar}
          aria-label="Fechar"
          className={`cursor-pointer rounded-full p-2 text-zinc-600 hover:bg-zinc-100 ${focoVisivel}`}
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>

      {rodape && (
        <footer className="flex flex-wrap justify-end gap-3 border-t border-zinc-200 p-4">
          {rodape}
        </footer>
      )}
    </dialog>
  );
}
