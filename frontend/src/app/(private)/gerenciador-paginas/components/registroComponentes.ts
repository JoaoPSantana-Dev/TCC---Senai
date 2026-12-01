import type { ComponentType } from "react";
import { LinhaSobre } from "@/components/shared/LinhaSobre";
import { TelaDescanso } from "@/app/(public)/descanso/components/TelaDescanso";
import {
  CartaoMenu,
  iconesMenu,
} from "@/app/(public)/homepage/components/CartaoMenu";
import { Mapa } from "@/app/(public)/mapa/components/Mapa";
import { Noticias } from "@/components/shared/Noticias";
import { Titulo } from "@/components/shared/TituloTotem";
import { VagasCursos } from "@/components/shared/VagasCursos";
import { VagasEmprego } from "@/components/shared/VagasEmprego";
import { VagasEstagio } from "@/components/shared/VagasEstagio";
import {
  BlocoImagem,
  BlocoLista,
  BlocoSubtitulo,
  BlocoTexto,
  BlocoTitulo,
} from "@/components/shared/BlocosConteudo";
import { BibliotecaStatus } from "@/app/(public)/biblioteca/components/BibliotecaStatus";
import { type ComponentePagina, limiteComponentes } from "@/lib/paginas";
import { validarIconeCampo } from "@/lib/iconeSvg";
import type { TipoVaga } from "@/lib/vagasEditor";

// registro dos componentes que podem ser usados nas páginas
// para colocar um componente novo no gerenciador:
// - adicione ele aqui (rótulo, componente e campos que podem ser editados)
// - adicione o mesmo componente em backend/db/src/tables/paginas/paginas.constantes.ts (schemaComponentes)

export type TipoCampo = "texto" | "textarea" | "booleano" | "select" | "icone";

export interface OpcaoCampo {
  valor: string;
  rotulo: string;
}

export interface CampoComponente {
  nome: string;
  rotulo: string;
  tipo: TipoCampo;
  padrao: string | boolean | null;
  obrigatorio?: boolean;
  maximo?: number;
  opcoes?: OpcaoCampo[];
  ajuda?: string;
  formato?: "caminho";
}

export interface DefinicaoComponente {
  rotulo: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  componente: ComponentType<any>;
  campos: CampoComponente[];
  painelDeVagas?: TipoVaga;
  painelDeNoticias?: boolean;
}

// imagens que existem na pasta /public e podem ser usadas nas páginas
const imagens: OpcaoCampo[] = [
  { valor: "senai-logo.png", rotulo: "senai-logo.png" },
  { valor: "senai-mariano-ferraz.png", rotulo: "senai-mariano-ferraz.png" },
  { valor: "tubarao.png", rotulo: "tubarao.png" },
  { valor: "biblioteca.jpg", rotulo: "biblioteca.jpg" },
  { valor: "horario-biblioteca.jpg", rotulo: "horario-biblioteca.jpg" },
];

const opcoesIcones: OpcaoCampo[] = Object.entries(iconesMenu).map(
  ([valor, { rotulo }]) => ({ valor, rotulo }),
);

export const registroComponentes: Record<string, DefinicaoComponente> = {
  LinhaSobre: {
    rotulo: "Linha com texto e imagem",
    componente: LinhaSobre,
    campos: [
      {
        nome: "texto",
        rotulo: "Texto",
        tipo: "textarea",
        obrigatorio: true,
        maximo: 1000,
        padrao: "",
      },
      {
        nome: "nomeImagem",
        rotulo: "Imagem",
        tipo: "select",
        obrigatorio: true,
        opcoes: imagens,
        padrao: imagens[0].valor,
      },
      {
        nome: "alt",
        rotulo: "Descrição da imagem",
        tipo: "texto",
        maximo: 200,
        padrao: "",
      },
      {
        nome: "primeiroEstilo",
        rotulo: "Texto à esquerda e imagem à direita (desmarque para inverter)",
        tipo: "booleano",
        padrao: true,
      },
    ],
  },

  TelaDescanso: {
    rotulo: "Tela de descanso",
    componente: TelaDescanso,
    campos: [
      {
        nome: "titulo",
        rotulo: "Título",
        tipo: "texto",
        obrigatorio: true,
        maximo: 150,
        padrao: "",
      },
      {
        nome: "nomeImagem",
        rotulo: "Imagem",
        tipo: "select",
        obrigatorio: true,
        opcoes: imagens,
        padrao: imagens[0].valor,
      },
      {
        nome: "alt",
        rotulo: "Descrição da imagem (acessibilidade)",
        tipo: "texto",
        maximo: 200,
        padrao: "",
      },
      {
        nome: "textoBotao",
        rotulo: "Texto do botão",
        tipo: "texto",
        obrigatorio: true,
        maximo: 60,
        padrao: "Clique para começar",
      },
      {
        nome: "destino",
        rotulo: "Para onde o botão leva",
        tipo: "texto",
        obrigatorio: true,
        maximo: 200,
        formato: "caminho",
        ajuda: "Caminho interno da página. Exemplo: /homepage",
        padrao: "/homepage",
      },
    ],
  },

  CartaoMenu: {
    rotulo: "Cartão do menu",
    componente: CartaoMenu,
    campos: [
      {
        nome: "titulo",
        rotulo: "Título",
        tipo: "texto",
        obrigatorio: true,
        maximo: 80,
        padrao: "",
      },
      {
        nome: "href",
        rotulo: "Link do cartão",
        tipo: "texto",
        obrigatorio: true,
        maximo: 200,
        formato: "caminho",
        ajuda: "Caminho interno da página, Exemplo: /sobre",
        padrao: "/",
      },
      {
        nome: "icone",
        rotulo: "Ícone",
        tipo: "select",
        obrigatorio: true,
        opcoes: opcoesIcones,
        padrao: opcoesIcones[0].valor,
      },
      {
        nome: "iconeEscolhido",
        rotulo: "Outro ícone (substitui o de cima)",
        tipo: "icone",
        padrao: null,
      },
      {
        nome: "somenteAdministrador",
        rotulo: "Visível só para administradores",
        tipo: "booleano",
        padrao: false,
      },
    ],
  },

  Titulo: {
    rotulo: "Título de seção",
    componente: Titulo,
    campos: [
      {
        nome: "texto",
        rotulo: "Texto do título",
        tipo: "texto",
        obrigatorio: true,
        maximo: 100,
        padrao: "",
      },
    ],
  },

  // blocos de conteúdo genéricos para montar qualquer página de texto

  BlocoTitulo: {
    rotulo: "Bloco: título",
    componente: BlocoTitulo,
    campos: [
      {
        nome: "texto",
        rotulo: "Título",
        tipo: "texto",
        obrigatorio: true,
        maximo: 150,
        padrao: "",
      },
    ],
  },

  BlocoSubtitulo: {
    rotulo: "Bloco: subtítulo",
    componente: BlocoSubtitulo,
    campos: [
      {
        nome: "texto",
        rotulo: "Subtítulo",
        tipo: "texto",
        obrigatorio: true,
        maximo: 150,
        padrao: "",
      },
    ],
  },

  BlocoTexto: {
    rotulo: "Bloco: texto",
    componente: BlocoTexto,
    campos: [
      {
        nome: "texto",
        rotulo: "Texto",
        tipo: "textarea",
        obrigatorio: true,
        maximo: 2000,
        padrao: "",
      },
      {
        nome: "destaque",
        rotulo: "Texto em destaque (maior e em negrito)",
        tipo: "booleano",
        padrao: false,
      },
    ],
  },

  BlocoLista: {
    rotulo: "Bloco: lista",
    componente: BlocoLista,
    campos: [
      {
        nome: "itens",
        rotulo: "Itens da lista",
        tipo: "textarea",
        obrigatorio: true,
        maximo: 2000,
        ajuda: "Um item por linha",
        padrao: "",
      },
    ],
  },

  BlocoImagem: {
    rotulo: "Bloco: imagem",
    componente: BlocoImagem,
    campos: [
      {
        nome: "nomeImagem",
        rotulo: "Imagem",
        tipo: "select",
        obrigatorio: true,
        opcoes: imagens,
        padrao: imagens[0].valor,
      },
      {
        nome: "alt",
        rotulo: "Descrição da imagem (acessibilidade)",
        tipo: "texto",
        maximo: 200,
        padrao: "",
      },
    ],
  },

  // componentes sem campos para editar

  Mapa: {
    rotulo: "Mapa da escola",
    componente: Mapa,
    campos: [],
  },

  BibliotecaStatus: {
    rotulo: "Status da biblioteca (aberta/fechada)",
    componente: BibliotecaStatus,
    campos: [],
  },

  VagasEmprego: {
    rotulo: "Vagas de emprego",
    componente: VagasEmprego,
    campos: [],
    painelDeVagas: "emprego",
  },

  VagasEstagio: {
    rotulo: "Vagas de estágio",
    componente: VagasEstagio,
    campos: [],
    painelDeVagas: "estagio",
  },

  VagasCursos: {
    rotulo: "Lista de cursos",
    componente: VagasCursos,
    campos: [],
    painelDeVagas: "curso",
  },

  Noticias: {
    rotulo: "Carrossel de notícias",
    componente: Noticias,
    campos: [],
    painelDeNoticias: true,
  },
};

// criação e validação de componentes, usadas pelo formulário de edição
export function criarComponentePadrao(tipo: string): ComponentePagina {
  const definicao = registroComponentes[tipo];
  const props: Record<string, unknown> = {};

  for (const campo of definicao?.campos ?? []) {
    if (campo.padrao !== null) props[campo.nome] = campo.padrao;
  }

  return { type: tipo, props };
}

const regexCaminho = /^\/[A-Za-z0-9\-_/]*$/;

export function validarCampo(
  campo: CampoComponente,
  valor: unknown,
): string | null {
  if (campo.tipo === "booleano") {
    return valor === undefined || typeof valor === "boolean"
      ? null
      : "Valor inválido";
  }

  if (campo.tipo === "icone") {
    if (valor === undefined || valor === null) {
      return campo.obrigatorio ? "Escolha um ícone" : null;
    }
    return validarIconeCampo(valor);
  }

  const texto = typeof valor === "string" ? valor.trim() : "";

  if (!texto) return campo.obrigatorio ? "Campo obrigatório" : null;

  if (campo.maximo && texto.length > campo.maximo) {
    return `Máximo de ${campo.maximo} caracteres`;
  }

  if (
    campo.tipo === "select" &&
    !campo.opcoes?.some((opcao) => opcao.valor === texto)
  ) {
    return "Selecione uma opção válida";
  }

  if (campo.formato === "caminho" && !regexCaminho?.test(texto)) {
    return 'Use um caminho interno que comece com "/". Exemplo: /homepage';
  }

  return null;
}

export type ErrosCampos = Record<string, string>;

export interface ErrosConteudo {
  geral: string[];
  // índice do componente = erros por campo. A chave "_tipo" é para tipo desconhecido
  porComponente: Record<number, ErrosCampos>;
  temErros: boolean;
}

export function validarConteudo(conteudo: ComponentePagina[]): ErrosConteudo {
  const geral: string[] = [];
  const porComponente: Record<number, ErrosCampos> = {};

  if (conteudo.length > limiteComponentes) {
    geral.push(`A página pode ter no máximo ${limiteComponentes} componentes`);
  }

  conteudo.forEach((componente, indice) => {
    const definicao = registroComponentes[componente.type];

    if (!definicao) {
      porComponente[indice] = {
        _tipo: `Componente "${componente.type}" não existe mais. Remova para conseguir salvar`,
      };
      return;
    }

    const erros: ErrosCampos = {};
    for (const campo of definicao.campos) {
      const erro = validarCampo(campo, componente.props[campo.nome]);
      if (erro) erros[campo.nome] = erro;
    }

    if (Object.keys(erros).length > 0) porComponente[indice] = erros;
  });

  return {
    geral,
    porComponente,
    temErros: geral.length > 0 || Object.keys(porComponente).length > 0,
  };
}

// tira espaços das pontas dos textos antes de enviar pro backend
export function normalizarConteudo(
  conteudo: ComponentePagina[],
): ComponentePagina[] {
  return conteudo.map((componente) => ({
    type: componente.type,
    props: Object.fromEntries(
      Object.entries(componente.props)
        .filter(([, valor]) => valor !== null && valor !== undefined)
        .map(([nome, valor]) => [
          nome,
          typeof valor === "string" ? valor.trim() : valor,
        ]),
    ),
  }));
}
