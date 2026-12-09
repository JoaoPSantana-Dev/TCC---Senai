import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '../../../generated/prisma/client';
import { CreateHorarioAulaDto } from '../dto/create-horario-aula.dto';
import { UpdateHorarioAulaDto } from '../dto/update-horario-aula.dto';
import type { ModoImportacao } from './dto/importar-horarios.dto';
import { lerPlanilha } from './importacao/leitor-planilha';
import {
  AulaNormalizada,
  nomesDias,
  normalizarAulas,
} from './importacao/normalizar-aulas';
import {
  ladoDaTurma,
  ladosSeCruzam,
  separarTurma,
  turmaBase,
} from './importacao/turma.util';
import {
  ConsultarHorariosAulaDto,
  ConsultarIntervalosDto,
} from './dto/consultar-horario.dto';

const maximoDeProblemas = 100;
const tamanhoDoLote = 500;

@Injectable()
export class HorariosAulaService {
  constructor(private prisma: PrismaService) {}

  async criarHorarioAula(createHorarioAulaDto: CreateHorarioAulaDto) {
    if (createHorarioAulaDto.idSala) {
      const sala = await this.prisma.sala.findUnique({
        where: { idSala: createHorarioAulaDto.idSala },
      });

      if (!sala) throw new NotFoundException('Sala nao encontrada');
    }
    return this.prisma.horarioAula.create({
      data: createHorarioAulaDto,
    });
  }

  criarVariosHorariosAula(createHorarioAulaDto: CreateHorarioAulaDto[]) {
    return this.prisma.horarioAula.createMany({
      data: createHorarioAulaDto,
    });
  }

  // "TDS-03", "TDS-03 (A)" e "TDS-03 (B)" são a mesma turma
  // devolve os nomes gravados no banco que valem para o filtro
  // "TDS-03" traz tudo da turma, inclusive os dois lados
  // "TDS-03 (A)" traz as aulas do lado A e as da turma inteira
  private async nomesDaTurma(filtro?: string): Promise<string[] | undefined> {
    if (!filtro?.trim()) return undefined;

    const { base, lado } = separarTurma(filtro);
    const gravadas = await this.prisma.horarioAula.findMany({
      select: { turma: true },
      distinct: ['turma'],
    });

    const nomes = gravadas
      .map((g) => g.turma)
      .filter((nome) => {
        const atual = separarTurma(nome);
        return (
          atual.base === base &&
          (lado === null || ladosSeCruzam(atual.lado, lado))
        );
      });

    // sem nenhuma aula, a busca pelo nome digitado devolve vazio
    return nomes.length > 0 ? nomes : [filtro.trim().toUpperCase()];
  }

  async listarTodosHorarios(filtros: ConsultarHorariosAulaDto = {}) {
    const where: Prisma.HorarioAulaWhereInput = {};
    const nomes = await this.nomesDaTurma(filtros.turma);
    if (nomes) where.turma = { in: nomes };
    if (filtros.dia) where.diaSemana = filtros.dia;
    if (filtros.turno) where.turno = filtros.turno;
    if (filtros.hora) {
      where.horaInicio = { lte: filtros.hora };
      where.horaFim = { gt: filtros.hora };
    }

    const horarios = await this.prisma.horarioAula.findMany({
      where,
      include: { sala: true },
      orderBy: [{ turma: 'asc' }, { diaSemana: 'asc' }, { horaInicio: 'asc' }],
    });
    return horarios
      .map((h) => ({
        ...h,
        turmaBase: turmaBase(h.turma),
        lado: ladoDaTurma(h.turma),
        dia: nomesDias[h.diaSemana],
      }))
      .sort(
        (a, b) =>
          a.turmaBase.localeCompare(b.turmaBase) ||
          a.diaSemana - b.diaSemana ||
          a.horaInicio.localeCompare(b.horaInicio) ||
          (a.lado ?? '').localeCompare(b.lado ?? ''),
      );
  }

  // uma entrada por turma, os lados A e B entram na turma de origem
  async listarTurmas() {
    const turmas = await this.prisma.horarioAula.findMany({
      select: { turma: true },
      distinct: ['turma'],
    });
    return [...new Set(turmas.map((t) => turmaBase(t.turma)))].sort((a, b) =>
      a.localeCompare(b),
    );
  }

  // os intervalos de início e fim que existem, para montar as linhas da grade
  async listarIntervalos(filtros: ConsultarIntervalosDto) {
    const nomes = await this.nomesDaTurma(filtros.turma);
    return this.prisma.horarioAula.findMany({
      where: nomes ? { turma: { in: nomes } } : undefined,
      select: { horaInicio: true, horaFim: true },
      distinct: ['horaInicio', 'horaFim'],
      orderBy: [{ horaInicio: 'asc' }, { horaFim: 'asc' }],
    });
  }
  async listarUmHorario(id: number) {
    const buscarIdHorario = await this.prisma.horarioAula.findUnique({
      where: { idHorariosAula: id },
      include: { sala: true },
    });
    if (!buscarIdHorario) {
      throw new NotFoundException('Horário não encontrado');
    }
    return buscarIdHorario;
  }

  async apagarAula(id: number) {
    await this.listarUmHorario(id);
    return this.prisma.horarioAula.delete({
      where: { idHorariosAula: id },
    });
  }

  async updateAula(id: number, updateAulaDto: UpdateHorarioAulaDto) {
    await this.listarUmHorario(id);
    if (updateAulaDto.idSala) {
      const sala = await this.prisma.sala.findUnique({
        where: { idSala: updateAulaDto.idSala },
      });
      if (!sala) throw new NotFoundException('Sala nao encontrada');
    }
    return this.prisma.horarioAula.update({
      where: { idHorariosAula: id },
      data: updateAulaDto,
    });
  }

  async importar(
    arquivo: Express.Multer.File | undefined,
    modo: ModoImportacao,
    apenasValidar: boolean,
  ) {
    if (!arquivo) {
      throw new BadRequestException('Envie a planilha no campo "arquivo"');
    }

    const abas = await lerPlanilha(arquivo);
    const { aulas, erros, avisos, abasLidas, abasIgnoradas } =
      normalizarAulas(abas);

    if (abasLidas.length === 0) {
      throw new UnprocessableEntityException({
        statusCode: 422,
        error: 'Unprocessable Entity',
        message:
          'Não encontrei o cabeçalho da tabela. Ele precisa ter as colunas: Turma, Dia, Início, Fim, Disciplina (Professor e Sala são opcionais)',
      });
    }

    // tudo ou nada, com qualquer erro nada é gravado
    if (erros.length > 0) {
      throw new UnprocessableEntityException({
        statusCode: 422,
        error: 'Unprocessable Entity',
        message: `A planilha tem ${erros.length} erro(s), corrija e envie de novo. Nada foi salvo.`,
        totalErros: erros.length,
        erros: erros.slice(0, maximoDeProblemas),
        avisos: avisos.slice(0, maximoDeProblemas),
      });
    }

    if (aulas.length === 0) {
      throw new UnprocessableEntityException({
        statusCode: 422,
        error: 'Unprocessable Entity',
        message: 'A planilha não tem nenhuma aula abaixo do cabeçalho',
      });
    }

    // os lados A e B contam na turma de origem
    const contagem = new Map<string, number>();
    for (const aula of aulas) {
      const base = turmaBase(aula.turma);
      contagem.set(base, (contagem.get(base) ?? 0) + 1);
    }

    const resposta = {
      salvo: false,
      modo,
      totalAulas: aulas.length,
      turmas: [...contagem].map(([turma, total]) => ({ turma, aulas: total })),
      abasLidas,
      abasIgnoradas,
      totalAvisos: avisos.length,
      avisos: avisos.slice(0, maximoDeProblemas),
    };

    if (apenasValidar) return { ...resposta, previa: aulas.slice(0, 20) };

    await this.salvar(aulas, modo, [...contagem.keys()]);
    return { ...resposta, salvo: true };
  }

  private async salvar(
    aulas: AulaNormalizada[],
    modo: ModoImportacao,
    turmas: string[],
  ) {
    const dados = aulas.map(({ sala, ...resto }) => ({
      ...resto,
      salaNome: sala,
    }));

    // se algo falhar no meio, o horário antigo continua intacto
    await this.prisma.$transaction(
      async (tx) => {
        if (modo === 'substituir') {
          await tx.horarioAula.deleteMany();
        } else if (modo === 'turmas') {
          // troca a turma inteira: "TDS-03", "TDS-03 (A)" e "TDS-03 (B)" saem juntas
          const bases = new Set(turmas.map(turmaBase));
          const gravadas = await tx.horarioAula.findMany({
            select: { turma: true },
            distinct: ['turma'],
          });
          const apagar = gravadas
            .map((g) => g.turma)
            .filter((nome) => bases.has(turmaBase(nome)));
          await tx.horarioAula.deleteMany({ where: { turma: { in: apagar } } });
        }

        for (let i = 0; i < dados.length; i += tamanhoDoLote) {
          await tx.horarioAula.createMany({
            data: dados.slice(i, i + tamanhoDoLote),
          });
        }
      },
      { timeout: 30_000 },
    );
  }
}
