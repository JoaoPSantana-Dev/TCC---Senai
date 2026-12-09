"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { mensagemDoBackend } from "@/lib/autenticacao";
import { urlImagemPagina } from "@/lib/imagens";
import { validarArquivoImagem } from "@/lib/noticias";

// campo de imagem dos blocos escolhe um arquivo do computador e envia na hora
// o servidor devolve a URL pública e é ela que fica salva em "nomeImagem"
// a imagem é enviada assim que escolhida, mas só entra na página ao clicar em "Salvar alterações"
// páginas antigas com nome de arquivo da pasta public, por exemplo "senai-mariano-ferraz.png" continuam aparecendo

interface SeletorImagemProps {
  valor: string;
  onChange: (imagem: string) => void;
}

export function SeletorImagem({ valor, onChange }: SeletorImagemProps) {
  const entrada = useRef<HTMLInputElement>(null);
  const [enviando, setEnviando] = useState(false);
  const src = urlImagemPagina(valor);

  async function aoEscolher(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0];
    evento.target.value = ""; // deixa escolher o mesmo arquivo de novo
    if (!arquivo) return;

    const erro = validarArquivoImagem(arquivo);
    if (erro) {
      toast.error(erro);
      return;
    }

    setEnviando(true);
    try {
      const corpo = new FormData();
      corpo.append("imagem", arquivo);

      const resposta = await fetch("/api/imagens-paginas", {
        method: "POST",
        body: corpo,
      });
      const dados: unknown = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        toast.error(
          mensagemDoBackend(dados, "Não foi possível enviar a imagem"),
        );
        return;
      }

      const url = (dados as { url?: unknown } | null)?.url;
      if (typeof url !== "string" || !url) {
        toast.error("Não foi possível enviar a imagem");
        return;
      }
      onChange(url);
    } catch {
      toast.error("Falha ao conectar com o servidor");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 text-zinc-900">
      <div className="flex h-32 w-full items-center justify-center overflow-hidden rounded-xl border border-zinc-300 bg-white">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt="Imagem escolhida"
            className="h-full w-full object-contain"
          />
        ) : (
          <span className="px-2 text-center text-xs text-zinc-400">
            Nenhuma imagem enviada
          </span>
        )}
      </div>

      <input
        ref={entrada}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={aoEscolher}
        className="hidden"
      />

      <div className="flex gap-3 text-sm">
        <button
          type="button"
          disabled={enviando}
          onClick={() => entrada.current?.click()}
          className="cursor-pointer text-blue-700 hover:underline disabled:cursor-wait disabled:opacity-60"
        >
          {enviando ? "Enviando..." : src ? "Trocar imagem" : "Enviar imagem"}
        </button>
        {src && !enviando && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="cursor-pointer text-red-600 hover:underline"
          >
            Remover
          </button>
        )}
      </div>
    </div>
  );
}
