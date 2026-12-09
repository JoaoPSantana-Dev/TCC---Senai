import Image from "next/image";
import { urlImagemPagina } from "@/lib/imagens";

// blocos simples de conteúdo para montar páginas no gerenciador
// título, subtítulo, texto, lista e imagem
// todos levam data-bloco, o LayoutPagina usa isso para desenhar o cartão claro em volta deles,
// igual ao das páginas de texto originais como biblioteca, sobre, etc, tanto no totem quanto no editor

const coluna = "mx-auto w-full max-w-4xl";

export function BlocoTitulo({ texto }: { texto: string }) {
  return (
    <h2 data-bloco className={`${coluna} text-xl font-semibold text-zinc-800`}>
      {texto}
    </h2>
  );
}

export function BlocoSubtitulo({ texto }: { texto: string }) {
  return (
    <h3 data-bloco className={`${coluna} font-semibold text-red-600`}>
      {texto}
    </h3>
  );
}

interface BlocoTextoProps {
  texto: string;
  destaque?: boolean;
}

export function BlocoTexto({ texto, destaque = false }: BlocoTextoProps) {
  return (
    <p
      data-bloco
      className={`${coluna} text-justify whitespace-pre-line 
        ${destaque ? "text-lg font-semibold text-zinc-800" : "text-zinc-600"}`}
    >
      {texto}
    </p>
  );
}

export function BlocoLista({ itens }: { itens: string }) {
  const linhas = itens
    .split(/\r?\n/)
    .map((linha) => linha.trim())
    .filter(Boolean);

  return (
    <ul data-bloco className={`${coluna} pl-10 text-zinc-600 list-disc`}>
      {linhas.map((linha, indice) => (
        <li key={`${indice}-${linha}`} className="mb-1">
          {linha}
        </li>
      ))}
    </ul>
  );
}

interface BlocoImagemProps {
  nomeImagem?: string;
  alt?: string;
}

export function BlocoImagem({ nomeImagem, alt = "" }: BlocoImagemProps) {
  const src = urlImagemPagina(nomeImagem);

  return (
    <figure data-bloco className={`${coluna} flex justify-center`}>
      {src ? (
        <Image
          src={src}
          alt={alt}
          width={800}
          height={600}
          className="h-auto w-full max-w-xl rounded-xl border object-contain"
        />
      ) : (
        <div className="flex h-48 w-full max-w-xl items-center justify-center rounded-xl border border-dashed text-sm text-zinc-400">
          Nenhuma imagem enviada
        </div>
      )}
    </figure>
  );
}
