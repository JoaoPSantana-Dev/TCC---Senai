// editor de vagas de emprego, estágio e cursos
// aqui são os campos de cada tipo, as regras de validações,
// as regras que são as mesmas dos dtos do backend e o token do administrador na rota /api/paginas/vagas

import {
  capitalizarPrimeira,
  emailValido,
  horasDeTextoExistente,
  limparLista,
  moedaDeTextoExistente,
  soDigitos,
  telefoneDeTextoExistente,
} from "./mascarasVagas";

export type TipoVaga = "emprego" | "estagio" | "curso";
export type RegistroVaga = Record<string, unknown>;

export interface CampoVaga {
  nome: string;
  rotulo: string;
  tipo: "texto" | "textarea";
  obrigatorio: boolean;
  maximo: number;
  placeholder?: string;
  // máscara ou comportamento especial, sem formato é um campo de texto comum
  formato?: "contato" | "horas" | "salario" | "lista" | "selecao";
  opcoes?: string[]; // formato "selecao"
  permiteOutro?: boolean; // formato "selecao": mostra "Outro" com campo de texto
}

export interface ConfigVaga {
  tipo: TipoVaga;
  caminhoBackend: string; // rota pública do backend, a mesma que o painel do totem lê
  idCampo: string;
  campoTitulo: string;
  campoSubtitulo: string;
  campos: CampoVaga[];
  nomeSingular: string; // "vaga", "curso"
  textoNovo: string;
  textoVazio: string;
}

const curto = 191;
const longo = 5000;

const areasDeCurso = [
  "Administração e Gestão",
  "Alimentos e Bebidas",
  "Automotiva",
  "Construção Civil e Design de Mobiliário",
  "Design de Moda, Têxtil, Vestuário, Calçados e Joalheria",
  "Design Gráfico, Papel, Celulose, Gráfica e Editorial",
  "Fabricação Mecânica e Mecânica Industrial",
  "Logística e Transporte",
  "Mecatrônica, Sistemas de Automação, Energia e Eletrônica",
  "Meio Ambiente, Saúde e Segurança do Trabalho",
  "Metalurgia e Soldagem",
  "Química, Cerâmica e Plásticos",
  "Refrigeração e Climatização",
  "Tecnologia da Informação e Informática",
];

const areasDeVaga = [
  "Educação e Docência",
  "Tecnologia e Inovação",
  "Manutenção e Infraestrutura",
  "Administrativo e Apoio",
];

const turnos = ["Matutino", "Vespertino", "Noturno", "Integral"];

type ExtraCampo = Pick<
  CampoVaga,
  "placeholder" | "formato" | "opcoes" | "permiteOutro"
>;

function campoVaga(
  nome: string,
  rotulo: string,
  obrigatorio: boolean,
  tipo: CampoVaga["tipo"] = "texto",
  extra: Partial<ExtraCampo> = {},
): CampoVaga {
  return {
    nome,
    rotulo,
    tipo,
    obrigatorio,
    maximo: tipo === "textarea" ? longo : curto,
    ...extra,
  };
}

function camposDeVaga(campoArea: string): CampoVaga[] {
  return [
    campoVaga("cargo", "Cargo", true, "texto", {
      placeholder: "Ex.: Auxiliar de Manutenção",
    }),
    campoVaga("nomeEmpresa", "Empresa", true, "texto", {
      placeholder: "Nome da empresa",
    }),
    campoVaga(campoArea, "Área da vaga", true, "texto", {
      formato: "selecao",
      opcoes: areasDeVaga,
      permiteOutro: true,
    }),
    campoVaga("salario", "Salário", true, "texto", { formato: "salario" }),
    campoVaga("localizacao", "Localização", true, "texto", {
      placeholder: "Ex.: Cidade - UF",
    }),
    campoVaga("contato", "Contato", true, "texto", { formato: "contato" }),
    campoVaga("requisitos", "Requisitos", true, "textarea", {
      formato: "lista",
      placeholder: "Digite um requisito e aperte Enter para o próximo",
    }),
    campoVaga("beneficios", "Benefícios", true, "textarea", {
      formato: "lista",
      placeholder: "Digite um benefício e aperte Enter para o próximo",
    }),
    campoVaga("descricao", "Descrição", true, "textarea", {
      placeholder: "Descreva a vaga",
    }),
  ];
}

export const tiposDeVaga: Record<TipoVaga, ConfigVaga> = {
  emprego: {
    tipo: "emprego",
    caminhoBackend: "/vagas-emprego",
    idCampo: "idEmprego",
    campoTitulo: "cargo",
    campoSubtitulo: "nomeEmpresa",
    campos: camposDeVaga("areaEmprego"),
    nomeSingular: "vaga",
    textoNovo: "Adicionar vaga",
    textoVazio: "Nenhuma vaga de emprego cadastrada.",
  },
  estagio: {
    tipo: "estagio",
    caminhoBackend: "/vagas-estagio",
    idCampo: "idEstagio",
    campoTitulo: "cargo",
    campoSubtitulo: "nomeEmpresa",
    campos: camposDeVaga("areaEstagio"),
    nomeSingular: "vaga",
    textoNovo: "Adicionar vaga",
    textoVazio: "Nenhuma vaga de estágio cadastrada.",
  },
  curso: {
    tipo: "curso",
    caminhoBackend: "/vagas-curso",
    idCampo: "idCurso",
    campoTitulo: "nomeCurso",
    campoSubtitulo: "areaCurso",
    campos: [
      campoVaga("nomeCurso", "Nome do curso", true, "texto", {
        placeholder: "Ex.: Técnico em Mecatrônica",
      }),
      campoVaga("areaCurso", "Área", false, "texto", {
        formato: "selecao",
        opcoes: areasDeCurso,
        permiteOutro: true,
      }),
      campoVaga("cargaHoraria", "Carga horária", false, "texto", {
        formato: "horas",
        placeholder: "Ex.: 160h",
      }),
      campoVaga("turno", "Turno", false, "texto", {
        formato: "selecao",
        opcoes: turnos,
        permiteOutro: false,
      }),
      campoVaga("descricao", "Descrição", false, "textarea", {
        placeholder: "Descreva o curso",
      }),
      campoVaga("requisitos", "Requisitos", false, "textarea", {
        formato: "lista",
        placeholder: "Digite um requisito e aperte Enter para o próximo",
      }),
    ],
    nomeSingular: "curso",
    textoNovo: "Adicionar curso",
    textoVazio: "Nenhum curso cadastrado.",
  },
};

export function ehTipoVaga(valor: unknown): valor is TipoVaga {
  return valor === "emprego" || valor === "estagio" || valor === "curso";
}

function texto(valor: unknown): string {
  return valor === null || valor === undefined ? "" : String(valor).trim();
}

// ---------- itens da lista ----------

export const idDoRegistro = (config: ConfigVaga, registro: RegistroVaga) =>
  Number(registro[config.idCampo]);

export const tituloDoItem = (config: ConfigVaga, registro: RegistroVaga) =>
  texto(registro[config.campoTitulo]) || "(sem título)";

export const subtituloDoItem = (config: ConfigVaga, registro: RegistroVaga) =>
  texto(registro[config.campoSubtitulo]);

// troca o item pelo salvo ou se for novo coloca no fim
export function atualizarLista(
  config: ConfigVaga,
  lista: RegistroVaga[],
  salvo: RegistroVaga,
) {
  const id = idDoRegistro(config, salvo);
  return lista.some((item) => idDoRegistro(config, item) === id)
    ? lista.map((item) => (idDoRegistro(config, item) === id ? salvo : item))
    : [...lista, salvo];
}

export function removerDaLista(
  config: ConfigVaga,
  lista: RegistroVaga[],
  id: number,
) {
  return lista.filter((item) => idDoRegistro(config, item) !== id);
}

// registros antigos entram já no formato da máscara do campo
function valorNoFormato(campo: CampoVaga, valor: string) {
  switch (campo.formato) {
    case "lista":
      return limparLista(valor);
    case "salario":
      return /^a\s*combinar$/i.test(valor.trim())
        ? "A combinar"
        : moedaDeTextoExistente(valor);
    case "horas":
      return horasDeTextoExistente(valor);
    case "contato":
      return valor.includes("@") ? valor : telefoneDeTextoExistente(valor);
    default:
      return valor;
  }
}

// valores do formulário tudo texto, campo vazio do banco vira ""
export function valoresIniciais(config: ConfigVaga, registro?: RegistroVaga) {
  return Object.fromEntries(
    config.campos.map((c) => [
      c.nome,
      valorNoFormato(c, texto(registro?.[c.nome])),
    ]),
  );
}

export function validarVaga(
  config: ConfigVaga,
  valores: Record<string, string>,
) {
  const erros: Record<string, string> = {};

  for (const campo of config.campos) {
    const bruto = valores[campo.nome] ?? "";
    const valor = campo.formato === "lista" ? limparLista(bruto) : bruto.trim();

    if (!valor) {
      if (campo.obrigatorio) erros[campo.nome] = "Campo obrigatório";
    } else if (campo.formato === "contato" && valor.includes("@")) {
      if (!emailValido(valor)) erros[campo.nome] = "E-mail inválido";
    } else if (
      campo.formato === "contato" &&
      ![10, 11].includes(soDigitos(valor).length)
    ) {
      erros[campo.nome] = "Telefone incompleto";
    } else if (valor.length > campo.maximo) {
      erros[campo.nome] =
        `Máximo de ${campo.maximo} caracteres (agora: ${valor.length})`;
    }
  }
  return erros;
}

function valorParaEnviar(campo: CampoVaga, valor: string) {
  if (campo.formato === "lista") return limparLista(valor);

  const limpo = valor.trim();
  // contato de e-mail ou telefone, salário e carga horária não levam maiúscula
  if (campo.formato && campo.formato !== "selecao") return limpo;
  // nos demais campos a primeira letra sempre maiúscula
  return capitalizarPrimeira(limpo);
}

// o que vai para o backend, textos sem espaços nas pontas, campo opcional apagado vai como ""
export function corpoParaEnviar(
  config: ConfigVaga,
  valores: Record<string, string>,
) {
  return Object.fromEntries(
    config.campos.map((c) => [
      c.nome,
      valorParaEnviar(c, valores[c.nome] ?? ""),
    ]),
  );
}

// ---------- rota /api/vagas ----------

// devolve o caminho no backend, ou null se a combinação de método e caminho não é permitida
export function resolverRotaVagas(
  metodo: string,
  subcaminho: string,
): string | null {
  const [tipo, id, ...resto] = subcaminho.split("/");
  if (resto.length > 0 || !ehTipoVaga(tipo)) return null;

  const base = tiposDeVaga[tipo].caminhoBackend;
  if (id === undefined)
    return metodo === "GET" || metodo === "POST" ? base : null;
  if (!/^\d+$/.test(id)) return null;
  return metodo === "PATCH" || metodo === "DELETE" ? `${base}/${id}` : null;
}

export async function chamarVagas(
  caminho: string,
  metodo: "GET" | "POST" | "PATCH" | "DELETE" = "GET",
  corpo?: unknown,
) {
  const resposta = await fetch(`/api/paginas/vagas/${caminho}`, {
    method: metodo,
    headers: { "Content-Type": "application/json" },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
    cache: "no-store",
  });
  const dados: unknown = await resposta.json().catch(() => ({}));
  return { ok: resposta.ok, dados };
}

// atualizar a pré-visualização do editor
export const eventoVagasAtualizadas = "vagas-atualizadas";

export function avisarVagasAtualizadas(caminhoBackend: string) {
  window.dispatchEvent(
    new CustomEvent(eventoVagasAtualizadas, {
      detail: { caminho: caminhoBackend },
    }),
  );
}
