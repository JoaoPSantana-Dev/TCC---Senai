import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  BadRequestException,
  UseGuards,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PaginasService } from './paginas.service';
import { UpdatePaginaDto } from '../dto/update-pagina.dto';
import { CreatePaginaDto } from '../dto/create-pagina.dto';
import {
  AdministradorGuard,
  JwtAuthGuard,
  JwtAuthOpcionalGuard,
} from '../../modulos/login/jwt-auth.guard';
import type { RequisicaoAutenticada } from '../../modulos/login/jwt-auth.guard';
import {
  enviarImagemBlob,
  opcoesUploadImagem,
} from '../noticias/upload-imagem.util';

// quem pode o quê:
// - ler: qualquer pessoa lê as páginas do tipo "Totem", só o administrador logado lê as de tipo "Administrador"
// - criar, editar e apagar: só administrador
@Controller('paginas')
export class PaginasController {
  constructor(private readonly paginasService: PaginasService) {}

  @Post()
  @UseGuards(JwtAuthGuard, AdministradorGuard)
  create(@Body() createPaginaDto: CreatePaginaDto) {
    return this.paginasService.criarPagina(createPaginaDto);
  }

  // envia a imagem de um bloco, LinhaSobre, BlocoImagem... e devolve a URL pública
  // o arquivo vai no campo multipart "imagem", a URL é o que fica salvo em "nomeImagem"
  @Post('imagens')
  @UseGuards(JwtAuthGuard, AdministradorGuard)
  @UseInterceptors(FileInterceptor('imagem', opcoesUploadImagem))
  async enviarImagem(@UploadedFile() arquivo?: Express.Multer.File) {
    if (!arquivo) throw new BadRequestException('Envie a imagem');
    return { url: await enviarImagemBlob(arquivo, 'paginas') };
  }

  @Get()
  @UseGuards(JwtAuthOpcionalGuard)
  listarTodasPaginas(@Req() req: Partial<RequisicaoAutenticada>) {
    return this.paginasService.listarTodasPaginas(
      req.usuario?.funcao === 'Administrador',
    );
  }

  @Get(':slug')
  @UseGuards(JwtAuthOpcionalGuard)
  listarUmaPaginaPorSlug(
    @Param('slug') slug: string,
    @Req() req: Partial<RequisicaoAutenticada>,
  ) {
    return this.paginasService.listarUmaPaginaPorSlug(
      slug,
      req.usuario?.funcao === 'Administrador',
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, AdministradorGuard)
  apagarPagina(
    @Param(
      'id',
      new ParseIntPipe({
        exceptionFactory: () =>
          new BadRequestException('Id da página inválido'),
      }),
    )
    id: number,
  ) {
    return this.paginasService.apagarPagina(id);
  }

  @Patch(':slug')
  @UseGuards(JwtAuthGuard, AdministradorGuard)
  updatePagina(
    @Param('slug') slug: string,
    @Body() updatePaginaDto: UpdatePaginaDto,
  ) {
    return this.paginasService.updatePaginaPorSlug(slug, updatePaginaDto);
  }
}
