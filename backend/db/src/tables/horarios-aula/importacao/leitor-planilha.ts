import { BadRequestException } from '@nestjs/common';
import { Workbook } from 'exceljs';
import { lerCsv } from './csv.util';
import type { AbaPlanilha, Celula, LinhaPlanilha } from './normalizar-aulas';

export const limiteLinhas = 5000;

// o exceljs devolve objetos para fórmulas, texto formatado e links
function valorDaCelula(valor: unknown): Celula {
  if (valor == null) return null;
  if (valor instanceof Date) return valor;
  if (typeof valor === 'string' || typeof valor === 'number') return valor;
  if (typeof valor === 'boolean') return valor ? 'sim' : 'não';

  if (typeof valor === 'object') {
    const objeto = valor as Record<string, unknown>;
    if ('result' in objeto) return valorDaCelula(objeto.result); // fórmula
    if (Array.isArray(objeto.richText)) {
      return objeto.richText
        .map((parte: { text?: string }) => parte.text ?? '')
        .join('');
    }
    if (typeof objeto.text === 'string') return objeto.text; // link
  }
  return null; // erros #REF!, #N/A... e o que não for reconhecido
}

async function lerXlsx(buffer: Buffer): Promise<AbaPlanilha[]> {
  const livro = new Workbook();
  try {
    await livro.xlsx.load(
      buffer as unknown as Parameters<Workbook['xlsx']['load']>[0],
    );
  } catch {
    throw new BadRequestException(
      'Não foi possível abrir a planilha, confira se o arquivo é um .xlsx válido',
    );
  }

  const abas: AbaPlanilha[] = [];
  livro.eachSheet((aba) => {
    if (aba.state !== 'visible') return; // ignora abas ocultas
    if (aba.actualRowCount > limiteLinhas) {
      throw new BadRequestException(
        `A aba "${aba.name}" tem mais de ${limiteLinhas} linhas`,
      );
    }

    const linhas: LinhaPlanilha[] = [];
    aba.eachRow({ includeEmpty: false }, (linha, numero) => {
      const celulas: Celula[] = [];
      linha.eachCell({ includeEmpty: true }, (celula, coluna) => {
        celulas[coluna - 1] = valorDaCelula(celula.value);
      });
      // Array.from troca os buracos do array por null
      linhas.push({ numero, celulas: Array.from(celulas, (c) => c ?? null) });
    });
    abas.push({ nome: aba.name, linhas });
  });
  return abas;
}

// lê tudo na memória, nada é gravado em disco por o Vercel não permitir
export async function lerPlanilha(
  arquivo: Express.Multer.File,
): Promise<AbaPlanilha[]> {
  const nome = arquivo.originalname.toLowerCase();

  if (nome.endsWith('.xlsx')) {
    // .xlsx é um zip, então começa com "PK"
    if (arquivo.buffer.subarray(0, 2).toString('latin1') !== 'PK') {
      throw new BadRequestException('O arquivo não é um .xlsx válido');
    }
    return lerXlsx(arquivo.buffer);
  }

  if (nome.endsWith('.csv')) {
    const linhas = lerCsv(arquivo.buffer);
    if (linhas.length > limiteLinhas) {
      throw new BadRequestException(
        `O arquivo tem mais de ${limiteLinhas} linhas`,
      );
    }
    // sem coluna "turma", o nome do arquivo é usado como turma
    return [{ nome: arquivo.originalname.replace(/\.csv$/i, ''), linhas }];
  }

  throw new BadRequestException(
    'Envie um arquivo .xlsx ou .csv (arquivos .xls antigos precisam ser salvos como .xlsx)',
  );
}
