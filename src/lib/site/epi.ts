/*
 * "Equipe o trabalhador": o visitante escolhe os EPIs para cada serviço e o site responde na hora.
 * CONTEÚDO NORMATIVO (NR-6 e afins) escrito pelo desenvolvedor, com os EPIs típicos de cada
 * atividade: a KeroSeg precisa revisar antes de publicar. O EPI certo sai sempre do PGR da empresa.
 */

export type EpiId = "capacete" | "oculos" | "mascara" | "luvas" | "avental" | "cinto" | "colete" | "botina" | "auricular" | "respirador";

/** precisa: essencial para o serviço. depende: só em algumas situações. nao: não é para este serviço. */
export type Veredito = "precisa" | "depende" | "nao";

export const EPIS: Array<{ id: EpiId; nome: string; cor: string }> = [
  { id: "capacete", nome: "Capacete", cor: "#fca405" },
  { id: "oculos", nome: "Óculos de proteção", cor: "#9fd3ff" },
  { id: "mascara", nome: "Máscara de solda", cor: "#3b4658" },
  { id: "luvas", nome: "Luvas", cor: "#c77d2e" },
  { id: "avental", nome: "Avental de raspa", cor: "#8a5a2b" },
  { id: "cinto", nome: "Cinto com talabarte", cor: "#ff6b2c" },
  { id: "colete", nome: "Colete refletivo", cor: "#b6e31a" },
  { id: "botina", nome: "Botina de segurança", cor: "#5a4330" },
  { id: "auricular", nome: "Protetor auricular", cor: "#e5484d" },
  { id: "respirador", nome: "Respirador", cor: "#d9dee6" },
];

export interface ServicoEpi {
  id: string;
  nome: string;
  cena: string;
  /** Nome mais específico de um EPI neste serviço (ex.: "Luvas isolantes"). */
  nomes?: Partial<Record<EpiId, string>>;
  itens: Record<EpiId, { veredito: Veredito; porque: string }>;
}

export const SERVICOS_EPI: ServicoEpi[] = [
  {
    id: "solda",
    nome: "Soldador",
    cena: "Vai soldar uma estrutura metálica na oficina.",
    nomes: { luvas: "Luvas de raspa" },
    itens: {
      mascara: { veredito: "precisa", porque: "Protege olhos e rosto da luz do arco e dos respingos." },
      luvas: { veredito: "precisa", porque: "Couro grosso: aguenta calor e respingo de metal." },
      avental: { veredito: "precisa", porque: "Protege o tronco das fagulhas e do calor." },
      botina: { veredito: "precisa", porque: "Protege os pés de peças e respingos que caem." },
      oculos: { veredito: "depende", porque: "Vai por baixo da máscara, para a hora de limpar a solda." },
      capacete: { veredito: "depende", porque: "Só se houver risco de algo cair de cima na área." },
      cinto: { veredito: "nao", porque: "É para trabalho em altura. No chão da oficina, não." },
      colete: { veredito: "nao", porque: "Tecido sintético perto de fagulha pega fogo. Aqui atrapalha." },
      respirador: { veredito: "depende", porque: "Quando o fumo da solda não é puxado por exaustão." },
      auricular: { veredito: "depende", porque: "Se a oficina for barulhenta ou houver esmerilhamento." },
    },
  },
  {
    id: "eletrica",
    nome: "Eletricista",
    cena: "Vai fazer manutenção num quadro elétrico.",
    nomes: { luvas: "Luvas isolantes", capacete: "Capacete para eletricista" },
    itens: {
      capacete: { veredito: "precisa", porque: "O modelo para eletricista isola a cabeça do choque." },
      oculos: { veredito: "precisa", porque: "Protege os olhos de faíscas e do arco elétrico." },
      luvas: { veredito: "precisa", porque: "A borracha isolante é a barreira entre a mão e a corrente." },
      botina: { veredito: "precisa", porque: "Sem partes de metal, isola o corpo do chão." },
      cinto: { veredito: "depende", porque: "Só se o serviço for em altura, como em poste ou escada alta." },
      colete: { veredito: "depende", porque: "Só em via pública ou onde passam veículos." },
      mascara: { veredito: "nao", porque: "É para soldar. Aqui escurece a visão sem proteger do choque." },
      avental: { veredito: "nao", porque: "Couro não isola eletricidade. Não é para este serviço." },
      auricular: { veredito: "depende", porque: "Só se o quadro ficar em área com máquinas barulhentas." },
      respirador: { veredito: "nao", porque: "Não há poeira nem fumo neste serviço." },
    },
  },
  {
    id: "altura",
    nome: "Trabalho em altura",
    cena: "Vai montar uma estrutura a seis metros do chão.",
    nomes: { capacete: "Capacete com jugular", cinto: "Cinto paraquedista com talabarte", luvas: "Luvas de vaqueta" },
    itens: {
      cinto: { veredito: "precisa", porque: "Preso a um ponto de ancoragem, é o que segura a queda." },
      capacete: { veredito: "precisa", porque: "A jugular mantém o capacete na cabeça se a pessoa escorregar." },
      botina: { veredito: "precisa", porque: "Solado que não escorrega em estrutura e escada." },
      luvas: { veredito: "precisa", porque: "Firmeza para segurar e proteção contra cortes." },
      oculos: { veredito: "depende", porque: "Quando há poeira, corte ou furação durante a montagem." },
      colete: { veredito: "depende", porque: "Em obra com máquinas e veículos circulando embaixo." },
      mascara: { veredito: "nao", porque: "Só se houver solda. Sem isso, tira a visão em altura." },
      avental: { veredito: "nao", porque: "Pesa e prende o movimento. Não é para este serviço." },
      auricular: { veredito: "depende", porque: "Se houver ferramenta barulhenta, como parafusadeira de impacto." },
      respirador: { veredito: "nao", porque: "Sem poeira nem fumo, só atrapalha a respiração no esforço." },
    },
  },
  {
    id: "empilhadeira",
    nome: "Operador de empilhadeira",
    cena: "Vai movimentar paletes no galpão.",
    nomes: { luvas: "Luvas de vaqueta" },
    itens: {
      botina: { veredito: "precisa", porque: "Biqueira protege os pés de cargas e da própria máquina." },
      colete: { veredito: "precisa", porque: "Faz o operador ser visto ao descer no corredor de máquinas." },
      capacete: { veredito: "precisa", porque: "Protege de cargas e objetos que caem das prateleiras." },
      auricular: { veredito: "depende", porque: "Em galpão barulhento ou com máquina a combustão." },
      luvas: { veredito: "depende", porque: "Para mexer em paletes e cargas com farpas ou cantos vivos." },
      oculos: { veredito: "depende", porque: "Onde há poeira ou respingo, como na troca de bateria." },
      cinto: { veredito: "nao", porque: "O que segura o operador é o cinto do próprio assento, não o talabarte." },
      mascara: { veredito: "nao", porque: "É para soldar. Aqui tira a visão de quem dirige." },
      avental: { veredito: "nao", porque: "Não há calor nem fagulha neste serviço." },
      respirador: { veredito: "nao", porque: "Só em área com poeira ou vapores, o que não é o caso." },
    },
  },
  {
    id: "obra",
    nome: "Pedreiro",
    cena: "Vai cortar blocos e levantar uma parede na obra.",
    nomes: { luvas: "Luvas de proteção", respirador: "Respirador contra poeira" },
    itens: {
      capacete: { veredito: "precisa", porque: "Em obra, sempre pode cair algo de cima." },
      botina: { veredito: "precisa", porque: "Protege de pregos, entulho e queda de materiais." },
      luvas: { veredito: "precisa", porque: "Cimento e blocos machucam e ressecam a pele." },
      oculos: { veredito: "precisa", porque: "Corte de bloco solta lasca e poeira nos olhos." },
      respirador: { veredito: "depende", porque: "No corte a seco e na mistura, que levantam poeira." },
      auricular: { veredito: "depende", porque: "Ao usar serra, betoneira ou martelete." },
      cinto: { veredito: "depende", porque: "Em andaime ou perto de borda, acima de dois metros." },
      colete: { veredito: "depende", porque: "Em obra com caminhões e máquinas circulando." },
      mascara: { veredito: "nao", porque: "É para soldar. Não protege da poeira." },
      avental: { veredito: "nao", porque: "É para calor e fagulha. Não é para este serviço." },
    },
  },
  {
    id: "confinado",
    nome: "Espaço confinado",
    cena: "Vai entrar num tanque para fazer a limpeza.",
    nomes: { cinto: "Cinto com linha de resgate", respirador: "Respirador com ar adequado", luvas: "Luvas de proteção" },
    itens: {
      cinto: { veredito: "precisa", porque: "A linha presa ao cinto permite tirar a pessoa sem ninguém entrar." },
      capacete: { veredito: "precisa", porque: "Espaço apertado: a cabeça bate em estrutura o tempo todo." },
      respirador: { veredito: "precisa", porque: "O ar lá dentro pode faltar ou ter gás. O tipo sai da medição." },
      botina: { veredito: "precisa", porque: "Piso molhado e irregular dentro do tanque." },
      luvas: { veredito: "precisa", porque: "Protege de resíduos e produtos de limpeza." },
      oculos: { veredito: "depende", porque: "Quando há respingo de produto químico." },
      auricular: { veredito: "depende", porque: "O som de ferramentas aumenta muito dentro do tanque." },
      colete: { veredito: "nao", porque: "Enrosca em bocas de visita e não ajuda lá dentro." },
      mascara: { veredito: "nao", porque: "É para soldar, e solda em tanque exige outra liberação." },
      avental: { veredito: "nao", porque: "Prende o movimento e dificulta o resgate." },
    },
  },
];
