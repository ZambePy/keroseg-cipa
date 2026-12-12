"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/*
 * Bloco azul-marinho com borda verde à esquerda, como os painéis de números da
 * apresentação. Mostra a participação: número grande, "n de N votaram", barra.
 * O número conta do zero ao carregar (600 ms); com movimento reduzido, aparece direto.
 * Nunca recebe contagem de votos: só participação.
 */

/** Conta do valor atual até o alvo. Os setState rodam só dentro do requestAnimationFrame. */
export function useContagem(alvo: number, duracaoMs = 600): number {
  const [valor, setValor] = useState(0);
  const atual = useRef(0);

  useEffect(() => {
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const de = atual.current;
    const duracao = reduzido ? 0 : duracaoMs;
    let quadro = 0;
    const t0 = performance.now();
    const passo = (t: number) => {
      const p = duracao === 0 ? 1 : Math.min(1, (t - t0) / duracao);
      const suave = 1 - Math.pow(1 - p, 3); // ease-out cúbico
      const v = Math.round(de + (alvo - de) * suave);
      atual.current = v;
      setValor(v);
      if (p < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [alvo, duracaoMs]);

  return valor;
}

export interface PainelParticipacaoProps {
  votaram: number;
  total: number;
  className?: string;
}

export function PainelParticipacao({ votaram, total, className }: PainelParticipacaoProps) {
  const pct = total > 0 ? Math.round((votaram / total) * 100) : 0;
  const exibido = useContagem(pct);

  return (
    <section
      aria-label="Participação"
      className={cn(
        "relative overflow-hidden rounded-2xl bg-brand p-5 text-brand-foreground shadow-card sm:p-6",
        "before:absolute before:inset-y-0 before:left-0 before:w-1.5 before:bg-success-mark",
        className,
      )}
    >
      <div aria-hidden className="malha-pontos absolute top-4 right-4 h-20 w-28 text-white/15" style={{ maskImage: "linear-gradient(225deg, black, transparent 85%)" }} />
      <p className="text-sm font-semibold uppercase tracking-wide text-brand-foreground/75">Participação</p>
      <p className="mt-1 font-display text-5xl font-extrabold tabular" aria-hidden>
        {exibido}
        <span className="text-brand-accent">%</span>
      </p>
      {/* Valor final para leitor de tela, sem anunciar a contagem quadro a quadro. */}
      <p className="sr-only">
        {pct}% de participação: {votaram} de {total} funcionários votaram.
      </p>
      <p className="mt-1 text-base text-brand-foreground/85 tabular" aria-hidden>
        {votaram} de {total} funcionários votaram
      </p>
      <div
        aria-hidden
        className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/15"
      >
        <div
          className="h-full origin-left rounded-full bg-brand-accent transition-transform duration-700 ease-out"
          style={{ transform: `scaleX(${exibido / 100})` }}
        />
      </div>
    </section>
  );
}
