import {
  conteudoPadraoHomepage,
  tituloPadraoHomepage,
} from "@/app/(public)/homepage/HomepageMenu.data";
import { buscarPaginaPorSlug } from "@/lib/paginas";
import { PaginaRenderizada } from "@/components/shared/PaginaRenderizada";
import { buscarPaginasResumo, itensDoMenu } from "@/lib/menuTotem";
import { sincronizarCartoes } from "@/lib/cartoesHomepage";
import { ehAdministrador, obterToken } from "@/lib/sessao";

export default async function Homepage() {
  // o menu vem do gerenciador de páginas, se não der, usa o conteúdo de reserva
  const [administrador, token] = await Promise.all([
    ehAdministrador(),
    obterToken(),
  ]);
  const [pagina, paginas] = await Promise.all([
    buscarPaginaPorSlug("homepage", token),
    buscarPaginasResumo(token),
  ]);

  // os cartões salvos acompanham as páginas, nome atual, só-administrador e páginas apagadas
  const conteudo = sincronizarCartoes(
    pagina?.conteudo ?? conteudoPadraoHomepage,
    paginas,
  );

  return (
    <PaginaRenderizada
      slug="homepage"
      nomePagina={pagina?.nomePagina ?? tituloPadraoHomepage}
      conteudo={conteudo}
      cartoesAutomaticos={itensDoMenu(paginas, administrador)}
      administrador={administrador}
    />
  );
}
