import { notFound } from "next/navigation";
import { EditorPuck } from "../../components/EditorPuck";
import { buscarPaginaPorSlug } from "@/lib/paginas";
import { obterToken } from "@/lib/sessao";

interface EditarPaginaProps {
  params: Promise<{ slug: string }>;
}

export default async function EditarPagina({ params }: EditarPaginaProps) {
  const { slug } = await params;
  const paginaData = await buscarPaginaPorSlug(slug, await obterToken());

  if (!paginaData) {
    notFound();
  }

  return <EditorPuck slug={slug} dadosIniciais={paginaData} />;
}
