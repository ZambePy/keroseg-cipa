"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { m } from "motion/react";
import type { StatusEleicao } from "@/lib/eleicao";
import { cn } from "@/lib/utils";
import { SAIDA_SUAVE } from "@/components/site/movimento";

/*
 * A eleição inteira numa linha: onde a empresa está e o que vem depois.
 * É o mapa do painel; cada parada leva à página que resolve aquela etapa.
 */
const PARADAS = [
  { rotulo: "Edital e inscrições", href: "/painel/etapas" },
  { rotulo: "Divulgação", href: "/painel/divulgacao" },
  { rotulo: "Votação", href: "/painel#funcionarios" },
  { rotulo: "Resultado", href: "/painel/resultado" },
  { rotulo: "Ata e posse", href: "/painel/etapas" },
] as const;

/** Em qual parada a eleição está, pelo período de votação. */
const ATUAL: Record<StatusEleicao, number> = { agendada: 1, aberta: 2, encerrada: 3 };

export function TrilhaEleicao({ estado, className }: { estado: StatusEleicao; className?: string }) {
  const atual = ATUAL[estado];
  const fracao = atual / (PARADAS.length - 1);

  return (
    <nav aria-label="Etapas da eleição" className={cn("rounded-2xl bg-surface/90 px-4 py-5 shadow-card sm:px-7 dark:ring-1 dark:ring-border", className)}>
      <ol className="relative grid grid-cols-5">
        {/* Trilho: fica atrás das paradas, do centro da primeira ao centro da última. */}
        <li aria-hidden className="absolute top-[15px] right-[10%] left-[10%] h-1 rounded-full bg-surface-sunken">
          <m.span
            className="block h-full origin-left rounded-full bg-success-mark"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: fracao }}
            transition={{ duration: 0.9, ease: SAIDA_SUAVE, delay: 0.15 }}
          />
        </li>
        {PARADAS.map((p, i) => {
          const feita = i < atual;
          const agora = i === atual;
          return (
            <li key={p.rotulo} className="relative">
              <Link
                href={p.href}
                aria-current={agora ? "step" : undefined}
                className="pressable group grid justify-items-center gap-2 rounded-xl text-center focus-visible:outline-offset-4"
              >
                <m.span
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", duration: 0.45, bounce: 0.25, delay: 0.15 + i * 0.09 }}
                  className={cn(
                    "relative grid size-[34px] place-items-center rounded-full font-display text-sm font-extrabold",
                    feita && "bg-success-mark text-white",
                    agora && "bg-primary text-primary-foreground ring-4 ring-primary/25",
                    !feita && !agora && "bg-surface-sunken text-muted ring-1 ring-border",
                  )}
                >
                  {agora ? (
                    <m.span
                      aria-hidden
                      className="absolute inset-0 rounded-full ring-2 ring-primary"
                      animate={{ scale: [1, 1.55], opacity: [0.7, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                    />
                  ) : null}
                  {feita ? <Check aria-hidden className="size-4" strokeWidth={3} /> : i + 1}
                </m.span>
                <span className={cn("text-[11px] leading-tight font-semibold sm:text-sm", agora ? "text-foreground" : "text-muted group-hover:text-foreground")}>
                  {p.rotulo}
                  {agora ? <span className="mt-0.5 block text-[10px] font-bold text-primary sm:text-xs">agora</span> : null}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
