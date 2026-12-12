/**
 * Status da eleição: vem do relógio, comparado com início e fim.
 * No sistema real quem decide se aceita voto é o banco (`now()`), nunca o celular;
 * esta função serve só para mostrar o estado na tela.
 */
export type StatusEleicao = "agendada" | "aberta" | "encerrada";

export function statusEleicao(inicio: Date, fim: Date, agora: Date = new Date()): StatusEleicao {
  if (agora < inicio) return "agendada";
  if (agora <= fim) return "aberta";
  return "encerrada";
}

export const ROTULO_STATUS = {
  agendada: "Agendada",
  aberta: "Votação aberta",
  encerrada: "Encerrada",
} as const satisfies Record<StatusEleicao, string>;

/** Quanto do período já passou, de 0 a 1. Só para desenhar a linha do tempo na tela. */
export function fracaoDoPeriodo(inicio: string, fim: string, agora: number = Date.now()): number {
  const a = Date.parse(inicio);
  const b = Date.parse(fim);
  if (!(b > a)) return 0;
  return Math.min(1, Math.max(0, (agora - a) / (b - a)));
}
