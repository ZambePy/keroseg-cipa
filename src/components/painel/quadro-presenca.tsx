"use client";

import { m } from "motion/react";
import type { LinhaAndamento } from "@/lib/dados/tipos";
import type { StatusEleicao } from "@/lib/eleicao";
import { cn, iniciais } from "@/lib/utils";
import { useContagem } from "@/components/painel-participacao";
import { SAIDA_SUAVE } from "@/components/site/movimento";

/*
 * Quadro de presença: cada funcionário é uma ficha, agrupada por setor. Verde = já votou.
 * Num olhar o RH vê quanto falta e onde. Mostra só quem votou, nunca em quem:
 * esse dado não existe aqui. A metade é a referência da NR-5; quem decide é a KeroSeg.
 */
const LIMITE_FICHAS = 90;

export interface QuadroPresencaProps {
  linhas: LinhaAndamento[];
  estado: StatusEleicao;
  bloqueiosHoje: number;
  setor: string;
  onSetor: (setor: string) => void;
  className?: string;
}

export function QuadroPresenca({ linhas, estado, bloqueiosHoje, setor, onSetor, className }: QuadroPresencaProps) {
  const total = linhas.length;
  const votaram = linhas.filter((l) => l.votouEm).length;
  const pct = total > 0 ? Math.round((votaram / total) * 100) : 0;
  const exibido = useContagem(pct, 900);
  const metade = Math.ceil(total / 2);
  const paraMetade = Math.max(0, metade - votaram);
  const compacto = total > LIMITE_FICHAS;

  const grupos = [...new Set(linhas.map((l) => l.setor))]
    .map((nome) => {
      const pessoas = linhas.filter((l) => l.setor === nome).sort((a, b) => Number(Boolean(b.votouEm)) - Number(Boolean(a.votouEm)));
      return { nome, pessoas, faltam: pessoas.filter((p) => !p.votouEm).length };
    })
    .sort((a, b) => b.faltam - a.faltam || a.nome.localeCompare(b.nome, "pt-BR"));

  const frase =
    estado === "agendada"
      ? "A votação ainda não começou."
      : total === 0
        ? "Nenhum funcionário cadastrado."
        : paraMetade === 0
          ? `Já passou da metade (${metade}), a referência da NR-5.`
          : `${paraMetade === 1 ? "Falta 1 voto" : `Faltam ${paraMetade} votos`} para a metade (${metade}), a referência da NR-5.`;

  let ordem = 0;

  return (
    <m.section
      aria-label="Participação"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: SAIDA_SUAVE }}
      className={cn(
        "relative flex min-w-0 flex-col overflow-hidden rounded-2xl bg-brand p-5 text-brand-foreground shadow-card sm:p-7",
        "before:absolute before:inset-y-0 before:left-0 before:w-1.5 before:bg-success-mark",
        className,
      )}
    >
      <p className="sr-only">
        {pct}% de participação: {votaram} de {total} funcionários votaram. {frase}
      </p>

      <div aria-hidden className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <p className="text-sm font-semibold text-brand-foreground/75">Participação</p>
          <p className="mt-1 font-display text-7xl leading-none font-extrabold tabular">
            {exibido}
            <span className="text-brand-accent">%</span>
          </p>
        </div>
        <div className="grid gap-1 pb-1 text-right">
          <p className="font-display text-xl font-bold tabular">
            {votaram} de {total} votaram
          </p>
          <p className={cn("text-sm font-semibold", paraMetade === 0 && estado !== "agendada" && total > 0 ? "text-brand-accent" : "text-brand-foreground/80")}>{frase}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2">
        {grupos.map((g) => {
          const ativo = setor === g.nome;
          return (
            <button
              key={g.nome}
              type="button"
              aria-pressed={ativo}
              onClick={() => onSetor(ativo ? "" : g.nome)}
              className={cn(
                "pressable -m-2 grid content-start gap-2 rounded-xl p-2 text-left transition-colors duration-150",
                ativo ? "bg-white/12 ring-1 ring-white/30" : "hover:bg-white/6",
              )}
            >
              <span className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-semibold">{g.nome}</span>
                <span className={cn("tabular", g.faltam === 0 ? "font-semibold text-brand-accent" : "text-brand-foreground/75")}>
                  {g.faltam === 0 ? "todos votaram" : g.faltam === 1 ? "falta 1" : `faltam ${g.faltam}`}
                </span>
              </span>
              <span aria-hidden className="flex flex-wrap gap-1.5">
                {g.pessoas.map((p) => {
                  const i = Math.min(ordem++, 40);
                  return (
                    <m.span
                      key={p.funcionarioId}
                      title={`${p.nome}: ${p.votouEm ? "já votou" : "ainda não votou"}`}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", duration: 0.4, bounce: 0.3, delay: 0.25 + i * 0.03 }}
                      className={cn(
                        "grid place-items-center rounded-lg font-display font-bold",
                        compacto ? "size-3.5 rounded-[4px]" : "size-9 text-[11px]",
                        p.votouEm ? "bg-brand-accent text-[#10240a]" : "bg-white/10 text-brand-foreground/60 ring-1 ring-white/15 ring-inset",
                      )}
                    >
                      {compacto ? null : iniciais(p.nome)}
                    </m.span>
                  );
                })}
              </span>
            </button>
          );
        })}
      </div>

      <div aria-hidden className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-1 pt-6 text-xs text-brand-foreground/70">
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-[4px] bg-brand-accent" /> já votou
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-[4px] bg-white/10 ring-1 ring-white/20 ring-inset" /> ainda não votou
        </span>
        <span>Toque num setor para ver só as pessoas dele.</span>
        <span className="sm:ml-auto">{bloqueiosHoje === 0 ? "Nenhum bloqueio por tentativas hoje" : `${bloqueiosHoje} ${bloqueiosHoje === 1 ? "bloqueio" : "bloqueios"} por tentativas hoje`}</span>
      </div>
    </m.section>
  );
}
