import { CreateSalaDto } from '../dto/create-sala.dto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateSalaDto } from '../dto/update-sala.dto';

@Injectable()
export class SalasService {
  constructor(private prisma: PrismaService) {}

  criarSala(createSalaDto: CreateSalaDto) {
    return this.prisma.sala.create({
      data: createSalaDto,
    });
  }

  criarVariasSalas(createSalaDto: CreateSalaDto[]) {
    return this.prisma.sala.createMany({
      data: createSalaDto,
    });
  }

  listarTodasSalas() {
    return this.prisma.sala.findMany({
      include: { horarios: true },
      orderBy: [{ bloco: 'asc' }, { andar: 'asc' }, { nomeSala: 'asc' }],
    });
  }

  listarUmaSala(id: number) {
    return this.prisma.sala.findUnique({
      where: { idSala: id },
      include: { horarios: true },
    });
  }

  apagarSala(id: number) {
    return this.prisma.sala.delete({
      where: { idSala: id },
    });
  }

  updateSala(id: number, updateSalaDto: UpdateSalaDto) {
    return this.prisma.sala.update({
      where: { idSala: id },
      data: updateSalaDto,
    });
  }

  async atualizarImagemSala(
    id: number,
    caminhoImagem: string,
    fallback?: {
      nomeSala: string;
      bloco: string;
      andar: string;
      titulo?: string;
    },
  ) {
    if (id > 0) {
      return this.prisma.sala.update({
        where: { idSala: id },
        data: { imagem: caminhoImagem },
      });
    }

    if (!fallback?.nomeSala || !fallback?.bloco || !fallback?.andar) {
      throw new NotFoundException('Sala não encontrada para vincular a imagem.');
    }

    const existente = await this.prisma.sala.findFirst({
      where: {
        nomeSala: fallback.nomeSala,
        bloco: fallback.bloco,
      },
    });

    if (existente) {
      return this.prisma.sala.update({
        where: { idSala: existente.idSala },
        data: { imagem: caminhoImagem },
      });
    }

    return this.prisma.sala.create({
      data: {
        nomeSala: fallback.nomeSala,
        bloco: fallback.bloco,
        andar: fallback.andar,
        titulo: fallback.titulo ?? '',
        imagem: caminhoImagem,
      },
    });
  }

  async getMapaSalas(filtro?: { bloco?: string; andar?: string; turma?: string }) {
    if (!filtro?.bloco && !filtro?.andar && !filtro?.turma) {
      return [];
    }

    const turmaNormalizada = filtro.turma?.trim().toUpperCase();

    const salas = await this.prisma.sala.findMany({
      where: {
        ...(filtro.bloco ? { bloco: filtro.bloco } : {}),
        ...(filtro.andar ? { andar: filtro.andar } : {}),
      },
      include: {
        horarios: turmaNormalizada
          ? { where: { turma: { equals: turmaNormalizada } } }
          : true,
      },
    });

    const aulasPorNomeSala = turmaNormalizada
      ? await this.prisma.horarioAula.findMany({
          where: {
            turma: turmaNormalizada,
            salaNome: { not: null },
          },
        })
      : [];

    return salas.map((sala) => {
      const aulasPorTexto = aulasPorNomeSala.filter(
        (a) => a.salaNome?.trim().toUpperCase() === sala.nomeSala.trim().toUpperCase(),
      );

      const todosHorarios = [
        ...sala.horarios,
        ...aulasPorTexto.filter(
          (a) => !sala.horarios.some((h) => h.idHorariosAula === a.idHorariosAula),
        ),
      ];

      return {
        idSala: sala.idSala,
        nomeSala: sala.nomeSala,
        titulo: sala.titulo,
        bloco: sala.bloco,
        andar: sala.andar,
        imagem: sala.imagem,
        horarios: sala.horarios,
        destaque: todosHorarios.length > 0,
      };
    });
  }
}