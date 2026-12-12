/*
 * Conteúdo das páginas do site institucional: glossário, setores, treinamentos,
 * prazos e artigos. Os trechos normativos foram escritos pelo desenvolvedor e
 * precisam da revisão técnica da KeroSeg antes de o site ir ao ar.
 */

/* ---------- Glossário ---------- */
export interface Termo {
  sigla: string;
  nome: string;
  oQueE: string;
  quemPrecisa: string;
  seFaltar: string;
}

export const GLOSSARIO: readonly Termo[] = [
  {
    sigla: "NR",
    nome: "Norma Regulamentadora",
    oQueE: "As regras de saúde e segurança que toda empresa com funcionários precisa seguir. Cada uma tem um número e um assunto.",
    quemPrecisa: "Toda empresa com funcionários registrados.",
    seFaltar: "A fiscalização do trabalho multa pelo que não foi cumprido.",
  },
  {
    sigla: "PGR",
    nome: "Programa de Gerenciamento de Riscos",
    oQueE: "O documento que lista os riscos de cada função e o plano para reduzir cada um. É pedido pela NR-1.",
    quemPrecisa: "Toda empresa com funcionários. MEI e algumas micro e pequenas empresas de baixo risco podem ser dispensadas.",
    seFaltar: "A empresa pode ser multada e fica sem a base dos outros documentos de SST.",
  },
  {
    sigla: "PCMSO",
    nome: "Programa de Controle Médico de Saúde Ocupacional",
    oQueE: "O programa do médico do trabalho que define quais exames cada função faz e quando. É pedido pela NR-7.",
    quemPrecisa: "Toda empresa com funcionários.",
    seFaltar: "Os exames ficam sem critério e a empresa não prova que acompanhou a saúde de quem adoeceu.",
  },
  {
    sigla: "ASO",
    nome: "Atestado de Saúde Ocupacional",
    oQueE: "O atestado que diz se a pessoa está apta para a função. Sai na admissão, no periódico, na volta de afastamento, na mudança de risco e na demissão.",
    quemPrecisa: "Todo funcionário registrado.",
    seFaltar: "A admissão ou a demissão ficam irregulares e o exame não vai ao eSocial.",
  },
  {
    sigla: "LTCAT",
    nome: "Laudo Técnico das Condições Ambientais do Trabalho",
    oQueE: "O laudo que mede a exposição a agentes nocivos, como ruído, calor e produtos químicos. Vale para a Previdência.",
    quemPrecisa: "Empresas com funcionários expostos a agentes nocivos, e todas as que precisam comprovar que não há exposição.",
    seFaltar: "O funcionário não consegue comprovar tempo especial e a empresa responde por isso.",
  },
  {
    sigla: "PPP",
    nome: "Perfil Profissiográfico Previdenciário",
    oQueE: "O histórico de cada funcionário: funções, riscos e exames. Desde 2023 é eletrônico e se forma com o que a empresa envia ao eSocial.",
    quemPrecisa: "Todo funcionário registrado.",
    seFaltar: "O INSS não tem os dados do funcionário e a empresa pode ser multada.",
  },
  {
    sigla: "CAT",
    nome: "Comunicação de Acidente de Trabalho",
    oQueE: "O aviso ao INSS de que houve acidente ou doença do trabalho. Deve sair até o primeiro dia útil depois do acidente.",
    quemPrecisa: "Toda empresa em que aconteça um acidente ou doença do trabalho.",
    seFaltar: "A empresa é multada e o funcionário pode ficar sem o benefício certo.",
  },
  {
    sigla: "eSocial",
    nome: "Eventos de SST no eSocial",
    oQueE: "O envio ao governo de três informações: acidentes (S-2210), exames (S-2220) e exposição a riscos (S-2240).",
    quemPrecisa: "Toda empresa com funcionários.",
    seFaltar: "Evento atrasado ou diferente do laudo gera multa e inconsistência no PPP.",
  },
  {
    sigla: "CIPA",
    nome: "Comissão Interna de Prevenção de Acidentes e de Assédio",
    oQueE: "O grupo de funcionários, eleitos e indicados, que cuida da prevenção dentro da empresa. O mandato dura um ano. É pedida pela NR-5.",
    quemPrecisa: "Depende do número de funcionários e do grau de risco. Quem fica abaixo do mínimo nomeia um representante.",
    seFaltar: "A empresa é multada e os eleitos da gestão anterior continuam com estabilidade.",
  },
  {
    sigla: "AET",
    nome: "Análise Ergonômica do Trabalho",
    oQueE: "O estudo dos postos de trabalho: postura, esforço, repetição, mobiliário e ritmo. É pedida pela NR-17.",
    quemPrecisa: "Empresas em que a avaliação inicial aponta problema ergonômico.",
    seFaltar: "Afastamentos por dor e lesão viram ação trabalhista sem defesa técnica.",
  },
  {
    sigla: "EPI",
    nome: "Equipamento de Proteção Individual",
    oQueE: "Capacete, luva, protetor auricular, cinto e o que mais protege a pessoa. A empresa fornece, treina e registra a entrega (NR-6).",
    quemPrecisa: "Toda função com risco que não foi eliminado de outra forma.",
    seFaltar: "Sem a ficha de entrega assinada, a empresa não prova que forneceu.",
  },
  {
    sigla: "Insalubridade",
    nome: "Laudo de insalubridade e periculosidade",
    oQueE: "O laudo que diz se a função dá direito a adicional no salário, por agente nocivo (NR-15) ou por risco de vida (NR-16).",
    quemPrecisa: "Empresas com funções expostas a esses riscos, ou que queiram comprovar que não há direito.",
    seFaltar: "A empresa paga adicional sem precisar, ou deixa de pagar e é cobrada na Justiça.",
  },
  {
    sigla: "Brigada",
    nome: "Brigada de incêndio",
    oQueE: "O grupo de funcionários treinado para agir no começo de um incêndio e na saída do prédio.",
    quemPrecisa: "Segue a regra do Corpo de Bombeiros do estado, conforme o tamanho e o uso do prédio.",
    seFaltar: "O prédio pode ficar sem o auto de vistoria dos bombeiros.",
  },
];

/* ---------- Setores ---------- */
export interface Setor {
  id: string;
  nome: string;
  frase: string;
  riscos: readonly string[];
  normas: readonly { nr: string; assunto: string }[];
  entregas: readonly string[];
}

export const SETORES: readonly Setor[] = [
  {
    id: "industria",
    nome: "Indústria",
    frase: "Máquina, ruído e produto químico no mesmo galpão.",
    riscos: ["Máquinas sem proteção", "Ruído e calor", "Produtos químicos", "Choque elétrico", "Empilhadeira no corredor"],
    normas: [
      { nr: "NR-12", assunto: "Proteção de máquinas e equipamentos" },
      { nr: "NR-10", assunto: "Instalações e serviços em eletricidade" },
      { nr: "NR-11", assunto: "Empilhadeira e movimentação de materiais" },
      { nr: "NR-15", assunto: "Ruído, calor e agentes químicos" },
      { nr: "NR-17", assunto: "Ergonomia da linha de produção" },
    ],
    entregas: ["PGR e LTCAT com medição de ruído e químicos", "PCMSO com audiometria", "Treinamentos de NR-10, NR-11 e NR-12", "Laudo de insalubridade"],
  },
  {
    id: "transporte",
    nome: "Transporte e logística",
    frase: "O risco roda na estrada e descarrega no pátio.",
    riscos: ["Jornada longa ao volante", "Carga e descarga", "Empilhadeira no armazém", "Transporte de combustível", "Postura e esforço"],
    normas: [
      { nr: "NR-11", assunto: "Movimentação e armazenagem de materiais" },
      { nr: "NR-17", assunto: "Ergonomia de motoristas e ajudantes" },
      { nr: "NR-20", assunto: "Inflamáveis e combustíveis" },
      { nr: "NR-16", assunto: "Periculosidade no transporte de inflamáveis" },
      { nr: "NR-7", assunto: "Exames, com o toxicológico dos motoristas" },
    ],
    entregas: ["PGR da frota e do armazém", "PCMSO com exame toxicológico", "Treinamento de operador de empilhadeira", "Laudo de periculosidade"],
  },
  {
    id: "construcao",
    nome: "Construção",
    frase: "Cada obra é um canteiro novo, com risco novo.",
    riscos: ["Queda de altura", "Soterramento e escavação", "Choque elétrico", "Queda de material", "Máquinas e ferramentas"],
    normas: [
      { nr: "NR-18", assunto: "Segurança na indústria da construção" },
      { nr: "NR-35", assunto: "Trabalho em altura" },
      { nr: "NR-6", assunto: "Equipamentos de proteção individual" },
      { nr: "NR-10", assunto: "Instalações elétricas do canteiro" },
      { nr: "NR-33", assunto: "Espaços confinados" },
    ],
    entregas: ["PGR da obra, como pede a NR-18", "Treinamentos de NR-18 e NR-35", "ASO de quem entra no canteiro", "Acompanhamento técnico da obra"],
  },
];

/* ---------- Treinamentos ---------- */
export interface Treinamento {
  nr: string;
  nome: string;
  paraQuem: string;
  reciclagem?: string;
}

export const TREINAMENTOS: readonly Treinamento[] = [
  { nr: "NR-5", nome: "CIPA", paraQuem: "Membros da CIPA e o representante nomeado, antes da posse." },
  { nr: "NR-6", nome: "Uso de EPI", paraQuem: "Quem usa equipamento de proteção no dia a dia." },
  { nr: "NR-10", nome: "Segurança em eletricidade", paraQuem: "Quem trabalha em instalações elétricas.", reciclagem: "A cada 2 anos" },
  { nr: "NR-11", nome: "Operador de empilhadeira", paraQuem: "Quem opera empilhadeira e equipamentos de carga." },
  { nr: "NR-12", nome: "Máquinas e equipamentos", paraQuem: "Quem opera ou faz manutenção em máquinas." },
  { nr: "NR-18", nome: "Segurança na obra", paraQuem: "Todos os trabalhadores do canteiro." },
  { nr: "NR-20", nome: "Inflamáveis e combustíveis", paraQuem: "Quem trabalha onde há inflamáveis." },
  { nr: "NR-33", nome: "Espaço confinado", paraQuem: "Quem entra, vigia ou supervisiona a entrada.", reciclagem: "Todo ano" },
  { nr: "NR-35", nome: "Trabalho em altura", paraQuem: "Quem trabalha acima de dois metros do chão.", reciclagem: "A cada 2 anos" },
  { nr: "Brigada", nome: "Brigada de incêndio", paraQuem: "Funcionários escolhidos para agir em caso de incêndio." },
  { nr: "Saúde", nome: "Primeiros socorros", paraQuem: "Brigadistas, líderes e quem a empresa indicar." },
];

/* ---------- Prazos ---------- */
export interface Prazo {
  obrigacao: string;
  quando: string;
  base: string;
}

export const PRAZOS: readonly { grupo: string; itens: readonly Prazo[] }[] = [
  {
    grupo: "Quando acontece",
    itens: [
      { obrigacao: "Comunicar acidente de trabalho (CAT)", quando: "Até o primeiro dia útil depois do acidente. Na hora, se houver morte.", base: "eSocial S-2210" },
      { obrigacao: "Enviar o exame ao eSocial", quando: "Até o dia 15 do mês seguinte ao do ASO.", base: "eSocial S-2220" },
      { obrigacao: "Informar a exposição a riscos", quando: "Até o dia 15 do mês seguinte à admissão ou à mudança de função.", base: "eSocial S-2240" },
      { obrigacao: "Exame admissional", quando: "Antes de o funcionário começar a trabalhar.", base: "NR-7" },
    ],
  },
  {
    grupo: "Todo ano",
    itens: [
      { obrigacao: "Eleição da CIPA", quando: "O processo começa 60 dias antes do fim do mandato, que dura um ano.", base: "NR-5" },
      { obrigacao: "Relatório do PCMSO", quando: "Uma vez por ano, feito pelo médico responsável.", base: "NR-7" },
      { obrigacao: "Exame periódico", quando: "Todo ano para quem trabalha exposto a risco. A cada dois anos para os demais.", base: "NR-7" },
      { obrigacao: "Reciclagem de espaço confinado", quando: "Todo ano.", base: "NR-33" },
    ],
  },
  {
    grupo: "A cada dois anos",
    itens: [
      { obrigacao: "Revisão da avaliação de riscos do PGR", quando: "A cada dois anos, ou antes se houver mudança, acidente ou risco novo.", base: "NR-1" },
      { obrigacao: "Reciclagem de eletricidade", quando: "A cada dois anos.", base: "NR-10" },
      { obrigacao: "Reciclagem de trabalho em altura", quando: "A cada dois anos.", base: "NR-35" },
    ],
  },
  {
    grupo: "Quando algo muda",
    itens: [
      { obrigacao: "Atualizar o LTCAT", quando: "Sempre que mudar o ambiente, o processo ou o equipamento.", base: "Previdência" },
      { obrigacao: "Exame de mudança de risco", quando: "Antes de o funcionário assumir a função nova.", base: "NR-7" },
      { obrigacao: "Exame de retorno ao trabalho", quando: "Antes da volta de quem ficou afastado 30 dias ou mais.", base: "NR-7" },
    ],
  },
];

/* ---------- Artigos ---------- */
export interface Artigo {
  slug: string;
  titulo: string;
  resumo: string;
  leitura: string;
  secoes: readonly { titulo: string; paragrafos: readonly string[] }[];
}

export const ARTIGOS: readonly Artigo[] = [
  {
    slug: "pgr-o-que-e-e-quem-precisa",
    titulo: "PGR: o que é e quem precisa",
    resumo: "O documento que substituiu o PPRA, o que ele tem dentro e quando a empresa pequena fica dispensada.",
    leitura: "3 min",
    secoes: [
      {
        titulo: "O que é",
        paragrafos: [
          "O PGR é o Programa de Gerenciamento de Riscos, pedido pela NR-1. Ele substituiu o antigo PPRA em janeiro de 2022.",
          "Ele tem duas partes. O inventário lista os riscos de cada função: ruído, queda, produto químico, postura, máquina. O plano de ação diz o que a empresa vai fazer com cada risco, quem faz e até quando.",
        ],
      },
      {
        titulo: "Quem precisa",
        paragrafos: [
          "Toda empresa com funcionários registrados precisa do PGR. O MEI é dispensado.",
          "Micro e pequenas empresas de grau de risco 1 e 2 também podem ser dispensadas quando não há exposição a agentes físicos, químicos e biológicos. Para isso, a empresa precisa fazer o levantamento e declarar as informações em formato digital. A dispensa do PGR não tira a obrigação dos exames.",
        ],
      },
      {
        titulo: "De quanto em quanto tempo",
        paragrafos: [
          "A avaliação de riscos é revista a cada dois anos. A revisão vem antes quando há mudança de processo, de máquina ou de produto, quando acontece um acidente ou quando aparece um risco novo.",
          "Um PGR parado na gaveta não protege a empresa. O que a fiscalização olha é se o plano de ação está sendo cumprido.",
        ],
      },
    ],
  },
  {
    slug: "os-tres-eventos-de-sst-do-esocial",
    titulo: "Os três eventos de SST do eSocial",
    resumo: "S-2210, S-2220 e S-2240: o que cada um informa, o prazo de cada um e por que eles precisam bater com os laudos.",
    leitura: "3 min",
    secoes: [
      {
        titulo: "S-2210: acidente de trabalho",
        paragrafos: [
          "É a Comunicação de Acidente de Trabalho, a CAT. Deve ser enviada até o primeiro dia útil depois do acidente. Se houver morte, o envio é imediato.",
        ],
      },
      {
        titulo: "S-2220: saúde do trabalhador",
        paragrafos: [
          "Leva ao governo os dados de cada ASO: o tipo de exame, a data, o resultado e o médico responsável. O prazo é o dia 15 do mês seguinte ao da emissão do atestado.",
        ],
      },
      {
        titulo: "S-2240: exposição a riscos",
        paragrafos: [
          "Informa a que agentes nocivos cada funcionário está exposto e quais proteções a empresa usa. O prazo é o dia 15 do mês seguinte à admissão ou à mudança de função.",
          "É com esse evento que se forma o PPP eletrônico, que substituiu o PPP em papel em janeiro de 2023.",
        ],
      },
      {
        titulo: "Onde as empresas erram",
        paragrafos: [
          "O erro mais comum é enviar ao eSocial uma informação diferente da que está no PGR, no LTCAT e no PCMSO. Os três eventos saem desses documentos, então eles precisam contar a mesma história.",
        ],
      },
    ],
  },
  {
    slug: "eleicao-da-cipa-passo-a-passo",
    titulo: "Eleição da CIPA: o passo a passo da NR-5",
    resumo: "Do edital à posse: os prazos, o voto secreto e o que a empresa precisa guardar.",
    leitura: "3 min",
    secoes: [
      {
        titulo: "Quem precisa eleger",
        paragrafos: [
          "A NR-5 define o tamanho da CIPA pelo número de funcionários e pelo grau de risco da atividade. Quem fica abaixo do mínimo não faz eleição, mas nomeia um representante treinado.",
        ],
      },
      {
        titulo: "Os prazos",
        paragrafos: [
          "O mandato dura um ano. A empresa convoca a eleição pelo menos 60 dias antes do fim do mandato e abre as inscrições por pelo menos 15 dias.",
          "A votação acontece pelo menos 30 dias antes do fim do mandato. Os eleitos fazem o treinamento antes da posse.",
        ],
      },
      {
        titulo: "As regras do voto",
        paragrafos: [
          "O voto é secreto e cada funcionário vota uma vez. Mais da metade dos funcionários precisa participar para a apuração acontecer. Em caso de empate, vence quem tem mais tempo de serviço na empresa.",
          "A empresa guarda os documentos da eleição: edital, inscrições, lista de quem votou e ata.",
        ],
      },
      {
        titulo: "Sem urna e sem papel",
        paragrafos: [
          "A KeroSeg conduz a eleição pelo celular: a empresa manda um link, cada funcionário vota com voto secreto e o RH acompanha quem falta votar.",
        ],
      },
    ],
  },
];
