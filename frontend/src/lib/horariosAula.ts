import * as z from "zod";

// tipos, constantes e funções da tela de horário das aulas
// as regras de turno, hora e tamanho do arquivo têm uma cópia no backend em
// backend/db/src/tables/horarios-aula, dto e importação
// se mudar aqui, vê se muda lá também

export const turnos = ["Matutino", "Vespertino", "Noturno"] as const;
export type Turno = (typeof turnos)[number];

// 1 = segunda ... 7 = domingo
export const nomesDias = [
  "",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
  "Domingo",
];

// limites alinhados com as colunas do banco
export const limites = {
  turma: 100,
  disciplina: 191,
  professor: 191,
  sala: 100,
};

export const regexHora = /^([01]\d|2[0-3]):[0-5]\d$/;

export interface Sala {
  idSala: number;
  nomeSala: string;
  titulo: string
  andar: string;
  bloco: string;
  imagem: string;
}

export type Lado = "A" | "B";

export interface HorarioAula {
  idHorariosAula: number;
  turma: string;
  turmaBase?: string; // "TDS-03" para "TDS-03 (A)"
  lado?: Lado | null; // vem do backend, null = turma inteira
  diaSemana: number;
  horaInicio: string;
  horaFim: string;
  turno: string;
  disciplina: string;
  professor: string | null;
  salaNome: string | null;
  idSala: number | null;
  sala?: Sala | null;
}

// "TDS-03", "TDS-03 (A)" e "TDS-03 (B)" são a mesma turma
// mesma regra do backend em importacao/turma.util.ts
export function turmaBase(turma: string): string {
  const limpa = turma.replace(/\s+/g, " ").trim();
  const achou =
    /^(.*?)\s*(?:\(\s*(?:lado\s*)?[AB]\s*\)|\blado\s+[AB])\s*$/i.exec(limpa);
  return (achou?.[1] ? achou[1].trim() : limpa).toUpperCase();
}

// o nome da sala como o administrador escreveu vale mais que o cadastro de salas
export function nomeDaSala(aula: HorarioAula) {
  return aula.salaNome || aula.sala?.nomeSala || null;
}

// mesma regra do backend em normalizar-aulas.ts, antes das 12h é matutino, antes das 18h vespertino
export function turnoDaHora(hora: string): Turno {
  const horas = Number(hora.slice(0, 2));
  if (horas < 12) return "Matutino";
  if (horas < 18) return "Vespertino";
  return "Noturno";
}

//=============================================================================
// formulário de uma aula

export interface DadosAula {
  turma: string;
  diaSemana: number;
  horaInicio: string;
  horaFim: string;
  turno: Turno;
  disciplina: string;
  professor: string;
  salaNome: string;
}

export type ErrosAula = Partial<Record<keyof DadosAula, string>>;

export function aulaVazia(turma = ""): DadosAula {
  return {
    turma,
    diaSemana: 1,
    horaInicio: "",
    horaFim: "",
    turno: "Matutino",
    disciplina: "",
    professor: "",
    salaNome: "",
  };
}

export function aulaParaFormulario(aula: HorarioAula): DadosAula {
  return {
    turma: aula.turma,
    diaSemana: aula.diaSemana,
    horaInicio: aula.horaInicio,
    horaFim: aula.horaFim,
    turno: turnos.includes(aula.turno as Turno)
      ? (aula.turno as Turno)
      : turnoDaHora(aula.horaInicio),
    disciplina: aula.disciplina,
    professor: aula.professor ?? "",
    salaNome: aula.salaNome ?? "",
  };
}

const schemaAula = z
  .object({
    turma: z
      .string()
      .trim()
      .min(1, "Turma é obrigatória")
      .max(limites.turma, "Turma muito longa"),
    diaSemana: z.number().int().min(1).max(7),
    horaInicio: z.string().regex(regexHora, "Informe a hora de início"),
    horaFim: z.string().regex(regexHora, "Informe a hora de término"),
    turno: z.enum(turnos),
    disciplina: z
      .string()
      .trim()
      .min(1, "Disciplina é obrigatória")
      .max(limites.disciplina, "Disciplina muito longa"),
    professor: z.string().trim().max(limites.professor, "Nome muito longo"),
    salaNome: z.string().trim().max(limites.sala, "Nome da sala muito longo"),
  })
  .refine(
    (d) =>
      !regexHora.test(d.horaInicio) ||
      !regexHora.test(d.horaFim) ||
      d.horaFim > d.horaInicio,
    { message: "O término precisa ser depois do início", path: ["horaFim"] },
  );

export function validarAula(dados: DadosAula): ErrosAula {
  const resultado = schemaAula.safeParse(dados);
  if (resultado.success) return {};

  const erros: ErrosAula = {};
  for (const problema of resultado.error.issues) {
    const campo = problema.path[0] as keyof DadosAula;
    if (!erros[campo]) erros[campo] = problema.message;
  }
  return erros;
}

// o backend busca a turma em maiúsculas, ?turma=tds-03 vira TDS-03, então ela é gravada assim
export function dadosParaEnvio(dados: DadosAula) {
  return {
    turma: dados.turma.trim().toUpperCase(),
    diaSemana: dados.diaSemana,
    horaInicio: dados.horaInicio,
    horaFim: dados.horaFim,
    turno: dados.turno,
    disciplina: dados.disciplina.trim(),
    professor: dados.professor.trim() || null,
    salaNome: dados.salaNome.trim().toUpperCase() || null,
  };
}

//=============================================================================
// grade semanal com linhas = horários, colunas = dias

export interface Faixa {
  chave: string;
  inicio: string;
  fim: string;
}

export interface Grade {
  dias: number[];
  faixas: Faixa[];
  aulas: Map<string, HorarioAula[]>;
}

export function chaveCelula(dia: number, faixa: string) {
  return `${dia}|${faixa}`;
}

export function montarGrade(horarios: HorarioAula[]): Grade {
  // segunda a sexta sempre aparecem, sábado e domingo só se tiver aula
  const dias = new Set([1, 2, 3, 4, 5]);
  const faixas = new Map<string, Faixa>();
  const aulas = new Map<string, HorarioAula[]>();

  for (const aula of horarios) {
    dias.add(aula.diaSemana);

    const chave = `${aula.horaInicio}-${aula.horaFim}`;
    faixas.set(chave, { chave, inicio: aula.horaInicio, fim: aula.horaFim });

    const celula = chaveCelula(aula.diaSemana, chave);
    aulas.set(celula, [...(aulas.get(celula) ?? []), aula]);
  }

  return {
    dias: [...dias].sort((a, b) => a - b),
    faixas: [...faixas.values()].sort(
      (a, b) => a.inicio.localeCompare(b.inicio) || a.fim.localeCompare(b.fim),
    ),
    aulas,
  };
}

// getDay() devolve 0 para domingo, no banco domingo é 7
export function diaDaSemana(data: Date) {
  return data.getDay() === 0 ? 7 : data.getDay();
}

export function horaDoDia(data: Date) {
  const horas = String(data.getHours()).padStart(2, "0");
  const minutos = String(data.getMinutes()).padStart(2, "0");
  return `${horas}:${minutos}`;
}

//=============================================================================
// chamadas às rotas /api/horarios-aula, elas repassam ao backend com o token do cookie

export type MetodoHorarios = "GET" | "POST" | "PATCH" | "DELETE";

export function mensagemDeErro(dados: unknown, padrao: string) {
  const mensagem = (dados as { message?: unknown } | null)?.message;
  if (Array.isArray(mensagem)) return mensagem.join(". ");
  return typeof mensagem === "string" && mensagem ? mensagem : padrao;
}

// caminho começa com "/" ou "?" ou é vazio, por exemplo "", "/turmas", "/12", "?turma=TDS-03"
export async function chamarHorarios(
  caminho: string,
  metodo: MetodoHorarios = "GET",
  corpo?: unknown,
) {
  const resposta = await fetch(`/api/horarios-aula${caminho}`, {
    method: metodo,
    headers: { "Content-Type": "application/json" },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
    cache: "no-store",
  });
  const dados: unknown = await resposta.json().catch(() => ({}));
  return { ok: resposta.ok, status: resposta.status, dados };
}

export async function buscarTurmas(): Promise<string[]> {
  const { ok, dados } = await chamarHorarios("/turmas");
  if (!ok || !Array.isArray(dados)) {
    throw new Error(mensagemDeErro(dados, "Falha ao buscar as turmas"));
  }
  return dados as string[];
}

export async function buscarHorarios(turma: string): Promise<HorarioAula[]> {
  const { ok, dados } = await chamarHorarios(
    `?turma=${encodeURIComponent(turma)}`,
  );
  if (!ok || !Array.isArray(dados)) {
    throw new Error(mensagemDeErro(dados, "Falha ao buscar os horários"));
  }
  return dados as HorarioAula[];
}

// o editor avisa a grade da tela que os horários mudaram
export const eventoHorariosAtualizados = "horarios-atualizados";

export function avisarHorariosAtualizados() {
  window.dispatchEvent(new CustomEvent(eventoHorariosAtualizados));
}

//=============================================================================
// importação da planilha

export const modosImportacao = [
  {
    valor: "substituir",
    titulo: "Substituir tudo",
    descricao: "Apaga todos os horários atuais e grava os da planilha",
  },
  {
    valor: "turmas",
    titulo: "Trocar só as turmas da planilha",
    descricao:
      "Mantém as outras turmas e troca os horários das que aparecem na planilha",
  },
  {
    valor: "adicionar",
    titulo: "Adicionar aos existentes",
    descricao: "Mantém tudo o que já existe e acrescenta as aulas da planilha",
  },
] as const;
export type ModoImportacao = (typeof modosImportacao)[number]["valor"];

export const tamanhoMaximoPlanilha = 4 * 1024 * 1024; // igual no backend
export const extensoesPlanilha = ".xlsx,.csv";

export function validarArquivoPlanilha(arquivo: File): string | null {
  if (!/\.(xlsx|csv)$/i.test(arquivo.name)) {
    return "Envie um arquivo .xlsx ou .csv (arquivos .xls antigos precisam ser salvos como .xlsx)";
  }
  if (arquivo.size === 0) return "A planilha está vazia";
  if (arquivo.size > tamanhoMaximoPlanilha) {
    return `A planilha pode ter no máximo ${tamanhoMaximoPlanilha / 1024 / 1024}mb`;
  }
  return null;
}

export interface ProblemaPlanilha {
  aba: string;
  linha: number;
  coluna?: string;
  mensagem: string;
}

export interface AulaPrevia {
  turma: string;
  diaSemana: number;
  horaInicio: string;
  horaFim: string;
  turno: string;
  disciplina: string;
  professor: string | null;
  sala: string | null;
}

export interface ResumoImportacao {
  salvo: boolean;
  modo: ModoImportacao;
  totalAulas: number;
  turmas: { turma: string; aulas: number }[];
  abasLidas: string[];
  abasIgnoradas: string[];
  totalAvisos: number;
  avisos: ProblemaPlanilha[];
  previa?: AulaPrevia[];
}

export interface FalhaImportacao {
  mensagem: string;
  totalErros: number;
  erros: ProblemaPlanilha[];
  avisos: ProblemaPlanilha[];
}

export function lerFalhaImportacao(
  dados: unknown,
  padrao: string,
): FalhaImportacao {
  const corpo = (dados ?? {}) as {
    totalErros?: number;
    erros?: ProblemaPlanilha[];
    avisos?: ProblemaPlanilha[];
  };
  const erros = Array.isArray(corpo.erros) ? corpo.erros : [];
  return {
    mensagem: mensagemDeErro(dados, padrao),
    totalErros: corpo.totalErros ?? erros.length,
    erros,
    avisos: Array.isArray(corpo.avisos) ? corpo.avisos : [],
  };
}

// multipart com o arquivo no campo "arquivo"
// validar=true só confere a planilha, sem gravar nada
export async function enviarPlanilha(
  arquivo: File,
  modo: ModoImportacao,
  apenasValidar: boolean,
) {
  const corpo = new FormData();
  corpo.append("arquivo", arquivo);

  const resposta = await fetch(
    `/api/horarios-aula/importar?modo=${modo}&validar=${apenasValidar}`,
    { method: "POST", body: corpo, cache: "no-store" },
  );
  const dados: unknown = await resposta.json().catch(() => ({}));
  return { ok: resposta.ok, status: resposta.status, dados };
}
