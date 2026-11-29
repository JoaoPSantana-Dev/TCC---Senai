import type { ItemMenu } from "./menuTotem";
import {
  regexSlug,
  slugsReservados,
  type ComponentePagina,
  type PaginaResumo,
} from "./paginas";
import { ehIconeEscolhido } from "./iconeSvg";

// cartões da homepage
// no editor, as páginas que ainda não têm cartão viram cartões de verdade na lista
// arrastáveis, editáveis e que podem ser apagados, em vez de ficarem num bloco fora

const limiteTitulo = 80; // mesmo limite do campo "título" do CartaoMenu
const limiteComponentes = 50;

// rotas fixas do frontend que só o administrador abre igual ao proxy.ts
const hrefsSoAdministrador = ["/gerenciador-paginas", "/usuarios"];

export function itemParaCartao(item: ItemMenu): ComponentePagina {
  const props: Record<string, unknown> = {
    titulo: item.titulo.slice(0, limiteTitulo),
    href: item.href,
    icone: item.icone,
    somenteAdministrador: item.somenteAdministrador === true,
  };
  if (ehIconeEscolhido(item.iconeEscolhido))
    props.iconeEscolhido = item.iconeEscolhido;

  return { type: "CartaoMenu", props };
}

// cartões que faltam, itens do menu cujo link ainda não aparece em nenhum CartaoMenu da página
// respeita o limite de componentes da página
export function cartoesFaltantes(
  conteudo: ComponentePagina[],
  itens: ItemMenu[],
  limite = limiteComponentes,
): ComponentePagina[] {
  const jaTem = new Set(
    conteudo
      .filter((c) => c.type === "CartaoMenu")
      .map((c) => String(c.props.href)),
  );

  const faltantes: ComponentePagina[] = [];
  for (const item of itens) {
    if (jaTem.has(item.href)) continue;
    jaTem.add(item.href);
    faltantes.push(itemParaCartao(item));
  }

  return faltantes.slice(0, Math.max(0, limite - conteudo.length));
}

// cartões marcados como "só para administradores" não aparecem para os outros
export function filtrarVisiveis(
  conteudo: ComponentePagina[],
  administrador = false,
) {
  return conteudo.filter(
    (componente) =>
      administrador || componente.props.somenteAdministrador !== true,
  );
}

// cartões iguais às páginas cadastradas (usado na página pública, com a lista completa de páginas)
// - o título é sempre o nome atual da página
// - cartão de página do tipo "Administrador" fica marcado como só para administradores, mesmo que
//   o cartão tenha sido salvo sem essa marca, quem decide é a página e não o cartão
// - cartão de uma página que não existe mais some
// se a API estiver fora do ar então paginas = null, deixa o conteúdo salvo do jeito que está
export function sincronizarCartoes(
  conteudo: ComponentePagina[],
  paginas: PaginaResumo[] | null,
): ComponentePagina[] {
  if (!paginas) return conteudo;

  const porHref = new Map(paginas.map((pagina) => [`/${pagina.slug}`, pagina]));

  return conteudo.flatMap((componente) => {
    if (componente.type !== "CartaoMenu") return [componente];

    const href = String(componente.props.href);
    const pagina = porHref.get(href);

    if (pagina) {
      return [
        {
          ...componente,
          props: {
            ...componente.props,
            titulo: pagina.nomePagina.slice(0, limiteTitulo),
            somenteAdministrador: pagina.tipoPagina === "Administrador",
          },
        },
      ];
    }

    if (hrefsSoAdministrador.includes(href)) {
      return [
        {
          ...componente,
          props: { ...componente.props, somenteAdministrador: true },
        },
      ];
    }

    // "/slug" de uma página que foi apagada, rotas fixas do sistema não contam
    const slug = href.slice(1);
    const ehSlugDePagina =
      href.startsWith("/") &&
      regexSlug.test(slug) &&
      !slugsReservados.includes(slug);
    if (ehSlugDePagina) return [];

    return [componente];
  });
}

// o mesmo ajuste no editor, que só tem os itens do menu
// devolve se algum cartão mudou, para avisar que há alterações para salvar
export function sincronizarCartoesComMenu(
  conteudo: ComponentePagina[],
  itens: ItemMenu[],
): { conteudo: ComponentePagina[]; mudou: boolean } {
  const porHref = new Map(itens.map((item) => [item.href, item]));
  let mudou = false;

  const novoConteudo = conteudo.map((componente) => {
    if (componente.type !== "CartaoMenu") return componente;

    const item = porHref.get(String(componente.props.href));
    if (!item) return componente;

    const titulo = item.titulo.slice(0, limiteTitulo);
    const somenteAdministrador = item.somenteAdministrador === true;

    if (
      componente.props.titulo === titulo &&
      (componente.props.somenteAdministrador === true) === somenteAdministrador
    ) {
      return componente;
    }

    mudou = true;
    return {
      ...componente,
      props: { ...componente.props, titulo, somenteAdministrador },
    };
  });

  return { conteudo: novoConteudo, mudou };
}
