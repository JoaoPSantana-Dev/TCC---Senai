import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  enviarImagemBlob,
  opcoesUploadImagem,
  removerArquivoNoticia,
} from '../noticias/upload-imagem.util';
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

  @Post(':id/imagem')
  @UseInterceptors(FileInterceptor('imagem', opcoesUploadImagem))
  async uploadImagemSala(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body()
    body: {
      nomeSala?: string;
      bloco?: string;
      andar?: string;
      titulo?: string;
    },
  ) {
    if (!file) {
      throw new BadRequestException('Nenhuma imagem foi enviada.');
    }

    const url = await enviarImagemBlob(file, 'salas');
    try {
      return await this.salasService.atualizarImagemSala(+id, url, {
        nomeSala: body.nomeSala ?? '',
        bloco: body.bloco ?? '',
        andar: body.andar ?? '',
        titulo: body.titulo,
      });
    } catch (erro) {
      await removerArquivoNoticia(url); // não deixa imagem órfã no Blob
      throw erro;
    }
  }

  @Get('todas')
  listarTodasSalas() {
    return this.salasService.listarTodasSalas();
  }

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
