import type { Resultado } from "@/lib/dados/tipos";
import { cn, iniciais } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Bloco, NumeroGrande, Rotulo } from "@/components/shell/bloco";

/*
 * Resultado da eleição: três números e a lista por candidato com barras.
 * Mesmo componente para o eleitor, o RH e a KeroSeg; só existe depois do fim.
 */
export function TabelaResultado({ resultado, compacto = false }: { resultado: Resultado; compacto?: boolean }) {
  const max = Math.max(1, ...resultado.linhas.map((l) => l.votos));

  return (
    <div className="grid gap-4">
      <div className={cn("grid gap-3", compacto ? "grid-cols-3" : "grid-cols-3")}>
        <Bloco tom="escuro" className="p-4 sm:p-5">
          <Rotulo>Votos</Rotulo>
          <NumeroGrande className="mt-1 text-3xl sm:text-5xl">{resultado.totalVotos}</NumeroGrande>
        </Bloco>
        <Bloco className="p-4 sm:p-5">
          <Rotulo className="text-muted opacity-100">Participação</Rotulo>
          <NumeroGrande className="mt-1 text-3xl sm:text-5xl">
            {resultado.participacaoPct}
            <span className="text-success-mark">%</span>
          </NumeroGrande>
        </Bloco>
        <Bloco className="p-4 sm:p-5">
          <Rotulo className="text-muted opacity-100">Em branco</Rotulo>
          <NumeroGrande className="mt-1 text-3xl sm:text-5xl">{resultado.brancos}</NumeroGrande>
        </Bloco>
      </div>

      <ol className="grid gap-2" aria-label="Resultado por candidato">
        {resultado.linhas.map((l, i) => (
          <li key={l.candidatoId} className="entra grid gap-3 rounded-2xl bg-surface p-4 shadow-card dark:ring-1 dark:ring-border" style={{ "--i": i + 3 } as React.CSSProperties}>
            <div className="flex items-center gap-3">
              <span
                aria-hidden
                className={cn(
                  "grid size-11 shrink-0 place-items-center rounded-full font-display text-sm font-bold",
                  l.papel ? "bg-primary text-primary-foreground" : "bg-surface-sunken text-muted",
                )}
              >
                {iniciais(l.nome)}
              </span>
              <div className="grid min-w-0 flex-1 leading-tight">
                <p className="truncate font-display text-lg font-bold">{l.apelido}</p>
                <p className="truncate text-sm text-muted">
                  {l.nome} · {l.setor}
                </p>
              </div>
              <div className="grid justify-items-end gap-1">
                <p className="font-display text-xl font-extrabold tabular">
                  {l.votos} <span className="text-sm font-medium text-muted">{l.votos === 1 ? "voto" : "votos"}</span>
                </p>
                {l.papel ? <Badge variant="info">{l.papel === "titular" ? "Titular" : "Suplente"}</Badge> : null}
              </div>
            </div>
            <div aria-hidden className="h-2 overflow-hidden rounded-full bg-surface-sunken">
              <div className={cn("h-full rounded-full", l.papel ? "bg-primary" : "bg-muted/40")} style={{ width: `${(l.votos / max) * 100}%` }} />
            </div>
            {l.desempatePorTempo && l.papel ? <p className="text-xs text-muted">Empate resolvido por tempo de serviço (NR-5).</p> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
