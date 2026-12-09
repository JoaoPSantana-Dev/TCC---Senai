import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { SalasService } from './salas.service';
import { CreateSalaDto } from '../dto/create-sala.dto';
import { UpdateSalaDto } from '../dto/update-sala.dto';

@Controller('salas')
export class SalasController {
  constructor(private readonly salasService: SalasService) {}

  @Post()
  criarSala(@Body() createSalaDto: CreateSalaDto) {
    return this.salasService.criarSala(createSalaDto);
  }

  @Post('lote')
  criarVariasSalas(@Body() createSalaDto: CreateSalaDto[]) {
    return this.salasService.criarVariasSalas(createSalaDto);
  }

  // Rota para o painel administrativo gerenciar todas as salas
  @Get('todas')
  listarTodasSalas() {
    return this.salasService.listarTodasSalas();
  }

  // Rota usada pelo Mapa: só retorna dados se houver filtro de bloco/andar ou turma
  @Get()
  listarSalasFiltradas(
    @Query('bloco') bloco?: string,
    @Query('andar') andar?: string,
    @Query('turma') turma?: string,
  ) {
    return this.salasService.getMapaSalas({ bloco, andar, turma });
  }

  @Get(':id')
  listarUmaSala(@Param('id') id: number) {
    return this.salasService.listarUmaSala(+id);
  }

  @Delete(':id')
  apagarSala(@Param('id') id: number) {
    return this.salasService.apagarSala(+id);
  }

  @Patch(':id')
  updateSala(@Param('id') id: number, @Body() updateSalaDto: UpdateSalaDto) {
    return this.salasService.updateSala(+id, updateSalaDto);
  }
}