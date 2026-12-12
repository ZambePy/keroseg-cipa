import type { ParticipacaoPorSetor } from "@/lib/dados/tipos";
import { cn } from "@/lib/utils";

/*
 * Participação por setor: nome, barra e quantos faltam. Nunca resultado por setor.
 * Com `onSelecionar`, cada setor vira um botão que filtra a lista de funcionários.
 */
export interface PorSetorProps {
  setores: ParticipacaoPorSetor[];
  selecionado?: string;
  onSelecionar?: (setor: string) => void;
}

export function PorSetor({ setores, selecionado, onSelecionar }: PorSetorProps) {
  return (
    <ul className={cn("grid", onSelecionar ? "gap-1" : "gap-3")}>
      {setores.map((s) => {
        const pct = s.total ? Math.round((s.votaram / s.total) * 100) : 0;
        const faltam = s.total - s.votaram;
        const conteudo = (
          <>
            <span className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-semibold">{s.setor}</span>
              <span className={cn("tabular", faltam === 0 ? "font-semibold text-success" : "text-muted")}>
                {faltam === 0 ? "Todos votaram" : `${faltam === 1 ? "falta 1" : `faltam ${faltam}`} de ${s.total}`}
              </span>
            </span>
            <span aria-hidden className="block h-2 overflow-hidden rounded-full bg-surface-sunken">
              <span className="block h-full rounded-full bg-success-mark transition-[width] duration-700 ease-out" style={{ width: `${pct}%` }} />
            </span>
          </>
        );
        return (
          <li key={s.setor}>
            {onSelecionar ? (
              <button
                type="button"
                aria-pressed={selecionado === s.setor}
                onClick={() => onSelecionar(selecionado === s.setor ? "" : s.setor)}
                className={cn(
                  "pressable -mx-2 grid w-[calc(100%+1rem)] gap-1.5 rounded-xl px-2 py-2.5 text-left transition-colors duration-150",
                  selecionado === s.setor ? "bg-primary-soft ring-1 ring-primary/40" : "hover:bg-surface-sunken",
                )}
              >
                {conteudo}
              </button>
            ) : (
              <div className="grid gap-1.5">{conteudo}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
