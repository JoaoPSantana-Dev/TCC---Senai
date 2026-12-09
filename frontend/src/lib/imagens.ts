// imagens usadas nos blocos das páginas, LinhaSobre, BlocoImagem...
// o valor salvo em "nomeImagem" pode ser
// - a URL de uma imagem enviada pelo editor vercel blob, pasta paginas/
// - o nome de um arquivo da pasta public, como "senai-mariano-ferraz.png" nas páginas antigas
// as regras abaixo têm uma cópia no backend em
// backend/db/src/tables/paginas/paginas.constantes.ts

const regexArquivoPublic = /^[A-Za-z0-9._-]+\.(png|jpe?g|webp|svg|gif)$/i;
const regexUrlEnviada =
  /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/paginas\/[A-Za-z0-9._-]+\.(png|jpe?g|webp|gif)$/i;

export function ehImagemPaginaValida(valor: string) {
  return regexArquivoPublic.test(valor) || regexUrlEnviada.test(valor);
}

// devolve o src para <Image>, ou null quando ainda não tem imagem
export function urlImagemPagina(nomeImagem?: string | null) {
  const valor = nomeImagem?.trim();
  if (!valor) return null;
  return /^https:\/\//.test(valor) ? valor : `/${valor}`;
}
