import { dataHoraCurta } from "@/lib/formatar";
import type { Eleicao } from "@/lib/dados/tipos";
import type { StatusEleicao } from "@/lib/eleicao";
import { iniciais } from "@/lib/utils";
import { Logo } from "@/components/marca/logo";
import { StatusEleicaoBadge } from "@/components/status-eleicao";

/*
 * Topo da tela do eleitor: marca da KeroSeg pequena, empresa cliente em destaque,
 * status e período. Um cartão só, para o celular.
 */
export function CabecalhoEleicao({ empresa, eleicao, estado }: { empresa: string; eleicao: Eleicao; estado: StatusEleicao }) {
  const linha =
    estado === "agendada"
      ? `Começa em ${dataHoraCurta(eleicao.inicio)}`
      : estado === "aberta"
        ? `Aberta até ${dataHoraCurta(eleicao.fim)}`
        : `Encerrada em ${dataHoraCurta(eleicao.fim)}`;

  return (
    <header className="grid gap-4">
      <div className="flex items-center justify-between">
        <Logo altura={26} prioridade />
        <StatusEleicaoBadge status={estado} />
      </div>
      <div className="flex items-center gap-3 rounded-2xl bg-surface p-3 shadow-card dark:ring-1 dark:ring-border">
        <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand font-display text-sm font-bold text-brand-foreground">
          {iniciais(empresa)}
        </span>
        <div className="grid min-w-0 leading-tight">
          <p className="truncate text-base font-bold">{empresa}</p>
          <p className="text-sm text-muted">Eleição da CIPA · {linha}</p>
        </div>
      </div>
    </header>
  );
}
