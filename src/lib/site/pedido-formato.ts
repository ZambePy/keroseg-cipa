import { z } from "zod";

/*
 * Formato dos pedidos que chegam pelos formulários do site (orçamento, turma de
 * treinamento e parceria). Sem dependência de servidor, para valer também nos testes.
 */
export const ORIGENS = {
  orcamento: "Pedido de orçamento",
  treinamento: "Pedido de turma de treinamento",
  parceria: "Contabilidade parceira",
} as const;
export type Origem = keyof typeof ORIGENS;

const texto = (max: number) => z.string().trim().max(max);

export const esquemaPedido = z.object({
  origem: z.enum(["orcamento", "treinamento", "parceria"]),
  nome: texto(120).min(1),
  telefone: texto(30).refine((v) => v.replace(/\D/g, "").length >= 10),
  /** Os outros campos do formulário, na ordem em que aparecem na tela. */
  campos: z.array(z.object({ rotulo: texto(60).min(1), valor: texto(2000) })).max(12),
});
export type Pedido = z.infer<typeof esquemaPedido>;

export interface PedidoGuardado extends Pedido {
  id: string;
  /** Data e hora em ISO (UTC). */
  recebidoEm: string;
}

/** E-mail de aviso para a KeroSeg, em texto puro (nada do visitante vira HTML). */
export function montarEmail(pedido: PedidoGuardado): { assunto: string; texto: string } {
  const quando = new Date(pedido.recebidoEm).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" });
  const linhas = [
    `${ORIGENS[pedido.origem]} pelo site, em ${quando}.`,
    "",
    `Nome: ${pedido.nome}`,
    `Telefone: ${pedido.telefone}`,
    ...pedido.campos.filter((c) => c.valor).map((c) => `${c.rotulo}: ${c.valor}`),
    "",
    `WhatsApp: https://wa.me/55${pedido.telefone.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "")}`,
  ];
  return { assunto: `${ORIGENS[pedido.origem]}: ${pedido.nome}`, texto: linhas.join("\n") };
}
