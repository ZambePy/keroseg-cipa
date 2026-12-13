import type { Curso } from "./tipos";

/*
 * Catálogo de demonstração. CONTEÚDO NORMATIVO escrito pelo desenvolvedor (carga horária,
 * prazo de reciclagem, conteúdo programático e perguntas): a KeroSeg precisa revisar e
 * trocar pelo material dela antes de usar com cliente.
 */
const GERAL = [
  { pergunta: "Ao notar uma condição de risco no trabalho, o certo é:", opcoes: ["Continuar e avisar no fim do turno", "Parar e avisar o responsável", "Resolver sozinho, sem avisar", "Esperar alguém reclamar"], certa: 1 },
  { pergunta: "O equipamento de proteção individual deve ser:", opcoes: ["Usado só quando há fiscalização", "Emprestado entre colegas", "Inspecionado antes do uso e usado durante todo o serviço", "Guardado para não gastar"], certa: 2 },
  { pergunta: "Quem pode fazer uma atividade de risco?", opcoes: ["Qualquer pessoa com experiência", "Quem foi treinado e autorizado pela empresa", "Quem for mais rápido", "Só o encarregado"], certa: 1 },
  { pergunta: "Um EPI danificado deve ser:", opcoes: ["Usado até acabar", "Consertado com fita", "Trocado antes de voltar ao serviço", "Usado só em serviços curtos"], certa: 2 },
  { pergunta: "Em caso de acidente, a primeira atitude é:", opcoes: ["Chamar ajuda e seguir o procedimento de emergência", "Tirar fotos", "Mover a vítima sem avaliar", "Voltar ao trabalho"], certa: 0 },
];

export const CURSOS: Curso[] = [
  {
    id: "nr35",
    norma: "NR-35",
    nome: "Trabalho em altura",
    cargaHoras: 8,
    validadeMeses: 24,
    conteudo: [
      "Normas e regulamentos aplicáveis ao trabalho em altura",
      "Análise de risco e condições impeditivas",
      "Riscos potenciais e medidas de prevenção e controle",
      "Sistemas, equipamentos e procedimentos de proteção coletiva",
      "EPI para trabalho em altura: seleção, inspeção, conservação e limitação de uso",
      "Acidentes típicos em trabalhos em altura",
      "Condutas em emergência, noções de resgate e de primeiros socorros",
    ],
    questoes: [
      { pergunta: "Trabalho em altura é a atividade feita acima de:", opcoes: ["1 metro do nível inferior", "2 metros do nível inferior, com risco de queda", "5 metros do nível inferior", "Qualquer altura, só em andaime"], certa: 1 },
      { pergunta: "Antes de subir, o cinto e o talabarte devem ser:", opcoes: ["Inspecionados por quem vai usar", "Usados como estão, se forem novos", "Conferidos uma vez por ano", "Trocados com o colega"], certa: 0 },
      { pergunta: "Onde se prende o talabarte?", opcoes: ["Na tubulação mais próxima", "No próprio andaime móvel", "No ponto de ancoragem definido para o serviço", "No cinto do colega"], certa: 2 },
      { pergunta: "Começou a chover e ventar forte durante o serviço. O que fazer?", opcoes: ["Terminar rápido", "Parar, descer com segurança e avisar o responsável", "Continuar com mais cuidado", "Tirar o cinto para se mover melhor"], certa: 1 },
      { pergunta: "Quem pode trabalhar em altura?", opcoes: ["Quem não tem medo de altura", "Qualquer funcionário da obra", "Quem tem mais tempo de casa", "Quem foi capacitado, está apto no exame médico e foi autorizado"], certa: 3 },
    ],
  },
  {
    id: "nr5",
    norma: "NR-5",
    nome: "Formação de membros da CIPA",
    cargaHoras: 8,
    validadeMeses: 12,
    conteudo: [
      "Estudo do ambiente e das condições de trabalho e dos riscos do processo produtivo",
      "Noções sobre acidentes e doenças relacionadas ao trabalho",
      "Metodologia de investigação e análise de acidentes",
      "Princípios gerais de higiene do trabalho e medidas de prevenção",
      "Noções sobre a legislação trabalhista e previdenciária de segurança e saúde",
      "Prevenção e combate ao assédio e a outras formas de violência no trabalho",
      "Organização da CIPA e outros assuntos para o exercício das atribuições",
    ],
    questoes: [
      { pergunta: "Para que serve a CIPA?", opcoes: ["Para punir quem se acidenta", "Para prevenir acidentes e doenças do trabalho", "Para definir salários", "Para substituir o técnico de segurança"], certa: 1 },
      { pergunta: "Quem escolhe os representantes dos empregados na CIPA?", opcoes: ["O dono da empresa", "O sindicato", "Os próprios empregados, por voto secreto", "A KeroSeg"], certa: 2 },
      { pergunta: "Depois de um acidente, o papel da CIPA é:", opcoes: ["Achar um culpado", "Ajudar a investigar as causas e propor medidas", "Guardar segredo", "Demitir o envolvido"], certa: 1 },
      { pergunta: "O mapa de riscos mostra:", opcoes: ["Os riscos de cada área da empresa", "A rota dos caminhões", "A escala de férias", "Os salários por setor"], certa: 0 },
      { pergunta: "Um cipeiro viu uma condição de risco. O que ele faz?", opcoes: ["Espera a próxima eleição", "Registra e leva à reunião da CIPA e ao responsável", "Ignora, se não for do setor dele", "Resolve sem avisar ninguém"], certa: 1 },
    ],
  },
  { id: "nr10", norma: "NR-10", nome: "Segurança em instalações e serviços em eletricidade", cargaHoras: 40, validadeMeses: 24, conteudo: ["Riscos em instalações e serviços com eletricidade", "Medidas de controle do risco elétrico", "Equipamentos de proteção coletiva e individual", "Rotinas de trabalho e procedimentos", "Proteção e combate a incêndios", "Primeiros socorros"], questoes: GERAL },
  { id: "brigada", norma: "NR-23", nome: "Brigada de incêndio", cargaHoras: 8, validadeMeses: 12, conteudo: ["Teoria do fogo e classes de incêndio", "Prevenção e métodos de extinção", "Uso de extintores e hidrantes", "Abandono de área", "Primeiros socorros"], questoes: GERAL },
  { id: "nr11", norma: "NR-11", nome: "Operador de empilhadeira", cargaHoras: 16, validadeMeses: 12, conteudo: ["Legislação e responsabilidades do operador", "Inspeção diária do equipamento", "Estabilidade e capacidade de carga", "Operação segura e circulação", "Abastecimento e troca de bateria"], questoes: GERAL },
];
