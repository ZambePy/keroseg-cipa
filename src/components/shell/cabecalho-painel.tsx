import type { ReactNode } from "react";
import { cn, iniciais } from "@/lib/utils";

/*
 * Cabeçalho da área logada: saudação à esquerda, pílulas de contexto e a pessoa à direita.
 */
export interface CabecalhoPainelProps {
  titulo: string;
  subtitulo?: ReactNode;
  pessoa: { nome: string; papel: string };
  acoes?: ReactNode;
  className?: string;
}

export function CabecalhoPainel({ titulo, subtitulo, pessoa, acoes, className }: CabecalhoPainelProps) {
  return (
    <header className={cn("flex flex-wrap items-start justify-between gap-4", className)}>
      <div className="grid gap-1">
        <h1 className="font-display text-2xl font-bold leading-tight sm:text-3xl">{titulo}</h1>
        {subtitulo ? <p className="text-base text-muted">{subtitulo}</p> : null}
      </div>
      <div className="flex items-center gap-3">
        <span className="hidden sm:inline-flex">{acoes}</span>
        <div className="flex items-center gap-3 rounded-full bg-surface py-1.5 pr-4 pl-1.5 shadow-card">
          <span aria-hidden className="grid size-9 place-items-center rounded-full bg-brand font-display text-sm font-bold text-brand-foreground">
            {iniciais(pessoa.nome)}
          </span>
          <span className="grid leading-tight">
            <span className="max-w-[12rem] truncate text-sm font-semibold">{pessoa.nome}</span>
            <span className="text-xs text-muted">{pessoa.papel}</span>
          </span>
        </div>
      </div>
    </header>
  );
}
