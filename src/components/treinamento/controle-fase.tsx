"use client";

import { useTransition } from "react";
import { m } from "motion/react";
import { Check } from "lucide-react";
import type { FaseTurma } from "@/lib/treinamentos/tipos";
import { cn } from "@/lib/utils";

/*
 * Os quatro momentos da turma. O instrutor toca para avançar (ou voltar):
 * é isso que libera a presença e a avaliação no celular dos participantes.
 */
const FASES: Array<{ fase: FaseTurma; rotulo: string; detalhe: string }> = [
  { fase: "agendada", rotulo: "Agendada", detalhe: "Ninguém registra presença ainda." },
  { fase: "presenca", rotulo: "Presença aberta", detalhe: "Mostre o QR code na sala." },
  { fase: "avaliacao", rotulo: "Avaliação aberta", detalhe: "A prova aparece para quem está presente." },
  { fase: "encerrada", rotulo: "Encerrada", detalhe: "Lista fechada e certificados emitidos." },
];

export function ControleFase({ atual, acao }: { atual: FaseTurma; acao: (fase: FaseTurma) => Promise<void> }) {
  const [pendente, iniciar] = useTransition();
  const indice = FASES.findIndex((f) => f.fase === atual);

  return (
    <ol className={cn("grid gap-2 sm:grid-cols-4", pendente && "opacity-70")} aria-label="Fase da turma">
      {FASES.map((f, i) => {
        const ativo = i === indice;
        return (
          <li key={f.fase}>
            <button
              type="button"
              aria-pressed={ativo}
              disabled={pendente || ativo}
              onClick={() => iniciar(() => acao(f.fase))}
              className={cn(
                "pressable relative grid h-full w-full gap-1 rounded-2xl p-4 text-left transition-colors duration-150",
                ativo ? "text-white" : "bg-surface-sunken text-foreground hover:bg-primary-soft",
              )}
            >
              {ativo ? <m.span layoutId="fase-ativa" aria-hidden className="absolute inset-0 rounded-2xl bg-kero-azul" transition={{ type: "spring", duration: 0.4, bounce: 0.15 }} /> : null}
              <span className="relative flex items-center gap-2 text-sm font-bold">
                <span className={cn("grid size-6 place-items-center rounded-full text-xs tabular", i < indice ? "bg-success-mark text-white" : ativo ? "bg-white text-[#0b1f3f]" : "bg-background/60 text-muted")}>
                  {i < indice ? <Check aria-hidden className="size-3.5" strokeWidth={3} /> : i + 1}
                </span>
                {f.rotulo}
              </span>
              <span className={cn("relative text-sm", ativo ? "text-white/85" : "text-muted")}>{f.detalhe}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
