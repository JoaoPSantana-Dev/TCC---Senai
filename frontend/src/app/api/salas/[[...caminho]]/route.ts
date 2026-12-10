import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:3001";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ caminho?: string[] }> },
) {
  const { caminho = [] } = await context.params;
  const subcaminho = caminho.join("/");

  if (!/^\d+\/imagem$/.test(subcaminho)) {
    return NextResponse.json(
      { message: "Rota não encontrada" },
      { status: 404 },
    );
  }

  const formData = await request.formData();

  const resposta = await fetch(`${BACKEND_URL}/salas/${subcaminho}`, {
    method: "POST",
    body: formData,
  });

  const dados = await resposta.json().catch(() => ({}));
  return NextResponse.json(dados, { status: resposta.status });
}