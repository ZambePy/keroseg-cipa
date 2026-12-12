/*
 * Diagnóstico rápido do site: a partir de quatro respostas, lista o que a empresa
 * provavelmente precisa em SST. É uma indicação inicial, não um laudo: o texto da tela
 * avisa que o diagnóstico certo sai da visita técnica.
 */
export const RAMOS = [
  { id: "industria", rotulo: "Indústria" },
  { id: "transporte", rotulo: "Transporte e logística" },
  { id: "construcao", rotulo: "Construção" },
  { id: "comercio", rotulo: "Comércio ou serviços" },
  { id: "outro", rotulo: "Outro" },
] as const;
export type Ramo = (typeof RAMOS)[number]["id"];

export const FAIXAS = ["Até 20", "21 a 50", "51 a 100", "101 a 500", "Mais de 500"] as const;
export type Faixa = (typeof FAIXAS)[number];

export const RISCOS = [
  { id: "altura", rotulo: "Trabalho em altura" },
  { id: "eletricidade", rotulo: "Eletricidade" },
  { id: "maquinas", rotulo: "Máquinas e equipamentos" },
  { id: "inflamaveis", rotulo: "Inflamáveis ou combustíveis" },
  { id: "confinado", rotulo: "Espaço confinado" },
  { id: "ruido", rotulo: "Ruído alto" },
  { id: "empilhadeira", rotulo: "Empilhadeira ou carga" },
] as const;
export type Risco = (typeof RISCOS)[number]["id"];

export const ESOCIAL = [
  { id: "sim", rotulo: "Sim" },
  { id: "nao", rotulo: "Não" },
  { id: "nao-sei", rotulo: "Não sei" },
] as const;
export type Esocial = (typeof ESOCIAL)[number]["id"];

export const GRUPOS = ["Documentos", "Saúde", "Comissão", "Treinamentos"] as const;
export type Grupo = (typeof GRUPOS)[number];

export interface ItemDiagnostico {
  grupo: Grupo;
  titulo: string;
  motivo: string;
}

export interface Respostas {
  ramo: Ramo;
  faixa: Faixa;
  riscos: readonly Risco[];
  esocial: Esocial | null;
}

const TREINAMENTOS: Record<Risco, ItemDiagnostico | null> = {
  altura: { grupo: "Treinamentos", titulo: "NR-35: trabalho em altura", motivo: "Para quem trabalha acima de dois metros do chão." },
  eletricidade: { grupo: "Treinamentos", titulo: "NR-10: eletricidade", motivo: "Para quem mexe em instalações elétricas." },
  maquinas: { grupo: "Treinamentos", titulo: "NR-12: máquinas e equipamentos", motivo: "Para quem opera ou faz manutenção em máquinas." },
  inflamaveis: { grupo: "Treinamentos", titulo: "NR-20: inflamáveis e combustíveis", motivo: "Para quem trabalha onde há inflamáveis." },
  confinado: { grupo: "Treinamentos", titulo: "NR-33: espaço confinado", motivo: "Para quem entra, vigia ou supervisiona a entrada." },
  empilhadeira: { grupo: "Treinamentos", titulo: "NR-11: movimentação de carga", motivo: "Para operadores de empilhadeira e equipamentos de carga." },
  ruido: null,
};

export function diagnosticar({ ramo, faixa, riscos, esocial }: Respostas): ItemDiagnostico[] {
  const itens: ItemDiagnostico[] = [];

  itens.push({
    grupo: "Documentos",
    titulo: "PGR (Programa de Gerenciamento de Riscos)",
    motivo:
      ramo === "construcao"
        ? "Obrigatório pela NR-1; na obra, segue também a NR-18."
        : "Obrigatório pela NR-1. Micro e pequenas empresas de baixo risco podem ser dispensadas; a KeroSeg confirma o seu caso.",
  });
  itens.push({
    grupo: "Documentos",
    titulo: "LTCAT e PPP",
    motivo: riscos.includes("ruido")
      ? "Mede o ruído e os outros agentes nocivos. É a base do PPP e da aposentadoria especial."
      : "Registra a que cada funcionário está exposto. É a base do PPP e do que vai ao eSocial.",
  });
  itens.push({
    grupo: "Documentos",
    titulo: "Eventos de SST no eSocial",
    motivo:
      esocial === "sim"
        ? "Você já envia: a KeroSeg confere se os eventos batem com os laudos."
        : "Acidentes (S-2210), exames (S-2220) e exposição a riscos (S-2240) precisam ser enviados no prazo.",
  });
  itens.push({ grupo: "Documentos", titulo: "Avaliação ergonômica (NR-17)", motivo: "Vale para todos os postos de trabalho, inclusive o escritório." });

  itens.push({ grupo: "Saúde", titulo: "PCMSO e ASO", motivo: "Exames na admissão, periódicos e na demissão, definidos pelo médico do trabalho (NR-7)." });
  if (riscos.includes("ruido")) {
    itens.push({ grupo: "Saúde", titulo: "Audiometria", motivo: "Acompanha a audição de quem trabalha exposto a ruído." });
  }
  if (ramo === "transporte") {
    itens.push({ grupo: "Saúde", titulo: "Exame toxicológico", motivo: "Exigido para motoristas profissionais das categorias C, D e E." });
  }

  itens.push(
    faixa === "Até 20"
      ? { grupo: "Comissão", titulo: "Representante da NR-5", motivo: "Empresas pequenas não elegem CIPA, mas nomeiam um representante treinado." }
      : faixa === "21 a 50" || faixa === "51 a 100"
        ? { grupo: "Comissão", titulo: "CIPA, conforme o grau de risco", motivo: "Dependendo da atividade, a sua empresa já precisa eleger a CIPA todo ano." }
        : { grupo: "Comissão", titulo: "CIPA eleita todo ano", motivo: "Com esse número de funcionários, a eleição da CIPA é obrigatória (NR-5)." },
  );

  if (ramo === "construcao") {
    itens.push({ grupo: "Treinamentos", titulo: "NR-18: segurança na obra", motivo: "Para todos os trabalhadores da obra, antes de começar." });
  }
  for (const risco of RISCOS) {
    const item = TREINAMENTOS[risco.id];
    if (item && riscos.includes(risco.id)) itens.push(item);
  }
  return itens;
}

/** Texto do diagnóstico para seguir junto no pedido de orçamento. */
export function resumoDiagnostico(respostas: Respostas): string {
  const rotulo = <T extends { id: string; rotulo: string }>(lista: readonly T[], id: string) => lista.find((i) => i.id === id)?.rotulo ?? id;
  const riscos = respostas.riscos.map((r) => rotulo(RISCOS, r)).join(", ") || "nenhum marcado";
  const linhas = [
    `Diagnóstico pelo site: ${rotulo(RAMOS, respostas.ramo)}, ${respostas.faixa.toLowerCase()} funcionários.`,
    `Riscos: ${riscos}.`,
    respostas.esocial ? `Envia SST ao eSocial: ${rotulo(ESOCIAL, respostas.esocial).toLowerCase()}.` : "",
    `Indicado: ${diagnosticar(respostas)
      .map((i) => i.titulo)
      .join("; ")}.`,
  ];
  return linhas.filter(Boolean).join("\n");
}
