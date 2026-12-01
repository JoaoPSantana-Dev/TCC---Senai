import { limiteComponentes } from './paginas.constantes';
import { validarIcone } from './icone.validacao';

// regras para manter os cartões da homepage iguais às páginas cadastradas
// são funções puras, o service só lê e grava o JSON da homepage

export interface ComponenteJson {
  type: string;
  props: Record<string, unknown>;
}

export interface DadosPaginaParaCartao {
  slug: string;
  nomePagina: string;
  tipoPagina: string;
  iconeMenu?: unknown;
  mostrarNoMenu?: boolean | null;
}

export const slugHomepage = 'homepage';

// páginas que o totem usa por trás e que não são destino de navegação (igual ao menuTotem.ts do frontend)
const slugsForaDoMenu: readonly string[] = [slugHomepage, 'descanso'];

// rotas fixas do frontend que só o administrador abre (igual ao proxy.ts do frontend)
const hrefsSoAdministrador: readonly string[] = [
  '/gerenciador-paginas',
  '/usuarios',
];

// ícone das páginas que já existem, as novas usam "info" (igual ao iconePorSlug do frontend)
const iconePorSlug: Record<string, string> = {
  sobre: 'info',
  'sobre-senai-mariano-ferraz': 'predio',
  'horario-aulas': 'relogio',
  biblioteca: 'biblioteca',
  mapa: 'mapa',
  'vagas-empregos': 'emprego',
  'vagas-estagios': 'estagio',
  'vagas-cursos': 'curso',
};

const limiteTituloCartao = 80; // mesmo limite do campo "titulo" do CartaoMenu

export const hrefDaPagina = (slug: string) => `/${slug}`;

const ehCartaoMenu = (componente: ComponenteJson) =>
  componente.type === 'CartaoMenu';

export function lerConteudo(conteudo: unknown): ComponenteJson[] {
  if (!Array.isArray(conteudo)) return [];
  return conteudo.filter(
    (item): item is ComponenteJson =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as ComponenteJson).type === 'string' &&
      typeof (item as ComponenteJson).props === 'object' &&
      (item as ComponenteJson).props !== null,
  );
}

export function paginaApareceNoMenu(pagina: DadosPaginaParaCartao) {
  return (
    !slugsForaDoMenu.includes(pagina.slug) && pagina.mostrarNoMenu !== false
  );
}

export function montarCartao(pagina: DadosPaginaParaCartao): ComponenteJson {
  const props: Record<string, unknown> = {
    titulo: pagina.nomePagina.slice(0, limiteTituloCartao),
    href: hrefDaPagina(pagina.slug),
    icone: iconePorSlug[pagina.slug] ?? 'info',
    somenteAdministrador: pagina.tipoPagina === 'Administrador',
  };

  if (pagina.iconeMenu && !validarIcone(pagina.iconeMenu)) {
    props.iconeEscolhido = pagina.iconeMenu;
  }

  return { type: 'CartaoMenu', props };
}

// página nova: ganha o cartão no fim da lista, se couber e se ainda não tiver um
export function adicionarCartao(
  conteudo: ComponenteJson[],
  pagina: DadosPaginaParaCartao,
): ComponenteJson[] {
  if (!paginaApareceNoMenu(pagina)) return conteudo;

  const href = hrefDaPagina(pagina.slug);
  const jaTem = conteudo.some(
    (componente) => ehCartaoMenu(componente) && componente.props.href === href,
  );
  if (jaTem || conteudo.length >= limiteComponentes) return conteudo;

  return [...conteudo, montarCartao(pagina)];
}

// página renomeada ou com o tipo trocado, o cartão acompanha
export function atualizarCartoes(
  conteudo: ComponenteJson[],
  pagina: DadosPaginaParaCartao,
): ComponenteJson[] {
  const href = hrefDaPagina(pagina.slug);

  return conteudo.map((componente) =>
    ehCartaoMenu(componente) && componente.props.href === href
      ? {
          ...componente,
          props: {
            ...componente.props,
            titulo: pagina.nomePagina.slice(0, limiteTituloCartao),
            somenteAdministrador: pagina.tipoPagina === 'Administrador',
          },
        }
      : componente,
  );
}

// página apagada, o cartão sai da lista
export function removerCartoes(
  conteudo: ComponenteJson[],
  slug: string,
): ComponenteJson[] {
  const href = hrefDaPagina(slug);
  return conteudo.filter(
    (componente) =>
      !(ehCartaoMenu(componente) && componente.props.href === href),
  );
}

// salvando a própria homepage, o título e a visibilidade de cada cartão voltam a ser os da página
// assim, o que for digitado no campo "título" do cartão nunca fica diferente do nome da página
export function normalizarCartoes(
  conteudo: ComponenteJson[],
  paginas: Pick<DadosPaginaParaCartao, 'slug' | 'nomePagina' | 'tipoPagina'>[],
): ComponenteJson[] {
  const porHref = new Map(
    paginas.map((pagina) => [hrefDaPagina(pagina.slug), pagina]),
  );

  return conteudo.map((componente) => {
    if (!ehCartaoMenu(componente)) return componente;

    const href = String(componente.props.href);
    const pagina = porHref.get(href);

    if (pagina) {
      return {
        ...componente,
        props: {
          ...componente.props,
          titulo: pagina.nomePagina.slice(0, limiteTituloCartao),
          somenteAdministrador: pagina.tipoPagina === 'Administrador',
        },
      };
    }

    if (hrefsSoAdministrador.includes(href)) {
      return {
        ...componente,
        props: { ...componente.props, somenteAdministrador: true },
      };
    }

    return componente;
  });
}
