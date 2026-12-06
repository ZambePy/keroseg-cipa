"use client";

import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";
import { dataHoraCurta, dataHoraExtensa } from "@/lib/formatar";
import { IconeCirculo } from "@/components/icone-estado";

/*
 * Antes do início. Se faltar menos de 24 h, mostra um contador regressivo
 * (atualiza a cada segundo; só o número muda, nada mais se move).
 */
function restante(ms: number): { h: string; m: string; s: string } {
  const t = Math.max(0, Math.floor(ms / 1000));
  const pad = (n: number) => String(n).padStart(2, "0");
  return { h: pad(Math.floor(t / 3600)), m: pad(Math.floor((t % 3600) / 60)), s: pad(t % 60) };
}

export function VotacaoAgendada({ inicio, fim }: { inicio: string; fim: string }) {
  const alvo = Date.parse(inicio);
  const [agora, setAgora] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setAgora(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const faltam = agora === null ? null : alvo - agora;
  const mostraContador = faltam !== null && faltam > 0 && faltam < 24 * 3600 * 1000;
  const r = mostraContador && faltam !== null ? restante(faltam) : null;

  return (
    <section className="entra grid justify-items-center gap-5 rounded-2xl bg-surface px-6 py-10 text-center shadow-card dark:ring-1 dark:ring-border">
      <IconeCirculo Icone={Clock3} tamanho="lg" className="text-warning-text" />
      <div className="grid gap-2">
        <h1 className="text-2xl font-bold">A votação ainda não começou.</h1>
        <p className="text-base text-muted">
          Começa {dataHoraExtensa(inicio)}. Você vai poder votar até {dataHoraCurta(fim)}.
        </p>
      </div>

      {r ? (
        <div className="grid gap-2" role="timer" aria-live="off" aria-label="Tempo até o início">
          <div className="flex items-center gap-2 font-display text-5xl font-extrabold tabular">
            <span>{r.h}</span>
            <span className="text-muted/60">:</span>
            <span>{r.m}</span>
            <span className="text-muted/60">:</span>
            <span className="text-primary">{r.s}</span>
          </div>
          <p className="text-sm text-muted">horas · minutos · segundos</p>
        </div>
      ) : null}

      {agora !== null && faltam !== null && faltam <= 0 ? (
        <p className="text-base font-semibold text-success">Já pode votar. Recarregue a página.</p>
      ) : null}
    </section>
  );
}
