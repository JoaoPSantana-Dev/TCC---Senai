// regras para turmas divididas em lado A e lado B
// "TDS-03", "TDS-03 (A)" e "TDS-03 (B)" são a mesma turma, só que o lado diz quem está na aula
// nada disso muda o que está gravado no banco ou na
// planilha, o nome continua como veio, só é interpretado aqui

export type Lado = 'A' | 'B';

// aceita "TDS-03 (A)", "TDS-03 (lado A)" e "TDS-03 lado A"
const padraoLado =
  /^(.*?)\s*(?:\(\s*(?:lado\s*)?([AB])\s*\)|\blado\s+([AB]))\s*$/i;

export function separarTurma(turma: string): {
  base: string;
  lado: Lado | null;
} {
  const limpa = turma.replace(/\s+/g, ' ').trim();
  const achou = padraoLado.exec(limpa);
  if (!achou || !achou[1]) return { base: limpa.toUpperCase(), lado: null };
  return {
    base: achou[1].trim().toUpperCase(),
    lado: (achou[2] ?? achou[3]).toUpperCase() as Lado,
  };
}

export const turmaBase = (turma: string) => separarTurma(turma).base;

export const ladoDaTurma = (turma: string) => separarTurma(turma).lado;

// aula da turma inteira sem lado divide a turma com os dois lados,
// então só os lados A e B entre si podem ter aulas no mesmo horário
export function ladosSeCruzam(a: Lado | null, b: Lado | null): boolean {
  return a === null || b === null || a === b;
}
