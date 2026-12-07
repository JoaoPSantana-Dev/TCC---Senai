import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  ParseIntPipe,
  Delete,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  AdministradorGuard,
  JwtAuthGuard,
} from '../../modulos/login/jwt-auth.guard';
import { ImportarHorariosQueryDto } from './dto/importar-horarios.dto';
import { CreateHorarioAulaDto } from '../dto/create-horario-aula.dto';
import {
  ConsultarHorariosAulaDto,
  ConsultarIntervalosDto,
} from './dto/consultar-horario.dto';
import { UpdateHorarioAulaDto } from '../dto/update-horario-aula.dto';
import { HorariosAulaService } from './horarios-aula.service';
import { opcoesUploadPlanilha } from './importacao/upload-planilha.util';

@Controller('horarios-aula')
export class HorariosAulaController {
  constructor(private readonly horariosAulaService: HorariosAulaService) {}

  // multipart com o arquivo no campo "arquivo", só administrador
  // ?modo=substituir|turmas|adicionar   ?validar=true (só confere, não grava)
  @Post('importar')
  @UseGuards(JwtAuthGuard, AdministradorGuard)
  @UseInterceptors(FileInterceptor('arquivo', opcoesUploadPlanilha))
  importar(
    @UploadedFile() arquivo: Express.Multer.File | undefined,
    @Query() query: ImportarHorariosQueryDto,
  ) {
    return this.horariosAulaService.importar(
      arquivo,
      query.modo,
      query.validar,
    );
  }

  @Post()
  @UseGuards(JwtAuthGuard, AdministradorGuard)
  criarHorarioAula(@Body() createHorarioAulaDto: CreateHorarioAulaDto) {
    return this.horariosAulaService.criarHorarioAula(createHorarioAulaDto);
  }

  @Post('lote')
  @UseGuards(JwtAuthGuard, AdministradorGuard)
  criarVariosHorariosAula(
    @Body() createHorarioAulaDto: CreateHorarioAulaDto[],
  ) {
    return this.horariosAulaService.criarVariosHorariosAula(
      createHorarioAulaDto,
    );
  }

  // GET /horarios-aula?turma=TDS-03&dia=1&turno=Vespertino&hora=13:00
  @Get()
  listarTodosHorarios(@Query() filtros: ConsultarHorariosAulaDto) {
    return this.horariosAulaService.listarTodosHorarios(filtros);
  }

  // as rotas fixas ficam antes de ":id", senão o Nest entenderia "turmas" como id
  @Get('turmas')
  listarTurmas() {
    return this.horariosAulaService.listarTurmas();
  }

  @Get('intervalos')
  listarIntervalos(@Query() filtros: ConsultarIntervalosDto) {
    return this.horariosAulaService.listarIntervalos(filtros);
  }

  @Get(':id')
  listarUmHorario(@Param('id', ParseIntPipe) id: number) {
    return this.horariosAulaService.listarUmHorario(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, AdministradorGuard)
  apagarAula(@Param('id', ParseIntPipe) id: number) {
    return this.horariosAulaService.apagarAula(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, AdministradorGuard)
  updateAula(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAulaDto: UpdateHorarioAulaDto,
  ) {
    return this.horariosAulaService.updateAula(id, updateAulaDto);
  }
}
