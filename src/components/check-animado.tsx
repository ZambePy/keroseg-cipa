import { cn } from "@/lib/utils";

/*
 * Check grande do "Voto registrado": o círculo verde aparece e o traço do check
 * se desenha (~400 ms). Com movimento reduzido, aparece pronto (regra global no CSS).
 * A animação roda uma vez, ao montar; para repetir, troque a `key` do componente.
 */
export function CheckAnimado({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid size-20 place-items-center rounded-full bg-success text-success-foreground shadow-card",
        "motion-safe:animate-[check-surge_260ms_var(--ease-out)_both]",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M5 12.5l4.5 4.5L19 7"
          pathLength={1}
          className="[stroke-dasharray:1] motion-safe:animate-[check-traco_400ms_var(--ease-out)_120ms_both]"
        />
      </svg>
    </span>
  );
}
