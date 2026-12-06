import type { ComponentProps, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/*
 * Bloco do grid "bento". Três tons, como na referência:
 * claro (padrão), escuro (um por tela, para o dado principal) e marca (um por tela, para a ação).
 */
export const blocoVariants = cva("relative flex min-w-0 flex-col overflow-hidden rounded-2xl p-5 sm:p-6", {
  variants: {
    tom: {
      claro: "bg-surface/90 text-foreground shadow-card dark:ring-1 dark:ring-border",
      escuro: "bg-brand text-brand-foreground shadow-card dark:bg-primary-soft dark:ring-1 dark:ring-primary/30",
      marca: "bg-primary text-primary-foreground shadow-card",
      suave: "bg-primary-soft text-foreground",
    },
  },
  defaultVariants: { tom: "claro" },
});

export interface BlocoProps extends ComponentProps<"section">, VariantProps<typeof blocoVariants> {
  titulo?: ReactNode;
  acao?: ReactNode;
}

export function Bloco({ className, tom, titulo, acao, children, ...props }: BlocoProps) {
  return (
    <section className={cn(blocoVariants({ tom }), className)} {...props}>
      {titulo || acao ? (
        <header className="mb-4 flex items-start justify-between gap-3">
          {titulo ? <h2 className="text-base font-bold">{titulo}</h2> : <span />}
          {acao}
        </header>
      ) : null}
      {children}
    </section>
  );
}

/** Rótulo pequeno em cima de um número grande. */
export function Rotulo({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("text-sm font-medium opacity-75", className)} {...props} />;
}

/** Número grande, Montserrat 800, tabular. */
export function NumeroGrande({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("font-display text-5xl font-extrabold leading-none tabular", className)} {...props} />;
}
