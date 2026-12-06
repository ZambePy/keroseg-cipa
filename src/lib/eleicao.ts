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
