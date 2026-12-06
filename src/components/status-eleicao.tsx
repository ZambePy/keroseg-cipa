import { Badge } from "@/components/ui/badge";
import { ROTULO_STATUS, type StatusEleicao } from "@/lib/eleicao";

const VARIANTE = {
  agendada: "warning",
  aberta: "success",
  encerrada: "neutral",
} as const satisfies Record<StatusEleicao, "warning" | "success" | "neutral">;

/** Selo do status da eleição, com um ponto de cor (não depende só da cor: tem texto). */
export function StatusEleicaoBadge({ status }: { status: StatusEleicao }) {
  return (
    <Badge variant={VARIANTE[status]}>
      <span aria-hidden className="size-2 rounded-full bg-current" />
      {ROTULO_STATUS[status]}
    </Badge>
  );
}
