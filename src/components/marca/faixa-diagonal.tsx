import { cn } from "@/lib/utils";

/*
 * A faixa diagonal azul-marinho + verde da apresentação, como detalhe de canto.
 * Uma por tela no máximo (topo do "Voto registrado" ou do login).
 */
export function FaixaDiagonal({ className, lado = "esquerda" }: { className?: string; lado?: "esquerda" | "direita" }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 160 120"
      preserveAspectRatio="none"
      className={cn("pointer-events-none h-24 w-32", lado === "direita" && "-scale-x-100", className)}
    >
      <path d="M0 0H118L0 92Z" className="fill-brand dark:fill-border" />
      <path d="M118 0H140L0 109V92Z" className="fill-success-mark" />
    </svg>
  );
}
