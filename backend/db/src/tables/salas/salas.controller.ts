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
import { diskStorage } from 'multer';
import { mkdirSync } from 'fs';
import { extname, join } from 'path';
import { SalasService } from './salas.service';
import { CreateSalaDto } from '../dto/create-sala.dto';
import { UpdateSalaDto } from '../dto/update-sala.dto';

const pastaSalas = join(process.cwd(), 'uploads', 'salas');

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
  @UseInterceptors(
    FileInterceptor('imagem', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          mkdirSync(pastaSalas, { recursive: true });
          cb(null, pastaSalas);
        },
        filename: (req, file, cb) => {
          const ext = extname(file.originalname).toLowerCase() || '.jpg';
          cb(null, `sala-${req.params.id}-${Date.now()}${ext}`);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
          return cb(
            new BadRequestException('Apenas arquivos de imagem são permitidos.'),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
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

    const caminhoImagem = `/uploads/salas/${file.filename}`;
    return this.salasService.atualizarImagemSala(+id, caminhoImagem, {
      nomeSala: body.nomeSala ?? '',
      bloco: body.bloco ?? '',
      andar: body.andar ?? '',
      titulo: body.titulo,
    });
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