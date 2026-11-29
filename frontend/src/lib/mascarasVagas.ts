import { capitalizarPrimeira } from "./capitalizar";

// máscaras e formatadores dos formulários de vagas, estágios e cursos
// tudo aqui é texto puro, o valor que vai para o backend continua sendo uma string

export { capitalizarPrimeira };

export const soDigitos = (texto: string) => texto.replace(/\D/g, "");

// se a pessoa apagou só um caractere da máscara (parêntese, traço, "h"...), os dígitos não mudam
// e a máscara reaparecia, travando o backspace. Nesse caso apaga o último dígito
export function digitosDigitados(novo: string, anterior: string) {
  const digitos = soDigitos(novo);
  if (novo.length < anterior.length && digitos === soDigitos(anterior)) {
    return digitos.slice(0, -1);
  }
  return digitos;
}

// ---------- telefone: (11) 91234-5678 ----------

export function formatarTelefone(digitos: string) {
  const d = digitos.slice(0, 11);
  if (!d) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10)
    return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function telefoneDeTextoExistente(texto: string) {
  const d = soDigitos(texto);
  return d.length === 10 || d.length === 11 ? formatarTelefone(d) : texto;
}

// ---------- e-mail ----------

export const emailValido = (texto: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto);

// ---------- carga horária: 160h ----------

export function formatarHoras(digitos: string) {
  const d = digitos.slice(0, 4);
  return d ? `${d}h` : "";
}

export function horasDeTextoExistente(texto: string) {
  const d = soDigitos(texto);
  return d ? formatarHoras(d) : texto;
}

// ---------- salário: R$ 1.500,00 ----------

// os dígitos digitados são os centavos: 1 → 0,01 | 150000 → 1.500,00
export function formatarMoeda(digitos: string) {
  const d = digitos.replace(/^0+/, "").slice(0, 10);
  if (!d) return "";
  const valor = Number(d) / 100;
  return `R$ ${valor.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function moedaDeTextoExistente(texto: string) {
  const s = texto.replace(/R\$|\s/g, "");
  if (!s) return "";

  if (/^\d{1,3}(\.\d{3})*(,\d{1,2})?$/.test(s) || /^\d+(,\d{1,2})?$/.test(s)) {
    const [inteiro, decimal = ""] = s.replace(/\./g, "").split(",");
    return formatarMoeda(inteiro + decimal.padEnd(2, "0"));
  }
  if (/^\d+\.\d{1,2}$/.test(s)) {
    const [inteiro, decimal] = s.split(".");
    return formatarMoeda(inteiro + decimal.padEnd(2, "0"));
  }
  return texto;
}

// ---------- lista com bolinhas ----------

const inicioDeItem = /^\s*(?:[•\-*–]\s*)?/;

// cada linha vira um item "• texto", linhas vazias somem
export function limparLista(texto: string) {
  return texto
    .split(/\r?\n/)
    .map((linha) => linha.replace(inicioDeItem, "").trim())
    .filter(Boolean)
    .map((item) => `• ${capitalizarPrimeira(item)}`)
    .join("\n");
}

// enquanto digita garante a bolinha em toda linha, mas mantém linha vazia para a pessoa continuar digitando
export function normalizarLista(texto: string) {
  if (!texto) return "";
  return texto
    .split(/\r?\n/)
    .map((linha) => `• ${capitalizarPrimeira(linha.replace(inicioDeItem, ""))}`)
    .join("\n");
}
