/*
 * Textos do painel da empresa: o roteiro da eleição da CIPA e as dúvidas do RH.
 * CONTEÚDO NORMATIVO (NR-5) escrito pelo desenvolvedor: a KeroSeg precisa revisar
 * prazos e termos antes de publicar.
 */

export interface PassoEleicao {
  id: string;
  titulo: string;
  detalhe: string;
  /** Quem resolve: a empresa, a KeroSeg ou a própria plataforma. */
  quem: "empresa" | "keroseg" | "plataforma";
}

export interface FaseEleicao {
  id: "antes" | "durante" | "depois";
  titulo: string;
  resumo: string;
  passos: PassoEleicao[];
}

export const FASES: FaseEleicao[] = [
  {
    id: "antes",
    titulo: "Antes da votação",
    resumo: "Convocar, abrir inscrições e cadastrar as pessoas.",
    passos: [
      { id: "edital", quem: "empresa", titulo: "Publicar o edital de convocação", detalhe: "Em local que todos vejam ou por meio eletrônico. A NR-5 pede a convocação pelo menos 60 dias antes do fim do mandato atual." },
      { id: "sindicato", quem: "empresa", titulo: "Avisar o sindicato da categoria", detalhe: "Comunique o início do processo eleitoral ao sindicato da categoria preponderante." },
      { id: "inscricoes", quem: "empresa", titulo: "Abrir as inscrições por 15 dias", detalhe: "Qualquer funcionário pode se inscrever. Entregue um comprovante a cada inscrito." },
      { id: "inscritos", quem: "empresa", titulo: "Divulgar a lista de inscritos", detalhe: "Publique os nomes dos candidatos antes da votação." },
      { id: "cadastro", quem: "keroseg", titulo: "Enviar funcionários e candidatos à KeroSeg", detalhe: "A KeroSeg cadastra as pessoas, os candidatos e o período da votação na plataforma." },
    ],
  },
  {
    id: "durante",
    titulo: "Durante a votação",
    resumo: "Divulgar o link e acompanhar quem falta.",
    passos: [
      { id: "link", quem: "empresa", titulo: "Mandar o link e colar o QR code", detalhe: "Envie o convite no grupo da empresa e imprima o cartaz para o mural, o refeitório e o relógio de ponto." },
      { id: "turnos", quem: "empresa", titulo: "Garantir que todos os turnos votem", detalhe: "A votação acontece em dia normal de trabalho. Quem não tem celular pode usar um aparelho da empresa, sozinho." },
      { id: "lembrete", quem: "empresa", titulo: "Lembrar quem ainda não votou", detalhe: "A visão geral mostra quem falta, por setor. O voto de cada um continua secreto." },
      { id: "prazo", quem: "plataforma", titulo: "Encerrar no prazo", detalhe: "A plataforma fecha a votação sozinha na data e hora combinadas. Ninguém vê parcial antes disso." },
    ],
  },
  {
    id: "depois",
    titulo: "Depois da votação",
    resumo: "Conferir o resultado, registrar a ata e dar posse.",
    passos: [
      { id: "apuracao", quem: "plataforma", titulo: "Apurar os votos", detalhe: "O resultado sai para todos quando o prazo acaba, com titulares, suplentes e desempate por tempo de serviço." },
      { id: "ata", quem: "empresa", titulo: "Registrar a ata da eleição", detalhe: "A comissão eleitoral confere o resultado e assina a ata. A KeroSeg ajuda com o modelo." },
      { id: "treinamento", quem: "keroseg", titulo: "Treinar os membros da CIPA", detalhe: "Os eleitos e os indicados fazem o treinamento da NR-5 antes da posse." },
      { id: "posse", quem: "empresa", titulo: "Dar posse à nova CIPA", detalhe: "No primeiro dia útil depois do fim do mandato anterior, com ata de posse." },
      { id: "guarda", quem: "empresa", titulo: "Guardar os documentos por 5 anos", detalhe: "Edital, inscrições, atas e o resultado ficam à disposição da fiscalização." },
    ],
  },
];

export const ROTULO_QUEM = { empresa: "Sua empresa", keroseg: "KeroSeg", plataforma: "A plataforma faz" } as const;

export const DUVIDAS_RH = [
  { p: "Consigo ver em quem cada pessoa votou?", r: "Não. Nem a sua empresa, nem a KeroSeg. O sistema guarda quem votou e os votos em lugares separados, sem ligação entre eles." },
  { p: "Posso ver quem está ganhando durante a votação?", r: "Não. Antes do fim do prazo não existe contagem para ninguém. O resultado aparece para todos quando a votação encerra." },
  { p: "Um funcionário não consegue entrar. O que faço?", r: "Ele entra com o CPF e a data de nascimento do cadastro. Se os dados estiverem errados, fale com a KeroSeg para corrigir. Depois de cinco tentativas erradas, o CPF fica bloqueado por 15 minutos." },
  { p: "Alguém pode votar duas vezes?", r: "Não. Depois do primeiro voto, o sistema avisa que a pessoa já votou." },
  { p: "E quem não tem celular?", r: "Pode votar em qualquer aparelho com internet, como um computador ou tablet da empresa, desde que vote sozinho." },
  { p: "Dá para mudar o prazo ou os candidatos?", r: "Só antes de a votação abrir, e quem altera é a KeroSeg. Depois que abre, período e candidatos ficam travados." },
  { p: "A participação ficou baixa. E agora?", r: "A NR-5 tem regras de participação mínima. O painel mostra a marca da metade dos funcionários; a KeroSeg avalia o caso e orienta o que fazer." },
] as const;
