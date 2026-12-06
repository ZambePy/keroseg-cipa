"use client";

import Link from "next/link";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/*
 * Abas em pílula, como na referência: o marcador escuro desliza até a aba ativa.
 * Serve tanto para links (href) quanto para filtros (onChange).
 */
export interface Pilula {
  valor: string;
  rotulo: string;
  contador?: number;
  href?: string;
}

export interface PilulasProps {
  itens: Pilula[];
  ativo: string;
  onChange?: (valor: string) => void;
  rotulo: string;
  className?: string;
}

export function Pilulas({ itens, ativo, onChange, rotulo, className }: PilulasProps) {
  const id = useId();
  const lista = useRef<HTMLDivElement>(null);
  const [marcador, setMarcador] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const el = lista.current?.querySelector<HTMLElement>(`[data-valor="${CSS.escape(ativo)}"]`);
    if (!el) return;
    setMarcador({ x: el.offsetLeft, w: el.offsetWidth });
  }, [ativo, itens]);

  return (
    <div
      ref={lista}
      role={onChange ? "tablist" : undefined}
      aria-label={rotulo}
      className={cn("relative inline-flex min-w-0 max-w-full shrink gap-1 overflow-x-auto rounded-full bg-surface p-1 shadow-card [scrollbar-width:none]", className)}
    >
      {marcador ? (
        <span
          aria-hidden
          className="absolute top-1 bottom-1 rounded-full bg-brand transition-[transform,width] duration-250 ease-[var(--ease-out)] motion-reduce:transition-none"
          style={{ transform: `translateX(${marcador.x - 4}px)`, width: marcador.w }}
        />
      ) : null}
      {itens.map((item) => {
        const selecionado = item.valor === ativo;
        const classes = cn(
          "pressable relative z-[1] inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors duration-200",
          selecionado ? "text-brand-foreground" : "text-muted hover:text-foreground",
        );
        const conteudo = (
          <>
            {item.rotulo}
            {item.contador !== undefined ? (
              <span className={cn("rounded-full px-1.5 text-xs tabular", selecionado ? "bg-white/15" : "bg-surface-sunken")}>{item.contador}</span>
            ) : null}
          </>
        );
        if (item.href) {
          return (
            <Link key={item.valor} href={item.href} data-valor={item.valor} aria-current={selecionado ? "page" : undefined} className={classes}>
              {conteudo}
            </Link>
          );
        }
        return (
          <button
            key={item.valor}
            type="button"
            role="tab"
            id={`${id}-${item.valor}`}
            data-valor={item.valor}
            aria-selected={selecionado}
            onClick={() => onChange?.(item.valor)}
            className={classes}
          >
            {conteudo}
          </button>
        );
      })}
    </div>
  );
}
