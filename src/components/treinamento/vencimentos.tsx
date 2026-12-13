"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, m } from "motion/react";
import { Pilulas } from "@/components/shell/pilulas";
import { SAIDA_SUAVE } from "@/components/site/movimento";
import { dataCurta } from "@/lib/formatar";
import type { LinhaVencimento, SituacaoValidade } from "@/lib/treinamentos/tipos";
import { cn, iniciais } from "@/lib/utils";

/*
 * Quem está com treinamento vencido ou vencendo. A barrinha mostra quanto falta dentro
 * da janela de aviso: cheia = vence hoje, vazia = ainda faltam 60 dias.
 */
const COR: Record<SituacaoValidade, { ponto: string; texto: string; barra: string }> = {
  vencido: { ponto: "bg-danger", texto: "text-danger", barra: "bg-danger" },
  vence: { ponto: "bg-warning", texto: "text-warning-text", barra: "bg-warning" },
  em_dia: { ponto: "bg-success-mark", texto: "text-success dark:text-success-mark", barra: "bg-success-mark" },
};

function quando(l: LinhaVencimento): string {
  if (l.dias < 0) return l.dias === -1 ? "Venceu ontem" : `Venceu há ${-l.dias} dias`;
  if (l.dias === 0) return "Vence hoje";
  if (l.situacao === "vence") return l.dias === 1 ? "Vence amanhã" : `Vence em ${l.dias} dias`;
  return `Em dia até ${dataCurta(l.validoAte)}`;
}

export function Vencimentos({ linhas, janela }: { linhas: LinhaVencimento[]; janela: number }) {
  const conta = (s: SituacaoValidade) => linhas.filter((l) => l.situacao === s).length;
  const [filtro, setFiltro] = useState<"atencao" | "em_dia" | "todos">(conta("vencido") + conta("vence") > 0 ? "atencao" : "todos");
  const visiveis = linhas.filter((l) => (filtro === "todos" ? true : filtro === "atencao" ? l.situacao !== "em_dia" : l.situacao === "em_dia"));

  return (
    <section id="vencimentos" className="scroll-mt-6 rounded-2xl bg-surface/90 shadow-card dark:ring-1 dark:ring-border">
      <header className="flex flex-wrap items-center justify-between gap-3 p-5 pb-3 sm:px-6">
        <h2 className="font-display text-xl font-bold">Validade dos treinamentos</h2>
        <Pilulas
          rotulo="Filtrar por situação"
          ativo={filtro}
          onChange={(v) => setFiltro(v as typeof filtro)}
          itens={[
            { valor: "atencao", rotulo: "Precisam de reciclagem", contador: conta("vencido") + conta("vence") },
            { valor: "em_dia", rotulo: "Em dia", contador: conta("em_dia") },
            { valor: "todos", rotulo: "Todos", contador: linhas.length },
          ]}
          className="bg-surface-sunken shadow-none"
        />
      </header>

      {visiveis.length === 0 ? (
        <p className="px-5 pb-6 text-base text-muted sm:px-6">Ninguém nesta situação.</p>
      ) : (
        <ul className="divide-y divide-border">
          <AnimatePresence initial={false} mode="popLayout">
            {visiveis.map((l, i) => {
              const cor = COR[l.situacao];
              const cheio = l.situacao === "vencido" ? 1 : l.situacao === "vence" ? 1 - l.dias / janela : 0;
              return (
                <m.li
                  key={l.codigo}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25, ease: SAIDA_SUAVE, delay: Math.min(i, 8) * 0.025 }}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 px-5 py-4 sm:grid-cols-[auto_minmax(0,5fr)_minmax(0,4fr)_minmax(0,4fr)] sm:gap-x-5 sm:px-6"
                >
                  <span aria-hidden className="grid size-10 place-items-center rounded-full bg-surface-sunken font-display text-sm font-bold">
                    {iniciais(l.nome)}
                  </span>
                  <div className="grid min-w-0 leading-tight">
                    <p className="font-semibold">{l.nome}</p>
                    <p className="text-sm text-muted">
                      {l.setor} · {l.funcao}
                    </p>
                  </div>
                  <p className="col-start-2 text-base sm:col-start-auto">
                    <span className="font-display font-extrabold">{l.norma}</span> <span className="text-muted">{l.curso}</span>
                  </p>
                  <div className="col-start-2 grid gap-1.5 sm:col-start-auto">
                    <p className={cn("flex items-center gap-2 text-sm font-bold tabular", cor.texto)}>
                      <span aria-hidden className={cn("size-2 rounded-full", cor.ponto)} />
                      {quando(l)}
                      <Link href={`/certificado/${l.codigo}`} className="ml-auto text-xs font-semibold text-muted underline underline-offset-4 hover:text-foreground">
                        certificado
                      </Link>
                    </p>
                    {l.situacao !== "em_dia" ? (
                      <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-surface-sunken">
                        <m.div className={cn("h-full origin-left rounded-full", cor.barra)} initial={{ scaleX: 0 }} animate={{ scaleX: cheio }} transition={{ duration: 0.6, ease: SAIDA_SUAVE, delay: 0.15 }} />
                      </div>
                    ) : null}
                  </div>
                </m.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}
