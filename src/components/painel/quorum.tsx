"use client";

import type { CSSProperties } from "react";
import { ShieldAlert } from "lucide-react";
import type { StatusEleicao } from "@/lib/eleicao";
import { cn } from "@/lib/utils";
import { useContagem } from "@/components/painel-participacao";

/*
 * O dado principal do painel do RH: a participação. Cada tracinho da régua é um
 * funcionário (aceso = já votou), com a marca da metade, que é a referência da NR-5.
 * Quem decide se a participação basta é a KeroSeg; aqui só se mostra onde ela está.
 * Nunca recebe contagem de votos: só quantos votaram.
 */
const MAX_TRACOS = 60;

export interface QuorumProps {
  votaram: number;
  total: number;
  estado: StatusEleicao;
  bloqueiosHoje: number;
  className?: string;
  style?: CSSProperties;
}

export function Quorum({ votaram, total, estado, bloqueiosHoje, className, style }: QuorumProps) {
  const pct = total > 0 ? Math.round((votaram / total) * 100) : 0;
  const exibido = useContagem(pct);
  const faltam = total - votaram;
  const metade = Math.ceil(total / 2);
  const paraMetade = Math.max(0, metade - votaram);

  const frase =
    estado === "agendada"
      ? "A votação ainda não começou."
      : total === 0
        ? "Nenhum funcionário cadastrado."
        : paraMetade === 0
          ? "Já passou da metade dos funcionários, a referência da NR-5."
          : `${paraMetade === 1 ? "Falta 1 voto" : `Faltam ${paraMetade} votos`} para chegar à metade, a referência da NR-5.`;

  return (
    <section
      aria-label="Participação"
      style={style}
      className={cn(
        "relative flex min-w-0 flex-col overflow-hidden rounded-2xl bg-brand p-5 text-brand-foreground shadow-card sm:p-7",
        "before:absolute before:inset-y-0 before:left-0 before:w-1.5 before:bg-success-mark",
        className,
      )}
    >
      <p className="sr-only">
        {pct}% de participação: {votaram} de {total} funcionários votaram. {frase}
      </p>

      <div aria-hidden className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <p className="text-sm font-semibold text-brand-foreground/75">Participação</p>
          <p className="mt-1 font-display text-7xl leading-none font-extrabold tabular sm:text-8xl">
            {exibido}
            <span className="text-brand-accent">%</span>
          </p>
        </div>
        <dl className="flex gap-8 pb-1">
          <div>
            <dt className="text-sm text-brand-foreground/75">Já votaram</dt>
            <dd className="font-display text-3xl font-extrabold tabular">{votaram}</dd>
          </div>
          <div>
            <dt className="text-sm text-brand-foreground/75">Faltam votar</dt>
            <dd className="font-display text-3xl font-extrabold tabular">{faltam}</dd>
          </div>
          <div className="hidden sm:block">
            <dt className="text-sm text-brand-foreground/75">Funcionários</dt>
            <dd className="font-display text-3xl font-extrabold tabular">{total}</dd>
          </div>
        </dl>
      </div>

      {/* Régua: um tracinho por funcionário; em empresas grandes, uma barra contínua. */}
      <div aria-hidden className="relative mt-7 pb-7">
        {total > 0 && total <= MAX_TRACOS ? (
          <div className="flex h-9 gap-1">
            {Array.from({ length: total }, (_, i) => (
              <span
                key={i}
                className={cn(
                  "min-w-0 flex-1 rounded-[3px]",
                  i < votaram ? "regua-traco bg-brand-accent" : "bg-white/14",
                )}
                style={{ "--i": Math.min(i, 30) } as CSSProperties}
              />
            ))}
          </div>
        ) : (
          <div className="h-9 overflow-hidden rounded-md bg-white/14">
            <div className="h-full origin-left rounded-md bg-brand-accent transition-transform duration-700 ease-out" style={{ transform: `scaleX(${exibido / 100})` }} />
          </div>
        )}
        {total > 0 ? (
          <div className="absolute top-[-6px] bottom-0 left-1/2 -translate-x-1/2">
            <span className="block h-[calc(2.25rem+12px)] w-0.5 rounded-full bg-brand-foreground" />
            <span className="absolute top-full left-1/2 mt-[-1.25rem] -translate-x-1/2 text-xs font-semibold whitespace-nowrap text-brand-foreground/80">
              metade · {metade}
            </span>
          </div>
        ) : null}
      </div>

      <div aria-hidden className="mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pt-1 text-sm">
        <p className={cn("font-semibold", paraMetade === 0 && estado !== "agendada" && total > 0 ? "text-brand-accent" : "text-brand-foreground")}>{frase}</p>
        <p className="flex items-center gap-1.5 text-brand-foreground/75">
          <ShieldAlert className="size-4 shrink-0" strokeWidth={1.75} />
          {bloqueiosHoje === 0 ? "Nenhum bloqueio por tentativas hoje" : `${bloqueiosHoje} ${bloqueiosHoje === 1 ? "bloqueio" : "bloqueios"} por tentativas hoje`}
        </p>
      </div>
    </section>
  );
}
