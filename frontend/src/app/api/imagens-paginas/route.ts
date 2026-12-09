import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { apiUrl } from "@/lib/paginas";

// usada pelo editor de páginas para enviar a imagem de um bloco (LinhaSobre, BlocoImagem...)
// repassa ao backend POST /paginas/imagens com o token do cookie httpOnly,
// o backend é quem confere se a pessoa é administrador e devolve { url }
// o corpo é multipart/form-data com o arquivo no campo "imagem"
// não colocar Content-Type aqui, o fetch define sozinho com o "boundary"

export async function POST(requisicao: Request) {
  const token = (await cookies()).get("session")?.value;
  if (!token) {
    return NextResponse.json(
      { message: "Faça login para continuar" },
      { status: 401 },
    );
  }

  let corpo: FormData;
  try {
    corpo = await requisicao.formData();
  } catch {
    return NextResponse.json({ message: "Envio inválido" }, { status: 400 });
  }

  try {
    const resposta = await fetch(`${apiUrl}/paginas/imagens`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: corpo,
      cache: "no-store",
    });
    const dados = await resposta.json().catch(() => ({}));
    return NextResponse.json(dados, { status: resposta.status });
  } catch {
    return NextResponse.json(
      { message: "Falha ao conectar com o servidor" },
      { status: 502 },
    );
  }
}
