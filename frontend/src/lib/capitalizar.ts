// regra de texto do editor, a primeira letra do texto sempre fica maiúscula
// o resto continua como a pessoa digitou e siglas como "TI" não mudam

export function capitalizarPrimeira(texto: string) {
  return texto.replace(
    /^(\s*)(\p{L})/u,
    (_, espaco: string, letra: string) =>
      espaco + letra.toLocaleUpperCase("pt-BR"),
  );
}

// para campos de "um item por linha", a primeira letra de cada linha
export function capitalizarLinhas(texto: string) {
  return texto.split("\n").map(capitalizarPrimeira).join("\n");
}
