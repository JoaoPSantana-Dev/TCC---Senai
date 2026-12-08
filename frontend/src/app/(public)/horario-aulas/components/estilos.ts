// classes compartilhadas pelos componentes da tela de horário das aulas

export const classeRotulo = "text-sm font-medium text-zinc-800";

export const classeErro = "text-sm text-red-600";

export const classeCampo =
  "w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 hover:border-zinc-500 focus-visible:border-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600/25 aria-invalid:border-red-500 cursor-pointer";

export const focoVisivel =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2";

const botaoBase = `inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${focoVisivel}`;

export const botaoPrimario = `${botaoBase} bg-red-600 text-white hover:bg-red-700`;

export const botaoSecundario = `${botaoBase} border border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100`;

export const botaoPerigo = `${botaoBase} border border-red-200 bg-white text-red-700 hover:bg-red-50`;
