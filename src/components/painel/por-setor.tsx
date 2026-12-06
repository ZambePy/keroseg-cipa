import type { ParticipacaoPorSetor } from "@/lib/dados/tipos";

/** Participação por setor: nome, barra e "n de N". Nunca resultado por setor. */
export function PorSetor({ setores }: { setores: ParticipacaoPorSetor[] }) {
  return (
    <ul className="grid gap-3">
      {setores.map((s) => {
        const pct = s.total ? Math.round((s.votaram / s.total) * 100) : 0;
        return (
          <li key={s.setor} className="grid gap-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-semibold">{s.setor}</span>
              <span className="text-muted tabular">
                {s.votaram} de {s.total}
              </span>
            </div>
            <div aria-hidden className="h-2 overflow-hidden rounded-full bg-surface-sunken">
              <div className="h-full rounded-full bg-success-mark transition-[width] duration-700 ease-out" style={{ width: `${pct}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
