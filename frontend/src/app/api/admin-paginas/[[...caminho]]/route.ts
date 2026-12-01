import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { chamarBackend } from "@/lib/backend";

// usada pelo gerenciador de páginas (navegador) para listar, criar, editar e apagar páginas
// repassa ao backend /paginas/... com o token do cookie httpOnly, que o javascript do navegador não lê
// o backend é quem confere se a pessoa é administrador, aqui só passam as combinações abaixo
// fica fora de /api/paginas porque lá já existe /api/paginas/vagas, que atrapalharia uma página com o slug "vagas"
type Metodo = "GET" | "POST" | "PATCH" | "DELETE";

const rotasPermitidas: { metodo: Metodo; caminho: RegExp }[] = [
  { metodo: "GET", caminho: /^$/ }, // lista de páginas
  { metodo: "POST", caminho: /^$/ }, // criar página
  { metodo: "PATCH", caminho: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ }, // editar pelo slug
  { metodo: "DELETE", caminho: /^\d+$/ }, // apagar pelo id
];

type Contexto = { params: Promise<{ caminho?: string[] }> };

async function repassar(
  requisicao: Request,
  contexto: Contexto,
  metodo: Metodo,
) {
  const { caminho = [] } = await contexto.params;
  const subcaminho = caminho.join("/");

  const permitida = rotasPermitidas.some(
    (rota) => rota.metodo === metodo && rota.caminho.test(subcaminho),
  );
  if (!permitida) {
    return NextResponse.json(
      { message: "Rota não encontrada" },
      { status: 404 },
    );
  }

  const token = (await cookies()).get("session")?.value;
  if (!token) {
    return NextResponse.json(
      { message: "Faça login para continuar" },
      { status: 401 },
    );
  }

  const corpo =
    metodo === "POST" || metodo === "PATCH"
      ? await requisicao.json().catch(() => ({}))
      : undefined;

  const { status, dados } = await chamarBackend(
    `/paginas${subcaminho ? `/${subcaminho}` : ""}`,
    { metodo, corpo, token },
  );

  return NextResponse.json(dados, { status });
}

export function GET(requisicao: Request, contexto: Contexto) {
  return repassar(requisicao, contexto, "GET");
}

export function POST(requisicao: Request, contexto: Contexto) {
  return repassar(requisicao, contexto, "POST");
}

export function PATCH(requisicao: Request, contexto: Contexto) {
  return repassar(requisicao, contexto, "PATCH");
}

export function DELETE(requisicao: Request, contexto: Contexto) {
  return repassar(requisicao, contexto, "DELETE");
}
