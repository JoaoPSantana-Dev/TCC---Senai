import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../generated/prisma/client';

// usa a mesma DATABASE_URL do backend incluindo o ssl exigido pelo tidb cloud
const url = new URL(process.env.DATABASE_URL!);
const usarSsl = ['strict', 'true'].includes(
  url.searchParams.get('sslaccept') ?? url.searchParams.get('ssl') ?? '',
);

const adapter = new PrismaMariaDb({
  host: url.hostname,
  port: Number(url.port) || 3306,
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: decodeURIComponent(url.pathname.slice(1)),
  ssl: usarSsl ? { rejectUnauthorized: true } : undefined,
  connectionLimit: 5,
});

const prisma = new PrismaClient({ adapter });

const SALAS_INICIAIS = [
  // BLOCO A - TÉRREO (Planta 62413)
  {
    bloco: 'Bloco A',
    andar: 'Térreo',
    nomeSala: 'IST GESTÃO DE PROJETOS',
    titulo: 'IST Gestão de Projetos',
  },
  { bloco: 'Bloco A', andar: 'Térreo', nomeSala: 'COPA', titulo: 'Copa' },
  {
    bloco: 'Bloco A',
    andar: 'Térreo',
    nomeSala: 'RECEBIMENTO',
    titulo: 'Recebimento',
  },
  {
    bloco: 'Bloco A',
    andar: 'Térreo',
    nomeSala: 'DESPENSA',
    titulo: 'Despensa',
  },
  { bloco: 'Bloco A', andar: 'Térreo', nomeSala: 'COZINHA', titulo: 'Cozinha' },
  {
    bloco: 'Bloco A',
    andar: 'Térreo',
    nomeSala: '09A',
    titulo: 'Pavilhão Social',
  },
  {
    bloco: 'Bloco A',
    andar: 'Térreo',
    nomeSala: 'SALA LIMPADORA',
    titulo: 'Sala Limpadora',
  },
  {
    bloco: 'Bloco A',
    andar: 'Térreo',
    nomeSala: 'VESTIÁRIO FEMININO',
    titulo: 'Vestiário Feminino',
  },
  {
    bloco: 'Bloco A',
    andar: 'Térreo',
    nomeSala: 'VESTIÁRIO MASCULINO',
    titulo: 'Vestiário Masculino',
  },
  {
    bloco: 'Bloco A',
    andar: 'Térreo',
    nomeSala: 'ZELADORIA MANUTENÇÃO',
    titulo: 'Zeladoria e Manutenção',
  },
  {
    bloco: 'Bloco A',
    andar: 'Térreo',
    nomeSala: 'ALMOXARIFADO',
    titulo: 'Almoxarifado',
  },
  {
    bloco: 'Bloco A',
    andar: 'Térreo',
    nomeSala: 'REFEITÓRIO FUNCIONÁRIO',
    titulo: 'Refeitório dos Funcionários',
  },

  // BLOCO A - 1º ANDAR (Planta 62379)
  {
    bloco: 'Bloco A',
    andar: '1º Andar',
    nomeSala: 'APOIO PEDAGÓGICO',
    titulo: 'Apoio Pedagógico',
  },
  {
    bloco: 'Bloco A',
    andar: '1º Andar',
    nomeSala: 'COORD. ESTÁGIO',
    titulo: 'Sala Coordenador de Estágio',
  },
  {
    bloco: 'Bloco A',
    andar: '1º Andar',
    nomeSala: 'A-16',
    titulo: 'Coordenação Pedagógica',
  },
  {
    bloco: 'Bloco A',
    andar: '1º Andar',
    nomeSala: 'ANALISTA QVT',
    titulo: 'Analista de Qualidade de Vida',
  },
  {
    bloco: 'Bloco A',
    andar: '1º Andar',
    nomeSala: 'SALA DE REUNIÃO',
    titulo: 'Sala de Reunião AQV',
  },
  {
    bloco: 'Bloco A',
    andar: '1º Andar',
    nomeSala: 'A-06',
    titulo: 'Sala de Aula',
  },
  {
    bloco: 'Bloco A',
    andar: '1º Andar',
    nomeSala: 'A-04',
    titulo: 'Sala de Aula',
  },
  {
    bloco: 'Bloco A',
    andar: '1º Andar',
    nomeSala: 'A-02',
    titulo: 'Laboratório de Informática',
  },
  {
    bloco: 'Bloco A',
    andar: '1º Andar',
    nomeSala: 'ARQUIVO INATIVO',
    titulo: 'Arquivo Inativo',
  },
  {
    bloco: 'Bloco A',
    andar: '1º Andar',
    nomeSala: 'A-11',
    titulo: 'Sala de Aula',
  },
  {
    bloco: 'Bloco A',
    andar: '1º Andar',
    nomeSala: 'A-09',
    titulo: 'Depósito AAPM',
  },
  {
    bloco: 'Bloco A',
    andar: '1º Andar',
    nomeSala: 'A-07',
    titulo: 'Sala de Português',
  },
  {
    bloco: 'Bloco A',
    andar: '1º Andar',
    nomeSala: 'A-05',
    titulo: 'Sala de Aula',
  },
  {
    bloco: 'Bloco A',
    andar: '1º Andar',
    nomeSala: 'A-03',
    titulo: 'Sala de Aula',
  },
  {
    bloco: 'Bloco A',
    andar: '1º Andar',
    nomeSala: 'A-01',
    titulo: 'Sala de Recursos Audiovisuais',
  },

  // BLOCO A - 2º ANDAR (Planta 62385)
  {
    bloco: 'Bloco A',
    andar: '2º Andar',
    nomeSala: 'A-32',
    titulo: 'Sala de Aula',
  },
  {
    bloco: 'Bloco A',
    andar: '2º Andar',
    nomeSala: 'A-30',
    titulo: 'Sala de Aula',
  },
  {
    bloco: 'Bloco A',
    andar: '2º Andar',
    nomeSala: 'A-28',
    titulo: 'Sala de Aula',
  },
  {
    bloco: 'Bloco A',
    andar: '2º Andar',
    nomeSala: 'A-26',
    titulo: 'Gabinete Docente',
  },
  {
    bloco: 'Bloco A',
    andar: '2º Andar',
    nomeSala: 'A-20',
    titulo: 'Biblioteca',
  },
  {
    bloco: 'Bloco A',
    andar: '2º Andar',
    nomeSala: 'A-20C',
    titulo: 'Sala de Trabalho',
  },
  {
    bloco: 'Bloco A',
    andar: '2º Andar',
    nomeSala: 'A-20B',
    titulo: 'Sala de Vídeos',
  },
  {
    bloco: 'Bloco A',
    andar: '2º Andar',
    nomeSala: 'A-20A',
    titulo: 'Sala de Estudos',
  },
  {
    bloco: 'Bloco A',
    andar: '2º Andar',
    nomeSala: 'A-25',
    titulo: 'Sala de Treinamento EAD',
  },
  {
    bloco: 'Bloco A',
    andar: '2º Andar',
    nomeSala: 'A-23',
    titulo: 'Sala de Aula',
  },
  {
    bloco: 'Bloco A',
    andar: '2º Andar',
    nomeSala: 'A-21',
    titulo: 'Sala de Aula',
  },
  {
    bloco: 'Bloco A',
    andar: '2º Andar',
    nomeSala: 'A-19',
    titulo: 'Sala de Aula',
  },
  {
    bloco: 'Bloco A',
    andar: '2º Andar',
    nomeSala: 'A-17',
    titulo: 'Sala de Aula',
  },
  {
    bloco: 'Bloco A',
    andar: '2º Andar',
    nomeSala: 'A-15',
    titulo: 'Sala de Matemática',
  },
  {
    bloco: 'Bloco A',
    andar: '2º Andar',
    nomeSala: 'A-13',
    titulo: 'Sala de Desenho',
  },

  // BLOCO B - TÉRREO OESTE (Planta 62410)
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Oeste)',
    nomeSala: '37B',
    titulo: 'Automação',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Oeste)',
    nomeSala: '35B',
    titulo: 'Lab. Automação',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Oeste)',
    nomeSala: '33B',
    titulo: 'Sala de Treinamento',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Oeste)',
    nomeSala: '31B',
    titulo: 'Sala 31B',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Oeste)',
    nomeSala: '29B',
    titulo: 'Espaço Volvocars',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Oeste)',
    nomeSala: '27B',
    titulo: 'Mecânica Veicular',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Oeste)',
    nomeSala: '32B',
    titulo: 'Sala de Reunião',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Oeste)',
    nomeSala: '30B',
    titulo: 'Sala de Reunião',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Oeste)',
    nomeSala: '26B',
    titulo: 'IST Projetos',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Oeste)',
    nomeSala: '24B',
    titulo: 'Construção Veicular',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Oeste)',
    nomeSala: '22B',
    titulo: 'Tecnologia de Alinhamento',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Oeste)',
    nomeSala: '20B',
    titulo: 'Suspensão e Freios',
  },

  // BLOCO B - TÉRREO LESTE (Planta 62416)
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Leste)',
    nomeSala: '21B',
    titulo: 'Mecânica Veicular',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Leste)',
    nomeSala: '19B',
    titulo: 'Transmissão',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Leste)',
    nomeSala: '17B',
    titulo: 'Atendimento',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Leste)',
    nomeSala: '15B',
    titulo: 'Lab. Combustível',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Leste)',
    nomeSala: '13B',
    titulo: 'Sala dos Docentes',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Leste)',
    nomeSala: '11B',
    titulo: 'Estética Automotiva',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Leste)',
    nomeSala: '09B',
    titulo: 'Plano Aspirante',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Leste)',
    nomeSala: 'CABINE DE PINTURA',
    titulo: 'Cabine de Pintura',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Leste)',
    nomeSala: '16B',
    titulo: 'Eletricidade Automotiva',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Leste)',
    nomeSala: '14B',
    titulo: 'Injeção Eletrônica',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Leste)',
    nomeSala: '12B',
    titulo: 'Elétrica Embarcada',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Leste)',
    nomeSala: '10B',
    titulo: 'Motor Ciclo Otto',
  },
  {
    bloco: 'Bloco B',
    andar: 'Térreo (Leste)',
    nomeSala: '08B',
    titulo: 'Tecnologia Motor Diesel',
  },

  // BLOCO B - 1º ANDAR (Salas originais do seu seed)
  ...[
    'B18',
    'B16',
    'COORDENAÇÃO',
    'B12',
    'B10',
    'B6',
    'B4',
    'B2',
    'BANHEIRO F',
    'B15',
    'B13',
    'B11',
    'B09',
    'B05',
    'B03',
    'B01',
  ].map((nomeSala) => ({
    bloco: 'Bloco B',
    andar: '1º Andar',
    nomeSala,
    titulo: nomeSala,
  })),

  // BLOCO C - TÉRREO (Planta 62403)
  {
    bloco: 'Bloco C',
    andar: 'Térreo',
    nomeSala: '08C',
    titulo: 'Cabine Secundária',
  },
  {
    bloco: 'Bloco C',
    andar: 'Térreo',
    nomeSala: '06C',
    titulo: 'Oficina de Ferramentaria',
  },
  {
    bloco: 'Bloco C',
    andar: 'Térreo',
    nomeSala: '04C',
    titulo: 'Oficina de Usinagem Convencional',
  },
  {
    bloco: 'Bloco C',
    andar: 'Térreo',
    nomeSala: 'DEPÓSITO',
    titulo: 'Depósito',
  },
  {
    bloco: 'Bloco C',
    andar: 'Térreo',
    nomeSala: '37C',
    titulo: 'Sala de Informática',
  },
  {
    bloco: 'Bloco C',
    andar: 'Térreo',
    nomeSala: '35C',
    titulo: 'Sala de Informática',
  },
  {
    bloco: 'Bloco C',
    andar: 'Térreo',
    nomeSala: '33C',
    titulo: 'Sala de Metrologia',
  },
  {
    bloco: 'Bloco C',
    andar: 'Térreo',
    nomeSala: '29C',
    titulo: 'Sala dos Docentes',
  },
  {
    bloco: 'Bloco C',
    andar: 'Térreo',
    nomeSala: '19C',
    titulo: 'Oficina de Máquinas CNC',
  },

  // BLOCO C - OFICINAS / METALURGIA (Planta 62400)
  {
    bloco: 'Bloco C',
    andar: 'Oficinas / Metalurgia',
    nomeSala: '02C',
    titulo: 'Oficina de Manutenção Mecânica',
  },
  {
    bloco: 'Bloco C',
    andar: 'Oficinas / Metalurgia',
    nomeSala: 'SOLDAGEM',
    titulo: 'Oficina de Soldagem',
  },
  {
    bloco: 'Bloco C',
    andar: 'Oficinas / Metalurgia',
    nomeSala: '05C',
    titulo: 'Lab. de Manutenção Mecânica',
  },
  {
    bloco: 'Bloco C',
    andar: 'Oficinas / Metalurgia',
    nomeSala: '03C',
    titulo: 'Lab. de Ensaios Mecânicos',
  },
  {
    bloco: 'Bloco C',
    andar: 'Oficinas / Metalurgia',
    nomeSala: '01C',
    titulo: 'Lab. de Metalografia',
  },

  // BLOCO C - 1º ANDAR (Planta 62382)
  {
    bloco: 'Bloco C',
    andar: '1º Andar',
    nomeSala: 'C-28-B',
    titulo: 'Oficina de Instalações Elétricas I',
  },
  {
    bloco: 'Bloco C',
    andar: '1º Andar',
    nomeSala: 'C-26',
    titulo: 'Lab. de Máquinas Elétricas II',
  },
  {
    bloco: 'Bloco C',
    andar: '1º Andar',
    nomeSala: 'C-24',
    titulo: 'Lab. de Máquinas Elétricas I',
  },
  {
    bloco: 'Bloco C',
    andar: '1º Andar',
    nomeSala: 'C-22',
    titulo: 'Lab. de Comandos II',
  },
  {
    bloco: 'Bloco C',
    andar: '1º Andar',
    nomeSala: 'C-20',
    titulo: 'Lab. de Comandos I',
  },
  {
    bloco: 'Bloco C',
    andar: '1º Andar',
    nomeSala: 'C-18',
    titulo: 'Lab. de Eletrônica de Potência',
  },
  {
    bloco: 'Bloco C',
    andar: '1º Andar',
    nomeSala: 'C-16',
    titulo: 'Lab. de Robótica e Logística',
  },
  {
    bloco: 'Bloco C',
    andar: '1º Andar',
    nomeSala: 'C-28-A',
    titulo: 'Oficina de Instalações Elétricas II',
  },
  {
    bloco: 'Bloco C',
    andar: '1º Andar',
    nomeSala: 'C-39',
    titulo: 'Lab. de Eletrônica Analógica II',
  },
  { bloco: 'Bloco C', andar: '1º Andar', nomeSala: 'C-37', titulo: 'Depósito' },
  {
    bloco: 'Bloco C',
    andar: '1º Andar',
    nomeSala: 'C-35',
    titulo: 'Lab. de Eletrônica Analógica I',
  },
  {
    bloco: 'Bloco C',
    andar: '1º Andar',
    nomeSala: 'C-29 / C-31',
    titulo: 'Instrutor Orientador / Prep. Aula',
  },
  {
    bloco: 'Bloco C',
    andar: '1º Andar',
    nomeSala: 'C-25',
    titulo: 'Laboratório de CLP',
  },
  {
    bloco: 'Bloco C',
    andar: '1º Andar',
    nomeSala: 'C-23',
    titulo: 'Laboratório de Projetos',
  },

  // BLOCO C - 2º ANDAR (Planta 62388)
  {
    bloco: 'Bloco C',
    andar: '2º Andar',
    nomeSala: 'C-14',
    titulo: 'Lab. de Eletropneumática',
  },
  {
    bloco: 'Bloco C',
    andar: '2º Andar',
    nomeSala: 'C-12',
    titulo: 'Lab. de Redes Industriais',
  },
  {
    bloco: 'Bloco C',
    andar: '2º Andar',
    nomeSala: 'C-10',
    titulo: 'Lab. de Plantas de Processo',
  },
  {
    bloco: 'Bloco C',
    andar: '2º Andar',
    nomeSala: 'C-08',
    titulo: 'Lab. de Processos Contínuos',
  },
  {
    bloco: 'Bloco C',
    andar: '2º Andar',
    nomeSala: 'C-06',
    titulo: 'Laboratório de CAD',
  },
  { bloco: 'Bloco C', andar: '2º Andar', nomeSala: 'C-04', titulo: 'Depósito' },
  {
    bloco: 'Bloco C',
    andar: '2º Andar',
    nomeSala: 'C-02',
    titulo: 'Laboratório de Hidráulica',
  },
  {
    bloco: 'Bloco C',
    andar: '2º Andar',
    nomeSala: 'C-21',
    titulo: 'Núcleo de Automação Industrial Hidráulica',
  },
  {
    bloco: 'Bloco C',
    andar: '2º Andar',
    nomeSala: 'C-19',
    titulo: 'Lab. de Automação de Manufatura',
  },
  {
    bloco: 'Bloco C',
    andar: '2º Andar',
    nomeSala: 'C-15 / C-17',
    titulo: 'Secretaria Acadêmica / Coord. Faculdades',
  },
  {
    bloco: 'Bloco C',
    andar: '2º Andar',
    nomeSala: 'C-07 / C-09',
    titulo: 'Sala de Estudo / Coord. Estágios',
  },
  {
    bloco: 'Bloco C',
    andar: '2º Andar',
    nomeSala: 'C-05',
    titulo: 'Lab. de Eletropneumática',
  },
  {
    bloco: 'Bloco C',
    andar: '2º Andar',
    nomeSala: 'C-03',
    titulo: 'Lab. de Informática',
  },
  {
    bloco: 'Bloco C',
    andar: '2º Andar',
    nomeSala: 'C-01',
    titulo: 'Lab. de Pneumática',
  },
];

async function main() {
  const adminSecret = await prisma.usuario.upsert({
    where: { email: 'tutubas@secret.com' },
    update: {},
    create: {
      nome: 'admin',
      email: 'tutubas@secret.com',
      senha: 'W12345678',
      funcao: 'Administrador',
      unidade: 'SENAI Mariano Ferraz',
    },
  });
  console.log(adminSecret);

  for (const sala of SALAS_INICIAIS) {
    await prisma.sala.upsert({
      where: {
        bloco_andar_nomeSala: {
          bloco: sala.bloco,
          andar: sala.andar,
          nomeSala: sala.nomeSala,
        },
      },
      update: {
        titulo: sala.titulo,
      },
      create: {
        nomeSala: sala.nomeSala,
        titulo: sala.titulo,
        bloco: sala.bloco,
        andar: sala.andar,
        imagem: '',
      },
    });
  }

  console.log(`${SALAS_INICIAIS.length} salas sincronizadas com sucesso.`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
