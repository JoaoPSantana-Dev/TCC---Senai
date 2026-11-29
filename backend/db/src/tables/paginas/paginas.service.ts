import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePaginaDto } from '../dto/create-pagina.dto';
import { UpdatePaginaDto } from '../dto/update-pagina.dto';
import {
  slugsDoSistema,
  slugsReservados,
  validarIconeMenu,
  validarPropsComponente,
} from './paginas.constantes';
import { Prisma } from '../../../generated/prisma/client';
import {
  adicionarCartao,
  atualizarCartoes,
  lerConteudo,
  normalizarCartoes,
  removerCartoes,
  slugHomepage,
  type ComponenteJson,
} from './paginas.homepage';

// único tipo de página que quem não é administrador pode ler
const tipoPublico = 'Totem';

function temCodigo(erro: unknown, codigo: string) {
  return (
    typeof erro === 'object' &&
    erro !== null &&
    (erro as { code?: string }).code === codigo
  );
}

@Injectable()
export class PaginasService {
  constructor(private prisma: PrismaService) {}

  // valida as props de cada componente
  private validarConteudo(conteudo: CreatePaginaDto['conteudo']) {
    const erros = conteudo.flatMap((componente, posicao) =>
      validarPropsComponente(componente.type, componente.props, posicao),
    );

    if (erros.length > 0) throw new BadRequestException(erros);
  }

  // garante que o JSON salvo no banco é um objeto simples, sem classes do class-transformer
  private paraJson(conteudo: ComponenteJson[]) {
    return JSON.parse(JSON.stringify(conteudo)) as Prisma.InputJsonValue;
  }

  private iconeParaBanco(icone?: Record<string, unknown> | null) {
    if (icone === undefined) return undefined;
    if (icone === null) return Prisma.JsonNull;
    return icone as Prisma.InputJsonObject;
  }

  // ---------- cartões da homepage ----------
  // a homepage guarda um CartaoMenu por página, estes métodos deixam os cartões
  // sempre iguais às páginas (nome, tipo, criação e exclusão) na mesma transação da página

  private async alterarCartoesDaHomepage(
    tx: Prisma.TransactionClient,
    alterar: (conteudo: ComponenteJson[]) => ComponenteJson[],
  ) {
    const homepage = await tx.pagina.findUnique({
      where: { slug: slugHomepage },
      select: { idPaginas: true, conteudo: true },
    });
    if (!homepage) return;

    const antes = lerConteudo(homepage.conteudo);
    const depois = alterar(antes);
    if (JSON.stringify(antes) === JSON.stringify(depois)) return;

    await tx.pagina.update({
      where: { idPaginas: homepage.idPaginas },
      data: { conteudo: this.paraJson(depois) },
    });
  }

  async criarPagina(dto: CreatePaginaDto) {
    const errosIcone = validarIconeMenu(dto.iconeMenu);
    if (errosIcone.length > 0) throw new BadRequestException(errosIcone);

    if (slugsReservados.includes(dto.slug)) {
      throw new BadRequestException(
        `O slug "${dto.slug}" é reservado pelo sistema, escolha outro nome para a página`,
      );
    }

    this.validarConteudo(dto.conteudo);

    const jaExiste = await this.prisma.pagina.findUnique({
      where: { slug: dto.slug },
      select: { idPaginas: true },
    });

    if (jaExiste) {
      throw new ConflictException('Já existe uma página com esse slug');
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const criada = await tx.pagina.create({
          data: {
            slug: dto.slug,
            nomePagina: dto.nomePagina,
            tipoPagina: dto.tipoPagina,
            conteudo: this.paraJson(dto.conteudo),
            iconeMenu: this.iconeParaBanco(dto.iconeMenu),
            ordemMenu: dto.ordemMenu,
            mostrarNoMenu: dto.mostrarNoMenu,
          },
        });

        // a página nova já ganha o cartão na homepage
        await this.alterarCartoesDaHomepage(tx, (conteudo) =>
          adicionarCartao(conteudo, criada),
        );

        return criada;
      });
    } catch (erro) {
      // duas pessoas criando o mesmo slug ao mesmo tempo
      if (temCodigo(erro, 'P2002')) {
        throw new ConflictException('Já existe uma página com esse slug');
      }
      throw erro;
    }
  }

  // a listagem não precisa do conteúdo
  // quem não é administrador só recebe as páginas do tipo "Totem"
  async listarTodasPaginas(administrador = false) {
    const paginas = await this.prisma.pagina.findMany({
      where: administrador ? undefined : { tipoPagina: tipoPublico },
      select: {
        idPaginas: true,
        slug: true,
        nomePagina: true,
        tipoPagina: true,
        iconeMenu: true,
        ordemMenu: true,
        mostrarNoMenu: true,
      },
      orderBy: { nomePagina: 'asc' },
    });

    return paginas.map((pagina) => ({
      ...pagina,
      protegida: slugsDoSistema.includes(pagina.slug),
    }));
  }

  async listarUmaPaginaPorSlug(slug: string, administrador = false) {
    const pagina = await this.prisma.pagina.findUnique({
      where: { slug },
    });

    // página de administrador some para os outros e devolve "não encontrada",
    // igual a uma página que não existe, para não revelar que ela existe
    if (!pagina || (!administrador && pagina.tipoPagina !== tipoPublico)) {
      throw new NotFoundException('Página não encontrada');
    }
    return pagina;
  }

  async apagarPagina(id: number) {
    const pagina = await this.prisma.pagina.findUnique({
      where: { idPaginas: id },
      select: { idPaginas: true, slug: true },
    });

    if (!pagina) throw new NotFoundException('Página não encontrada');

    if (slugsDoSistema.includes(pagina.slug)) {
      throw new ConflictException(
        `A página "${pagina.slug}" é usada pelo totem e não pode ser excluída`,
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const apagada = await tx.pagina.delete({
        where: { idPaginas: pagina.idPaginas },
      });

      // o cartão da página apagada sai da homepage
      await this.alterarCartoesDaHomepage(tx, (conteudo) =>
        removerCartoes(conteudo, apagada.slug),
      );

      return apagada;
    });
  }

  async updatePaginaPorSlug(slug: string, updatePaginaDto: UpdatePaginaDto) {
    const errosIcone = validarIconeMenu(updatePaginaDto.iconeMenu);
    if (errosIcone.length > 0) throw new BadRequestException(errosIcone);

    const pagina = await this.prisma.pagina.findUnique({
      where: { slug },
      select: { idPaginas: true },
    });

    if (!pagina) {
      throw new NotFoundException('Página não encontrada');
    }

    if (updatePaginaDto.conteudo) {
      this.validarConteudo(updatePaginaDto.conteudo);
    }

    return this.prisma.$transaction(async (tx) => {
      let conteudo: ComponenteJson[] | undefined = updatePaginaDto.conteudo;

      // salvando a homepage, cada cartão volta a ter o nome e a visibilidade da página dele
      if (slug === slugHomepage && conteudo) {
        const paginas = await tx.pagina.findMany({
          select: { slug: true, nomePagina: true, tipoPagina: true },
        });
        conteudo = normalizarCartoes(conteudo, paginas);
      }

      const atualizada = await tx.pagina.update({
        where: { idPaginas: pagina.idPaginas },
        data: {
          nomePagina: updatePaginaDto.nomePagina,
          tipoPagina: updatePaginaDto.tipoPagina,
          conteudo: conteudo ? this.paraJson(conteudo) : undefined,
          iconeMenu: this.iconeParaBanco(updatePaginaDto.iconeMenu),
          ordemMenu: updatePaginaDto.ordemMenu,
          mostrarNoMenu: updatePaginaDto.mostrarNoMenu,
        },
      });

      // se renomeou ou trocou o tipo então o cartão da homepage acompanha
      if (
        slug !== slugHomepage &&
        (updatePaginaDto.nomePagina !== undefined ||
          updatePaginaDto.tipoPagina !== undefined)
      ) {
        await this.alterarCartoesDaHomepage(tx, (cartoes) =>
          atualizarCartoes(cartoes, atualizada),
        );
      }

      return atualizada;
    });
  }
}
