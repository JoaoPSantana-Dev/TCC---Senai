// transforma as linhas cruas da planilha em aulas validadas e padronizadas.
// arquivo sem dependências do Nest/Prisma, para ser fácil de testar.

import { ladoDaTurma, ladosSeCruzam, turmaBase } from './turma.util';

export type Celula = string | number | Date | null;

export interface LinhaPlanilha {
  numero: number; // número da linha como aparece no Excel (cabeçalho = 1)
  celulas: Celula[];
}

export interface AbaPlanilha {
  nome: string;
  linhas: LinhaPlanilha[];
}

export interface AulaNormalizada {
  turma: string;
  diaSemana: number; // 1 = segunda ... 7 = domingo
  horaInicio: string; // "HH:MM"
  horaFim: string; // "HH:MM"
  turno: 'Matutino' | 'Vespertino' | 'Noturno';
  disciplina: string;
  professor: string | null;
  sala: string | null;
}

export interface Problema {
  aba: string;
  linha: number;
  coluna?: string;
  mensagem: string;
}

export interface ResultadoNormalizacao {
  aulas: AulaNormalizada[];
  erros: Problema[];
  avisos: Problema[];
  abasLidas: string[];
  abasIgnoradas: string[];
}

export const nomesDias = [
  '',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
  'Domingo',
];

// limites alinhados com as colunas do banco
const limites = { turma: 100, disciplina: 191, professor: 191, sala: 100 };

type Campo =
  | 'turma'
  | 'dia'
  | 'inicio'
  | 'fim'
  | 'horario'
  | 'disciplina'
  | 'professor'
  | 'sala';

// nomes aceitos no cabeçalho já sem acento e em minúsculas
const apelidos: Record<Campo, string[]> = {
  turma: ['turma', 'classe', 'grupo'],
  dia: ['dia', 'dia da semana', 'dia semana', 'semana'],
  inicio: [
    'inicio',
    'hora inicio',
    'hora de inicio',
    'horario inicio',
    'horario de inicio',
    'inicia',
    'entrada',
  ],
  fim: [
    'fim',
    'hora fim',
    'hora de fim',
    'horario fim',
    'horario de fim',
    'termino',
    'hora termino',
    'hora de termino',
    'saida',
  ],
  horario: ['horario', 'hora', 'periodo', 'horas'],
  disciplina: [
    'disciplina',
    'materia',
    'unidade curricular',
    'uc',
    'componente curricular',
    'aula',
  ],
  professor: ['professor', 'professora', 'docente', 'instrutor', 'prof'],
  sala: ['sala', 'ambiente', 'local', 'laboratorio'],
};

export function simplificar(valor: unknown): string {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function texto(celula: Celula | undefined): string {
  if (celula == null || celula instanceof Date) return '';
  return String(celula).replace(/\s+/g, ' ').trim();
}

function descrever(celula: Celula | undefined): string {
  const t = texto(celula);
  return t ? `"${t}"` : 'vazio';
}

const doisDigitos = (n: number) => String(n).padStart(2, '0');

function montarHora(h: number, m: number): string | null {
  return h >= 0 && h <= 23 && m >= 0 && m <= 59
    ? `${doisDigitos(h)}:${doisDigitos(m)}`
    : null;
}

// aceita célula de hora do Excel, fração do dia, "7:30", "07:30", "7h30", "7h", "07.30"
export function lerHora(celula: Celula | undefined): string | null {
  if (celula == null) return null;

  // hora formatada no Excel chega como Date de 1899, só importa o horário em UTC
  if (celula instanceof Date) {
    return montarHora(celula.getUTCHours(), celula.getUTCMinutes());
  }

  if (typeof celula === 'number') {
    if (celula >= 0 && celula < 1) {
      const minutos = Math.round(celula * 1440);
      return montarHora(Math.floor(minutos / 60) % 24, minutos % 60);
    }
    return Number.isInteger(celula) ? montarHora(celula, 0) : null;
  }

  const m = /^(\d{1,2})(?:\s*[:h.]\s*(\d{2}))?(?::\d{2})?\s*h?$/i.exec(
    celula.trim(),
  );
  return m ? montarHora(Number(m[1]), Number(m[2] ?? 0)) : null;
}

// "07:30 - 09:10", "7h30 às 9h10", "07:30 até 09:10", "07:30/09:10"
export function lerIntervalo(
  celula: Celula | undefined,
): [string, string] | null {
  if (typeof celula !== 'string') return null;
  const partes = celula
    .trim()
    .split(/\s+(?:às|as|até|ate|a|à)\s+|\s*[-–—/]\s*/i);
  if (partes.length !== 2) return null;
  const inicio = lerHora(partes[0]);
  const fim = lerHora(partes[1]);
  return inicio && fim ? [inicio, fim] : null;
}

const prefixosDias: [string, number][] = [
  ['seg', 1],
  ['ter', 2],
  ['qua', 3],
  ['qui', 4],
  ['sex', 5],
  ['sab', 6],
  ['dom', 7],
];

// aceita "Segunda", "seg", "segunda-feira", "2ª feira" (2ª = segunda ... 6ª = sexta)
export function lerDia(celula: Celula | undefined): number | null {
  if (celula == null || celula instanceof Date) return null;
  const t = simplificar(celula);

  const ordinal = /^([2-7])\s?a?\s?(?:feira)?$/.exec(t);
  if (ordinal) return Number(ordinal[1]) - 1;

  if (t.length < 3) return null;
  return prefixosDias.find(([prefixo]) => t.startsWith(prefixo))?.[1] ?? null;
}

function turnoDaHora(horaInicio: string): AulaNormalizada['turno'] {
  const hora = Number(horaInicio.slice(0, 2));
  if (hora < 12) return 'Matutino';
  if (hora < 18) return 'Vespertino';
  return 'Noturno';
}

function campoDoCabecalho(celula: Celula | undefined): Campo | null {
  const t = simplificar(celula);
  if (!t) return null;
  for (const [campo, lista] of Object.entries(apelidos)) {
    if (lista.includes(t)) return campo as Campo;
  }
  return null;
}

// procura nas primeiras linhas a que parece o cabeçalho e permite título acima da tabela
function encontrarCabecalho(linhas: LinhaPlanilha[]) {
  for (const linha of linhas.slice(0, 15)) {
    const colunas = new Map<Campo, number>();
    linha.celulas.forEach((celula, indice) => {
      const campo = campoDoCabecalho(celula);
      if (campo && !colunas.has(campo)) colunas.set(campo, indice);
    });
    const temHora =
      (colunas.has('inicio') && colunas.has('fim')) || colunas.has('horario');
    if (colunas.has('dia') && colunas.has('disciplina') && temHora) {
      return { linha, colunas };
    }
  }
  return null;
}

interface Item {
  aula: AulaNormalizada;
  origem: { aba: string; linha: number };
}

// pares de aulas que se sobrepõem dentro do mesmo grupo, mesma turma+dia, mesmo professor+dia...
// com "conflita", só conta o par que também passa nessa regra, exemplo: lado A e lado B não se atrapalham
function sobreposicoes(
  itens: Item[],
  chave: (item: Item) => string | null,
  conflita?: (a: Item, b: Item) => boolean,
): [Item, Item][] {
  const grupos = new Map<string, Item[]>();
  for (const item of itens) {
    const k = chave(item);
    if (!k) continue;
    const grupo = grupos.get(k);
    if (grupo) grupo.push(item);
    else grupos.set(k, [item]);
  }

  const pares: [Item, Item][] = [];
  for (const grupo of grupos.values()) {
    grupo.sort((a, b) => a.aula.horaInicio.localeCompare(b.aula.horaInicio));

    if (conflita) {
      // ordenado pelo início, então duas aulas se sobrepõem se a segunda começa antes de a primeira acabar
      for (let i = 0; i < grupo.length; i++) {
        for (let j = i + 1; j < grupo.length; j++) {
          if (
            grupo[j].aula.horaInicio < grupo[i].aula.horaFim &&
            conflita(grupo[i], grupo[j])
          ) {
            pares.push([grupo[i], grupo[j]]);
          }
        }
      }
      continue;
    }

    let anterior = grupo[0];
    for (const atual of grupo.slice(1)) {
      if (atual.aula.horaInicio < anterior.aula.horaFim) {
        pares.push([anterior, atual]);
      }
      if (atual.aula.horaFim > anterior.aula.horaFim) anterior = atual;
    }
  }
  return pares;
}

export function normalizarAulas(abas: AbaPlanilha[]): ResultadoNormalizacao {
  const itens: Item[] = [];
  const erros: Problema[] = [];
  const avisos: Problema[] = [];
  const abasLidas: string[] = [];
  const abasIgnoradas: string[] = [];

  for (const aba of abas) {
    const cabecalho = encontrarCabecalho(aba.linhas);
    if (!cabecalho) {
      abasIgnoradas.push(aba.nome);
      continue;
    }
    abasLidas.push(aba.nome);

    const { colunas } = cabecalho;
    const pegar = (linha: LinhaPlanilha, campo: Campo) =>
      linha.celulas[colunas.get(campo) ?? -1] ?? null;
    const separado = colunas.has('inicio') && colunas.has('fim');

    for (const linha of aba.linhas) {
      if (linha.numero <= cabecalho.linha.numero) continue;

      // linha sem dia, disciplina e hora é só enfeite/linha em branco
      const preenchida = (campo: Campo) => {
        const celula = pegar(linha, campo);
        return (
          celula instanceof Date ||
          typeof celula === 'number' ||
          !!texto(celula)
        );
      };
      if (
        !(['dia', 'disciplina', 'inicio', 'fim', 'horario'] as Campo[]).some(
          preenchida,
        )
      )
        continue;

      const errosAntes = erros.length;
      const erro = (coluna: string, mensagem: string) =>
        erros.push({ aba: aba.nome, linha: linha.numero, coluna, mensagem });

      // sem coluna "turma", o nome da aba ou do arquivo vira a turma
      const turma = (
        colunas.has('turma') ? texto(pegar(linha, 'turma')) : aba.nome.trim()
      ).toUpperCase();
      if (!turma) erro('Turma', 'Turma vazia');
      else if (turma.length > limites.turma)
        erro('Turma', `Turma com no máximo ${limites.turma} letras`);

      const diaSemana = lerDia(pegar(linha, 'dia'));
      if (!diaSemana)
        erro(
          'Dia',
          `Dia da semana inválido: ${descrever(pegar(linha, 'dia'))}`,
        );

      let horaInicio: string | null = null;
      let horaFim: string | null = null;
      if (separado) {
        horaInicio = lerHora(pegar(linha, 'inicio'));
        horaFim = lerHora(pegar(linha, 'fim'));
        if (!horaInicio)
          erro(
            'Início',
            `Hora de início inválida: ${descrever(pegar(linha, 'inicio'))}`,
          );
        if (!horaFim)
          erro(
            'Fim',
            `Hora de fim inválida: ${descrever(pegar(linha, 'fim'))}`,
          );
      } else {
        const intervalo = lerIntervalo(pegar(linha, 'horario'));
        if (intervalo) [horaInicio, horaFim] = intervalo;
        else
          erro(
            'Horário',
            `Horário inválido: ${descrever(pegar(linha, 'horario'))} (use por exemplo 07:30 - 09:10)`,
          );
      }
      if (horaInicio && horaFim && horaFim <= horaInicio)
        erro(
          'Fim',
          `O fim (${horaFim}) precisa ser depois do início (${horaInicio})`,
        );

      const disciplina = texto(pegar(linha, 'disciplina'));
      if (!disciplina) erro('Disciplina', 'Disciplina vazia');
      else if (disciplina.length > limites.disciplina)
        erro(
          'Disciplina',
          `Disciplina com no máximo ${limites.disciplina} letras`,
        );

      const professor = texto(pegar(linha, 'professor')) || null;
      if (professor && professor.length > limites.professor)
        erro(
          'Professor',
          `Professor com no máximo ${limites.professor} letras`,
        );

      const sala = texto(pegar(linha, 'sala')) || null;
      if (sala && sala.length > limites.sala)
        erro('Sala', `Sala com no máximo ${limites.sala} letras`);

      if (erros.length > errosAntes) continue;

      itens.push({
        origem: { aba: aba.nome, linha: linha.numero },
        aula: {
          turma,
          diaSemana: diaSemana!,
          horaInicio: horaInicio!,
          horaFim: horaFim!,
          turno: turnoDaHora(horaInicio!),
          disciplina,
          professor,
          sala,
        },
      });
    }
  }

  const onde = (a: Item, b: Item) =>
    `${a.origem.aba !== b.origem.aba ? `aba "${a.origem.aba}", ` : ''}linha ${a.origem.linha}`;
  const resumo = (i: Item) =>
    `${i.aula.horaInicio}–${i.aula.horaFim} ${i.aula.disciplina}`;

  // a mesma turma não pode ter duas aulas ao mesmo tempo
  // "TDS-03", "TDS-03 (A)" e "TDS-03 (B)" são a mesma turma, e o lado A e o lado B
  // podem ter aulas diferentes no mesmo horário porque a turma está dividida
  for (const [a, b] of sobreposicoes(
    itens,
    (i) => `${turmaBase(i.aula.turma)}|${i.aula.diaSemana}`,
    (a, b) =>
      ladosSeCruzam(ladoDaTurma(a.aula.turma), ladoDaTurma(b.aula.turma)),
  )) {
    erros.push({
      ...b.origem,
      coluna: 'Início',
      mensagem: `Aula da turma ${b.aula.turma} se sobrepõe à ${onde(a, b)} (${a.aula.turma}, ${resumo(a)})`,
    });
  }

  // professor ou sala em duas turmas ao mesmo tempo só avisa, pode ser aula conjunta
  const avisar = (
    rotulo: string,
    valor: (i: Item) => string | null,
    coluna: string,
  ) => {
    for (const [a, b] of sobreposicoes(itens, (i) => {
      const v = valor(i);
      return v ? `${v.toLowerCase()}|${i.aula.diaSemana}` : null;
    })) {
      if (turmaBase(a.aula.turma) === turmaBase(b.aula.turma)) continue;
      avisos.push({
        ...b.origem,
        coluna,
        mensagem: `${rotulo} ${valor(b)} também está na turma ${a.aula.turma} nesse horário (${onde(a, b)}, ${resumo(a)})`,
      });
    }
  };
  avisar('Professor', (i) => i.aula.professor, 'Professor');
  avisar('Sala', (i) => i.aula.sala, 'Sala');

  const ordenar = (a: Problema, b: Problema) =>
    a.aba.localeCompare(b.aba) || a.linha - b.linha;

  return {
    aulas: itens
      .map((i) => i.aula)
      .sort(
        (a, b) =>
          a.turma.localeCompare(b.turma) ||
          a.diaSemana - b.diaSemana ||
          a.horaInicio.localeCompare(b.horaInicio),
      ),
    erros: erros.sort(ordenar),
    avisos: avisos.sort(ordenar),
    abasLidas,
    abasIgnoradas,
  };
}
