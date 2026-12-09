import {
  apiUrl,
  cabecalhoAutorizacao,
  type ComponentePagina,
  type IconeMenu,
  type PaginaResumo,
} from "./paginas";

export interface ItemMenu {
  titulo: string;
  href: string;
  icone: string; // chave de iconesMenu em CartaoMenu.tsx
  iconeEscolhido?: IconeMenu | null; // chave de ícones do banco
  ordem?: number;
  somenteAdministrador?: boolean;
}

// páginas que o hub usa por trás e que não são destino de navegação
const slugsForaDoMenu = ["homepage", "descanso"];

// todas as páginas estão no banco
export const rotasFixasHub: ItemMenu[] = [
  { titulo: "Sobre o SENAI", href: "/sobre", icone: "info" },
  {
    titulo: "Sobre o SENAI Mariano Ferraz",
    href: "/sobre-senai-mariano-ferraz",
    icone: "predio",
  },
  { titulo: "Horário das aulas", href: "/horario-aulas", icone: "relogio" },
  { titulo: "Mapa da escola", href: "/mapa", icone: "mapa" },
];

export const rotasPrivadas: ItemMenu[] = [
  {
    titulo: "Gerenciador de páginas",
    href: "/gerenciador-paginas",
    icone: "info",
    somenteAdministrador: true,
  },
  {
    titulo: "Usuários",
    href: "/usuarios",
    icone: "info",
    somenteAdministrador: true,
  },
];

function itensReserva(administrador: boolean) {
  return administrador ? [...rotasFixasHub, ...rotasPrivadas] : rotasFixasHub;
}

// ícone das páginas que já existem, as novas usam "info"
// para escolher o ícone no editor, o banco precisa guardar esse campo
const iconePorSlug: Record<string, string> = {
  sobre: "info",
  "sobre-senai-mariano-ferraz": "predio",
  "horario-aulas": "relogio",
  biblioteca: "biblioteca",
  mapa: "mapa",
  "vagas-empregos": "emprego",
  "vagas-estagios": "estagio",
  "vagas-cursos": "curso",
};

export function montarItensMenu(
  paginas: PaginaResumo[],
  administrador = false,
): ItemMenu[] {
  const dasPaginas: ItemMenu[] = paginas
    .filter(
      (pagina) =>
        !slugsForaDoMenu.includes(pagina.slug) &&
        pagina.mostrarNoMenu !== false,
    )
    .filter(
      (pagina) =>
        pagina.tipoPagina === "Geral" ||
        (administrador && pagina.tipoPagina === "Administrador"),
    )
    .map((pagina) => ({
      titulo: pagina.nomePagina,
      href: `/${pagina.slug}`,
      icone: iconePorSlug[pagina.slug] ?? "info",
      iconeEscolhido: pagina.iconeMenu,
      ordem: pagina.ordemMenu ?? 0,
      somenteAdministrador: pagina.tipoPagina === "Administrador",
    }));

  const fixas = [...rotasFixasHub, ...(administrador ? rotasPrivadas : [])];

  return [...fixas, ...dasPaginas].sort(
    (a, b) =>
      (a.ordem ?? 0) - (b.ordem ?? 0) ||
      a.titulo.localeCompare(b.titulo, "pt-BR"),
  );
}

// lista completa de páginas do banco, sem filtrar por quem está vendo
// devolve null se a API estiver fora do ar
// sem o token de um administrador, o backend só devolve as páginas do tipo "Geral"
export async function buscarPaginasResumo(
  token?: string,
): Promise<PaginaResumo[] | null> {
  try {
    const resposta = await fetch(`${apiUrl}/paginas`, {
      cache: "no-store",
      headers: cabecalhoAutorizacao(token),
    });
    if (!resposta.ok) return null;

    const dados = await resposta.json();
    return Array.isArray(dados) ? dados : null;
  } catch {
    return null;
  }
}

// itens do menu a partir das páginas já buscadas
// se a API estiver fora do ar então paginas = null, sobram só as rotas fixas
// as páginas do banco também não abririam sem a API
export function itensDoMenu(
  paginas: PaginaResumo[] | null,
  administrador = false,
): ItemMenu[] {
  return paginas
    ? montarItensMenu(paginas, administrador)
    : itensReserva(administrador);
}

// funciona no servidor e no navegador
export async function buscarItensMenu(
  administrador = false,
  token?: string,
): Promise<ItemMenu[]> {
  return itensDoMenu(await buscarPaginasResumo(token), administrador);
}

export async function buscarItensMenuNoNavegador(): Promise<ItemMenu[]> {
  try {
    const resposta = await fetch("/api/menu", { cache: "no-store" });
    if (!resposta.ok) return rotasFixasHub;
    return await resposta.json();
  } catch {
    return rotasFixasHub;
  }
}

// itens que a homepage ainda não tem como CartaoMenu no conteúdo salvo
export function itensForaDoConteudo(
  conteudo: ComponentePagina[],
  itens: ItemMenu[],
): ItemMenu[] {
  const jaNaHomepage = new Set(
    conteudo
      .filter((componente) => componente.type === "CartaoMenu")
      .map((componente) => componente.props.href),
  );

  return itens.filter((item) => !jaNaHomepage.has(item.href));
}
