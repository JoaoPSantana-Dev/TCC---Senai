/**
 * Dados do mapa interativo.
 *
 * Cada planta é uma IMAGEM (em /public/mapas) com PONTOS clicáveis sobre as salas.
 * As coordenadas dos pontos são porcentagens da imagem (0–100), então o ponto
 * acompanha a sala em qualquer tamanho de tela.
 *
 * COMO ADICIONAR UMA NOVA PLANTA
 *  1. Coloque a imagem em /public/mapas (recorte as margens brancas do PDF).
 *  2. Adicione um item em PLANTAS com a largura/altura reais da imagem.
 *  3. Abra /mapa?bloco=...&andar=...&calibrar=1, clique no centro de cada sala
 *     e copie o `x` e `y` mostrados na tela para a lista de pontos.
 *
 * COMO O PONTO SE LIGA AO BANCO
 *  O campo `nome` é comparado com `Sala.nomeSala` ignorando acento, hífen, espaço,
 *  maiúsculas e zeros à esquerda (B-06 = B6 = b06). Se o nome no banco for muito
 *  diferente do código da planta, use `aliases` (ex.: "COORDENAÇÃO" -> B-14-A).
 *  Pontos sem sala no banco continuam clicáveis e mostram só o título.
 */

export type TipoPonto = "sala" | "apoio";

export interface PontoMapa {
  id: string;
  /** Código da sala como aparece na planta (e normalmente no banco). */
  nome: string;
  /** Texto exibido caso a sala ainda não exista no banco. */
  titulo?: string;
  /** Outros nomes que a mesma sala pode ter no banco. */
  aliases?: string[];
  /** Posição horizontal, em % da largura da imagem. */
  x: number;
  /** Posição vertical, em % da altura da imagem. */
  y: number;
  /** "apoio" = sanitário, depósito etc. (ponto menor e discreto). */
  tipo?: TipoPonto;
}

export interface PlantaMapa {
  chave: string;
  /** Valor de `Sala.bloco` no banco. */
  bloco: string;
  /** Rótulo exibido na aba. */
  andar: string;
  /** Todos os valores de `Sala.andar` do banco que aparecem nesta imagem. */
  andaresApi: string[];
  titulo: string;
  imagem: string;
  largura: number;
  altura: number;
  pontos: PontoMapa[];
}

export const PLANTAS: PlantaMapa[] = [
  {
    chave: "bloco-b-1",
    bloco: "Bloco B",
    andar: "1º Andar",
    andaresApi: ["1º Andar"],
    titulo: "Bloco B — 1º Andar",
    imagem: "/mapas/bloco-b-1-andar-teste.png",
    largura: 2400,
    altura: 936,
    pontos: [
      // Fileira superior
      {
        id: "b-18",
        nome: "B-18",
        titulo: "Laboratório de Informática",
        x: 33.9,
        y: 41.3,
      },
      {
        id: "b-16",
        nome: "B-16",
        titulo: "Sala de Projetos",
        x: 41.2,
        y: 41.3,
      },
      {
        id: "b-14",
        nome: "B-14",
        titulo: "Sala dos Docentes",
        x: 48.4,
        y: 43.3,
      },
      {
        id: "b-14-b",
        nome: "B-14-B",
        titulo: "Sala do Servidor",
        x: 50.0,
        y: 30.6,
      },
      {
        id: "b-14-c",
        nome: "B-14-C",
        titulo: "Depósito de Informática",
        x: 46.4,
        y: 30.6,
      },
      {
        id: "b-14-a",
        nome: "B-14-A",
        titulo: "Coordenação Técnica",
        aliases: ["COORDENAÇÃO"],
        x: 53.3,
        y: 44.5,
      },
      {
        id: "b-12",
        nome: "B-12",
        titulo: "Laboratório de Redes",
        x: 58.3,
        y: 41.4,
      },
      {
        id: "b-10",
        nome: "B-10",
        titulo: "Laboratório de Informática",
        x: 65.6,
        y: 41.4,
      },
      { id: "b-08", nome: "B-08", titulo: "Auditório", x: 74.9, y: 41.5 },
      {
        id: "b-06",
        nome: "B-06",
        titulo: "Laboratório de Imagem",
        x: 82.9,
        y: 41.5,
      },
      {
        id: "b-04",
        nome: "B-04",
        titulo: "Laboratório de Informática",
        x: 90.9,
        y: 41.5,
      },
      {
        id: "b-02",
        nome: "B-02",
        titulo: "Laboratório de Ultrassonografia",
        x: 96.5,
        y: 41.5,
      },
      // Fileira inferior
      {
        id: "b-15",
        nome: "B-15",
        titulo: "Laboratório de Automação Predial",
        x: 41.3,
        y: 67.9,
      },
      {
        id: "b-13",
        nome: "B-13",
        titulo: "Laboratório de Eficiência Energética",
        x: 48.7,
        y: 67.9,
      },
      { id: "b-11", nome: "B-11", titulo: "Sala de Aula", x: 56.1, y: 67.9 },
      {
        id: "b-09",
        nome: "B-09",
        titulo: "Laboratório de Informática",
        x: 64.5,
        y: 67.9,
      },
      {
        id: "b-07",
        nome: "B-07",
        titulo: "Centro Cirúrgico",
        x: 76.9,
        y: 68.0,
      },
      {
        id: "b-05",
        nome: "B-05",
        titulo: "Laboratório de Simuladores",
        x: 84.9,
        y: 68.1,
      },
      {
        id: "b-03",
        nome: "B-03",
        titulo: "Sala de Mamografia",
        x: 89.8,
        y: 68.1,
      },
      { id: "b-01", nome: "B-01", titulo: "Sala de Estudos", x: 94.1, y: 62.6 },
      // Apoio
      {
        id: "b-dep-servidor",
        nome: "Depósito do Servidor",
        x: 94.1,
        y: 70.1,
        tipo: "apoio",
      },
      {
        id: "b-san-func",
        nome: "Sanitário Funcionários",
        x: 32.1,
        y: 67.9,
        tipo: "apoio",
      },
      {
        id: "b-san-fem-1",
        nome: "Sanitário Feminino",
        x: 35.7,
        y: 68.0,
        tipo: "apoio",
      },
      {
        id: "b-san-masc-1",
        nome: "Sanitário Masculino",
        x: 33.6,
        y: 14.6,
        tipo: "apoio",
      },
      {
        id: "b-san-fem-2",
        nome: "Sanitário Feminino",
        x: 33.6,
        y: 87.1,
        tipo: "apoio",
      },
      {
        id: "b-san-masc-2",
        nome: "Sanitário Masculino",
        x: 65.9,
        y: 11.3,
        tipo: "apoio",
      },
      {
        id: "b-san-fem-3",
        nome: "Sanitário Feminino",
        x: 65.9,
        y: 17.3,
        tipo: "apoio",
      },
      {
        id: "b-san-masc-3",
        nome: "Sanitário Masculino",
        x: 66.0,
        y: 87.1,
        tipo: "apoio",
      },
    ],
  },
  {
    chave: "bloco-c-terreo",
    bloco: "Bloco C",
    andar: "Térreo",
    // No banco, o térreo do Bloco C está dividido em dois "andares".
    andaresApi: ["Térreo", "Oficinas / Metalurgia"],
    titulo: "Bloco C — Térreo",
    imagem: "/mapas/bloco-c-terreo.png",
    largura: 2400,
    altura: 881,
    pontos: [
      // Oficinas (fileira superior)
      {
        id: "c-06",
        nome: "06C",
        titulo: "Oficina de Ferramentaria",
        x: 22.9,
        y: 42.5,
      },
      {
        id: "c-04",
        nome: "04C",
        titulo: "Oficina de Usinagem Convencional",
        x: 53.7,
        y: 39.3,
      },
      {
        id: "c-02",
        nome: "02C",
        titulo: "Oficina de Manutenção Mecânica",
        x: 79.2,
        y: 39.3,
      },
      {
        id: "c-soldagem",
        nome: "SOLDAGEM",
        titulo: "Oficina de Soldagem",
        x: 97.2,
        y: 40.0,
      },
      // Salas (fileira inferior)
      {
        id: "c-37",
        nome: "37C",
        titulo: "Sala de Informática",
        x: 12.5,
        y: 68.1,
      },
      {
        id: "c-35",
        nome: "35C",
        titulo: "Sala de Informática",
        x: 17.5,
        y: 68.1,
      },
      {
        id: "c-33",
        nome: "33C",
        titulo: "Sala de Informática",
        x: 23.1,
        y: 68.1,
      },
      { id: "c-31", nome: "31C", x: 28.6, y: 57.4 },
      {
        id: "c-29",
        nome: "29C",
        titulo: "Sala dos Docentes",
        x: 27.6,
        y: 67.6,
      },
      {
        id: "c-19",
        nome: "19C",
        titulo: "Oficina de Máquinas CNC",
        x: 50.8,
        y: 66.9,
      },
      {
        id: "c-05",
        nome: "05C",
        titulo: "Laboratório de Manutenção Mecânica",
        x: 76.1,
        y: 68.1,
      },
      {
        id: "c-03",
        nome: "03C",
        titulo: "Laboratório de Ensaios Mecânicos",
        x: 83.5,
        y: 68.1,
      },
      {
        id: "c-01",
        nome: "01C",
        titulo: "Laboratório de Metalografia",
        x: 89.0,
        y: 68.1,
      },
      // Apoio
      {
        id: "c-dep",
        nome: "DEPÓSITO",
        titulo: "Depósito",
        x: 7.6,
        y: 66.0,
        tipo: "apoio",
      },
      {
        id: "c-san-masc",
        nome: "Sanitário Masculino",
        x: 66.0,
        y: 86.1,
        tipo: "apoio",
      },
      { id: "c-san", nome: "Sanitário", x: 35.8, y: 86.0, tipo: "apoio" },
    ],
  },
];

/**
 * Chave de comparação entre nomes: sem acento, hífen, espaço ou caixa, e sem zeros
 * à esquerda do número. "B-06", "B6" e "b06" viram "B6"; "08C" e "8C" viram "8C".
 */
export function chaveSala(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .replace(/^([A-Z]+)0+(?=\d)/, "$1")
    .replace(/^0+(?=\d)/, "");
}

export function chavesDoPonto(ponto: PontoMapa): string[] {
  return [ponto.nome, ...(ponto.aliases ?? [])].map(chaveSala);
}
