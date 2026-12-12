"use client";

import { m } from "motion/react";
import { SAIDA_SUAVE } from "./movimento";

/* As seis áreas de serviço da KeroSeg (docs/empresa.md), na ordem em que a empresa é cobrada. */
const OBRIGACOES = [
  { itens: "PGR, LTCAT e PPP", area: "Gestão de SST" },
  { itens: "Eventos de SST e CAT", area: "eSocial" },
  { itens: "NRs e brigada de incêndio", area: "Treinamentos" },
  { itens: "PCMSO e ASO", area: "Saúde ocupacional" },
  { itens: "Laudos e pareceres", area: "Perícias" },
  { itens: "AET e NR-17", area: "Ergonomia" },
] as const;

const INICIO = 0.7;
const PASSO = 0.3;

/*
 * O hero em uma imagem: a lista do que a lei cobra de uma empresa, com a KeroSeg
 * marcando item por item ao carregar. Fecha com a frase da própria empresa.
 */
export function PainelObrigacoes() {
  return (
    <m.div
      className="rounded-3xl bg-surface p-6 shadow-lift sm:p-8"
      initial={{ opacity: 0, transform: "translateY(16px)" }}
      animate={{ opacity: 1, transform: "translateY(0px)" }}
      transition={{ duration: 0.6, delay: 0.25, ease: SAIDA_SUAVE }}
    >
      <p className="font-display text-lg font-bold text-foreground">O que a lei cobra da sua empresa</p>
      <ul className="mt-4">
        {OBRIGACOES.map((o, i) => {
          const atraso = INICIO + i * PASSO;
          return (
            <m.li
              key={o.area}
              className="flex items-center gap-4 border-b border-border py-3.5 last:border-b-0"
              initial={{ opacity: 0.45 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: atraso, ease: "easeOut" }}
            >
              <span aria-hidden className="relative grid size-7 shrink-0 place-items-center rounded-full border border-input">
                <m.span
                  className="absolute -inset-px rounded-full bg-success-mark"
                  initial={{ opacity: 0, transform: "scale(0.9)" }}
                  animate={{ opacity: 1, transform: "scale(1)" }}
                  transition={{ duration: 0.25, delay: atraso, ease: SAIDA_SUAVE }}
                />
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className="relative size-4 text-success-foreground">
                  <m.path
                    d="M5 12.5l4.5 4.5L19 7.5"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.3, delay: atraso + 0.08, ease: "easeOut" }}
                  />
                </svg>
              </span>
              <span className="grid min-w-0 flex-1 gap-0.5 sm:flex sm:items-baseline sm:justify-between sm:gap-4">
                <span className="font-semibold text-foreground">{o.itens}</span>
                <span className="text-sm text-muted sm:whitespace-nowrap">{o.area}</span>
              </span>
            </m.li>
          );
        })}
      </ul>
      <m.p
        className="mt-5 font-display text-xl font-extrabold text-success"
        initial={{ opacity: 0, transform: "translateY(8px)" }}
        animate={{ opacity: 1, transform: "translateY(0px)" }}
        transition={{ duration: 0.4, delay: INICIO + OBRIGACOES.length * PASSO + 0.1, ease: SAIDA_SUAVE }}
      >
        Relaxa, a KeroSeg resolve.
      </m.p>
    </m.div>
  );
}
