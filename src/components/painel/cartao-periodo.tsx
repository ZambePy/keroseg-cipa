import { CalendarClock } from "lucide-react";
import type { Eleicao } from "@/lib/dados/tipos";
import type { StatusEleicao } from "@/lib/eleicao";
import { dataHoraLonga, relativo } from "@/lib/formatar";
import { Bloco } from "@/components/shell/bloco";
import { IconeEstado } from "@/components/icone-estado";
import { StatusEleicaoBadge } from "@/components/status-eleicao";

/** Status + período da eleição. Mesmo bloco no RH e na KeroSeg. */
export function CartaoPeriodo({ eleicao, estado, className }: { eleicao: Eleicao; estado: StatusEleicao; className?: string }) {
  const proximo =
    estado === "agendada" ? `Começa ${relativo(eleicao.inicio)}` : estado === "aberta" ? `Encerra ${relativo(eleicao.fim)}` : `Encerrada ${relativo(eleicao.fim)}`;

  return (
    <Bloco className={className}>
      <div className="flex items-start justify-between gap-3">
        <IconeEstado status={estado} />
        <StatusEleicaoBadge status={estado} />
      </div>
      <p className="mt-5 font-display text-2xl font-bold leading-tight">{proximo}</p>
      <dl className="mt-4 grid gap-2 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="flex items-center gap-1.5 text-muted">
            <CalendarClock aria-hidden className="size-4" strokeWidth={1.75} /> Início
          </dt>
          <dd className="font-semibold tabular">{dataHoraLonga(eleicao.inicio)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="pl-[22px] text-muted">Fim</dt>
          <dd className="font-semibold tabular">{dataHoraLonga(eleicao.fim)}</dd>
        </div>
      </dl>
    </Bloco>
  );
}
