"use client";

import { capitalizarLinhas, capitalizarPrimeira } from "@/lib/capitalizar";
import { classeCampoJanela } from "./JanelaEditor";

// campo de texto da barra da direita do editor
// no lugar do campo padrão do puck para a primeira letra ficar sempre maiúscula

interface CampoTextoPuckProps {
  value: unknown;
  onChange: (valor: string) => void;
  multilinha?: boolean;
  umItemPorLinha?: boolean; // maiúscula na primeira letra de cada linha
}

export function CampoTextoPuck({
  value,
  onChange,
  multilinha = false,
  umItemPorLinha = false,
}: CampoTextoPuckProps) {
  const texto = typeof value === "string" ? value : "";
  const tratar = (novo: string) =>
    umItemPorLinha ? capitalizarLinhas(novo) : capitalizarPrimeira(novo);

  if (multilinha) {
    return (
      <textarea
        rows={4}
        value={texto}
        onChange={(e) => onChange(tratar(e.target.value))}
        className={classeCampoJanela}
      />
    );
  }

  return (
    <input
      type="text"
      autoComplete="off"
      value={texto}
      onChange={(e) => onChange(tratar(e.target.value))}
      className={classeCampoJanela}
    />
  );
}
