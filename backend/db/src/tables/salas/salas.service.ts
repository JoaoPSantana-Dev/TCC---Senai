import { CreateSalaDto } from '../dto/create-sala.dto';
import { Injectable } from '@nestjs/common';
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

  async getMapaSalas(filtro?: { bloco?: string; andar?: string; turma?: string }) {
    // Bloqueia retorno caso nenhum filtro tenha sido escolhido na página HorariosAula
    if (!filtro?.bloco && !filtro?.andar && !filtro?.turma) {
      return [];
    }

    const salas = await this.prisma.sala.findMany({
      where: {
        ...(filtro.bloco ? { bloco: filtro.bloco } : {}),
        ...(filtro.andar ? { andar: filtro.andar } : {}),
      },
      include: {
        horarios: filtro.turma
          ? { where: { nomeCurso: { equals: filtro.turma } } }
          : true,
      },
    });

    return salas.map((sala) => ({
      idSala: sala.idSala,
      nomeSala: sala.nomeSala,
      titulo: sala.titulo, // remova se não adicionou a coluna titulo
      bloco: sala.bloco,
      andar: sala.andar,
      imagem: sala.imagem,
      horarios: sala.horarios,
      destaque: Boolean(sala.horarios && sala.horarios.length > 0),
    }));
  }
}