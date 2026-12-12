"use client";

import { useSyncExternalStore } from "react";
import { Check } from "lucide-react";
import { m } from "motion/react";
import type { StatusEleicao } from "@/lib/eleicao";
import { FASES, ROTULO_QUEM } from "@/lib/painel-conteudo";
import { cn } from "@/lib/utils";
import { SAIDA_SUAVE } from "@/components/site/movimento";

/*
 * Roteiro da eleição em três fases. O que é da empresa pode ser marcado como feito;
 * a marcação fica guardada só neste aparelho (localStorage), sem ir para o servidor.
 */
const FASE_ATUAL: Record<StatusEleicao, string> = { agendada: "antes", aberta: "durante", encerrada: "depois" };
const ouvintes = new Set<() => void>();

function ler(chave: string): string {
  try {
    return window.localStorage.getItem(chave) ?? "";
  } catch {
    return "";
  }
}

function assinar(aviso: () => void) {
  ouvintes.add(aviso);
  window.addEventListener("storage", aviso);
  return () => {
    ouvintes.delete(aviso);
    window.removeEventListener("storage", aviso);
  };
}

export function Roteiro({ eleicaoId, estado }: { eleicaoId: string; estado: StatusEleicao }) {
  const chave = `keroseg-roteiro-${eleicaoId}`;
  const bruto = useSyncExternalStore(assinar, () => ler(chave), () => "");
  const feitos = new Set(bruto ? bruto.split(",") : []);

  function alternar(id: string) {
    const novo = new Set(feitos);
    if (novo.has(id)) novo.delete(id);
    else novo.add(id);
    try {
      window.localStorage.setItem(chave, [...novo].join(","));
    } catch {
      /* sem armazenamento (aba anônima): a marcação vale só até recarregar */
    }
    ouvintes.forEach((f) => f());
  }

  const daEmpresa = FASES.flatMap((f) => f.passos).filter((p) => p.quem === "empresa");
  const concluidos = daEmpresa.filter((p) => feitos.has(p.id)).length;

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl bg-surface/90 px-5 py-4 shadow-card sm:px-7 dark:ring-1 dark:ring-border">
        <p className="font-display text-lg font-bold tabular">
          {concluidos} de {daEmpresa.length} tarefas da sua empresa feitas
        </p>
        <div aria-hidden className="h-2 min-w-40 flex-1 overflow-hidden rounded-full bg-surface-sunken">
          <m.div
            className="h-full origin-left rounded-full bg-success-mark"
            initial={false}
            animate={{ scaleX: daEmpresa.length ? concluidos / daEmpresa.length : 0 }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.1 }}
          />
        </div>
        <p className="text-sm text-muted">A marcação fica guardada só neste aparelho.</p>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-3">
        {FASES.map((fase, f) => {
          const atual = FASE_ATUAL[estado] === fase.id;
          return (
            <m.section
              key={fase.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: SAIDA_SUAVE, delay: f * 0.07 }}
              className={cn("rounded-2xl bg-surface/90 p-5 shadow-card sm:p-6 dark:ring-1", atual ? "ring-2 ring-primary dark:ring-2 dark:ring-primary" : "dark:ring-border")}
            >
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-xl font-bold">{fase.titulo}</h2>
                {atual ? <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground">agora</span> : null}
              </div>
              <p className="mt-1 text-sm text-muted">{fase.resumo}</p>

              <ul className="mt-4 grid gap-1">
                {fase.passos.map((p) => {
                  const marcavel = p.quem === "empresa";
                  const feito = feitos.has(p.id);
                  const corpo = (
                    <>
                      <span
                        aria-hidden
                        className={cn(
                          "mt-0.5 grid size-6 shrink-0 place-items-center rounded-md transition-colors duration-150",
                          !marcavel && "bg-surface-sunken text-muted",
                          marcavel && (feito ? "bg-success-mark text-white" : "ring-2 ring-border ring-inset"),
                        )}
                      >
                        {marcavel ? (
                          feito ? (
                            <m.span initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: "spring", duration: 0.3, bounce: 0.4 }}>
                              <Check className="size-4" strokeWidth={3} />
                            </m.span>
                          ) : null
                        ) : (
                          <span className="size-1.5 rounded-full bg-current" />
                        )}
                      </span>
                      <span className="grid gap-0.5">
                        <span className={cn("font-semibold", feito && "text-muted line-through decoration-1")}>{p.titulo}</span>
                        <span className="text-sm text-muted">{p.detalhe}</span>
                        <span className={cn("mt-1 w-fit rounded-full px-2 py-0.5 text-xs font-semibold", p.quem === "empresa" ? "bg-primary-soft text-foreground" : "bg-success-soft text-success")}>
                          {ROTULO_QUEM[p.quem]}
                        </span>
                      </span>
                    </>
                  );
                  return (
                    <li key={p.id}>
                      {marcavel ? (
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={feito}
                          onClick={() => alternar(p.id)}
                          className="pressable -mx-2 flex w-[calc(100%+1rem)] gap-3 rounded-xl p-2 text-left hover:bg-surface-sunken"
                        >
                          {corpo}
                        </button>
                      ) : (
                        <div className="flex gap-3 py-2">{corpo}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </m.section>
          );
        })}
      </div>
    </div>
  );
}
