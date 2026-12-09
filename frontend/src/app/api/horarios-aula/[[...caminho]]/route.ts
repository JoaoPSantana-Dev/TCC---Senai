import { NextResponse } from "next/server";
import { apiUrl } from "@/lib/paginas";
import { ehAdministrador, obterToken } from "@/lib/sessao";

// repassa para o backend /horarios-aula/... anexando o token que está no cookie httpOnly
// só as combinações abaixo passam
// ler vale para qualquer pessoa logada e criar, editar, apagar e importar exigem administrador
// o backend ainda confere o token na importação
// POST /api/horarios-aula/importar?modo=substituir|turmas|adicionar&validar=true recebe multipart com o campo "arquivo"
type Metodo = "GET" | "POST" | "PATCH" | "DELETE";

const rotasPermitidas: {
  metodo: Metodo;
  caminho: RegExp;
  soAdministrador: boolean;
}[] = [
    { metodo: "GET", caminho: /^$/, soAdministrador: false }, // lista, com filtros
    { metodo: "GET", caminho: /^turmas$/, soAdministrador: false },
    { metodo: "GET", caminho: /^intervalos$/, soAdministrador: false },
    { metodo: "GET", caminho: /^\d+$/, soAdministrador: false },
    { metodo: "POST", caminho: /^$/, soAdministrador: true }, // criar uma aula
    { metodo: "POST", caminho: /^importar$/, soAdministrador: true },
    { metodo: "PATCH", caminho: /^\d+$/, soAdministrador: true },
    { metodo: "DELETE", caminho: /^\d+$/, soAdministrador: true },
  ];

// só esses filtros chegam ao backend
const filtrosPermitidos = ["turma", "dia", "turno", "hora", "modo", "validar"];

function repassarFiltros(url: string) {
  const origem = new URL(url).searchParams;
  const destino = new URLSearchParams();
  for (const chave of filtrosPermitidos) {
    const valor = origem.get(chave);
    if (valor !== null) destino.set(chave, valor);
  }
  const texto = destino.toString();
  return texto ? `?${texto}` : "";
}

type Contexto = { params: Promise<{ caminho?: string[] }> };

async function repassar(
  requisicao: Request,
  contexto: Contexto,
  metodo: Metodo,
) {
  const { caminho = [] } = await contexto.params;
  const subcaminho = caminho.join("/");

  const rota = rotasPermitidas.find(
    (item) => item.metodo === metodo && item.caminho.test(subcaminho),
  );
  if (!rota) {
    return NextResponse.json(
      { message: "Rota não encontrada" },
      { status: 404 },
    );
  }

  const token = await obterToken();
  if (rota.soAdministrador) {
    if (!token) {
      return NextResponse.json(
        { message: "Faça login para continuar" },
        { status: 401 },
      );
    }

    if (!(await ehAdministrador())) {
      return NextResponse.json(
        { message: "Apenas administradores podem fazer isso" },
        { status: 403 },
      );
    }
  }

  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`
  let corpo: BodyInit | undefined;

  if (subcaminho === "importar") {
    // não colocar Content-Type aqui, o fetch define sozinho com o "boundary"
    try {
      corpo = await requisicao.formData();
    } catch {
      return NextResponse.json({ message: "Envio inválido" }, { status: 400 });
    }
  } else if (metodo === "POST" || metodo === "PATCH") {
    headers["Content-Type"] = "application/json";
    corpo = JSON.stringify(await requisicao.json().catch(() => ({})));
  }

  try {
    const resposta = await fetch(
      `${apiUrl}/horarios-aula${subcaminho ? `/${subcaminho}` : ""}${repassarFiltros(requisicao.url)}`,
      { method: metodo, headers, body: corpo, cache: "no-store" },
    );

    if (resposta.status === 204) {
      return new NextResponse(null, { status: 204 });
    }
    const dados = await resposta.json().catch(() => ({}));
    return NextResponse.json(dados, { status: resposta.status });
  } catch {
    return NextResponse.json(
      { message: "Falha ao conectar com o servidor" },
      { status: 502 },
    );
  }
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
