import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * Pedaços do próprio produto em miniatura, para a página inicial mostrar
 * o que cada passo é (em vez de uma ilustração genérica). Só visual, sem interação.
 */

function Moldura({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div aria-hidden className={cn("rounded-2xl bg-surface p-4 shadow-card dark:ring-1 dark:ring-border", className)}>
      {children}
    </div>
  );
}

export function MiniPeriodo() {
  return (
    <Moldura>
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold">Período da votação</p>
        <span className="rounded-full bg-warning-soft px-2 py-0.5 text-[11px] font-semibold text-warning-text">Agendada</span>
      </div>
      <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(110px,1fr))] gap-2">
        <div className="min-w-0 rounded-lg border border-border px-3 py-2">
          <p className="text-[11px] text-muted">Início</p>
          <p className="truncate text-sm font-semibold tabular">09/12 às 08:00</p>
        </div>
        <div className="min-w-0 rounded-lg border border-border px-3 py-2">
          <p className="text-[11px] text-muted">Fim</p>
          <p className="truncate text-sm font-semibold tabular">10/12 às 17:00</p>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-primary-foreground">
        <span className="size-7 shrink-0 rounded bg-white/90" />
        <span className="min-w-0 truncate text-xs">cipa.keroseg.com.br/v/rio-claro-2026</span>
      </div>
    </Moldura>
  );
}

export function MiniCedula() {
  const opcoes = [
    { ini: "SL", nome: "Cacheta", sub: "Sérgio Aparecido Lima", marcado: true },
    { ini: "MS", nome: "Cida", sub: "Maria Aparecida Santos", marcado: false },
  ];
  return (
    <Moldura>
      <p className="text-sm font-bold">Olá, Josias. Escolha seu candidato.</p>
      <ul className="mt-3 grid gap-2">
        {opcoes.map((o) => (
          <li key={o.nome} className={cn("flex items-center gap-3 rounded-xl border-2 p-2.5", o.marcado ? "border-primary bg-primary-soft" : "border-border")}>
            <span className={cn("grid size-8 place-items-center rounded-full font-display text-[11px] font-bold", o.marcado ? "bg-primary text-primary-foreground" : "bg-brand text-brand-foreground")}>{o.ini}</span>
            <span className="grid min-w-0 flex-1 leading-tight">
              <span className="font-display text-sm font-semibold">{o.nome}</span>
              <span className="truncate text-[11px] text-muted">{o.sub}</span>
            </span>
            <span className={cn("grid size-5 place-items-center rounded-full border-2", o.marcado ? "border-primary bg-primary" : "border-input")}>
              {o.marcado ? <Check className="size-3 text-primary-foreground" strokeWidth={3} /> : null}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-3 rounded-lg bg-primary py-2 text-center text-xs font-semibold text-primary-foreground">Continuar</div>
    </Moldura>
  );
}

export function MiniResultado() {
  const linhas = [
    { nome: "Zé Roberto", votos: 3, pct: 100, papel: "Titular" },
    { nome: "Débora", votos: 2, pct: 66, papel: "Suplente" },
    { nome: "Ivan", votos: 1, pct: 33, papel: "" },
  ];
  return (
    <Moldura>
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold">Resultado</p>
        <span className="rounded-full bg-surface-sunken px-2 py-0.5 text-[11px] font-semibold text-muted">Encerrada</span>
      </div>
      <ul className="mt-3 grid gap-2.5">
        {linhas.map((l) => (
          <li key={l.nome} className="grid gap-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold">
                {l.nome}
                {l.papel ? <span className="ml-1.5 rounded-full bg-primary-soft px-1.5 py-0.5 text-[10px] font-semibold text-primary">{l.papel}</span> : null}
              </span>
              <span className="text-muted tabular">{l.votos} {l.votos === 1 ? "voto" : "votos"}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-surface-sunken">
              <div className={cn("h-full rounded-full", l.papel ? "bg-primary" : "bg-muted/40")} style={{ width: `${l.pct}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </Moldura>
  );
}

/** Diagrama do voto secreto: dois registros separados, nada ligando um ao outro. */
export function DiagramaVotoSecreto() {
  return (
    <div aria-hidden className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
      <div className="rounded-2xl bg-surface p-4 shadow-card dark:ring-1 dark:ring-border">
        <p className="text-xs font-semibold text-muted">participacao</p>
        <ul className="mt-2 grid gap-1.5 text-xs tabular">
          <li className="flex justify-between rounded-lg bg-surface-sunken px-2.5 py-1.5"><span>Josias F. Nunes</span><span className="text-muted">06/12</span></li>
          <li className="flex justify-between rounded-lg bg-surface-sunken px-2.5 py-1.5"><span>Maria A. Santos</span><span className="text-muted">06/12</span></li>
          <li className="flex justify-between rounded-lg bg-surface-sunken px-2.5 py-1.5"><span>Edinaldo S. Rocha</span><span className="text-muted">06/12</span></li>
        </ul>
        <p className="mt-2 text-[11px] text-muted">quem votou e o dia</p>
      </div>
      <div className="grid justify-items-center gap-1 text-center">
        <span className="rounded-full border-2 border-dashed border-danger/60 px-3 py-1 text-xs font-semibold text-danger">sem ligação</span>
      </div>
      <div className="rounded-2xl bg-surface p-4 shadow-card dark:ring-1 dark:ring-border">
        <p className="text-xs font-semibold text-muted">votos</p>
        <ul className="mt-2 grid gap-1.5 text-xs tabular">
          <li className="flex justify-between rounded-lg bg-surface-sunken px-2.5 py-1.5"><span className="text-muted">a3f1…</span><span>Cida</span></li>
          <li className="flex justify-between rounded-lg bg-surface-sunken px-2.5 py-1.5"><span className="text-muted">9c07…</span><span>em branco</span></li>
          <li className="flex justify-between rounded-lg bg-surface-sunken px-2.5 py-1.5"><span className="text-muted">e52b…</span><span>Cacheta</span></li>
        </ul>
        <p className="mt-2 text-[11px] text-muted">em quem, sem nome, sem hora, em ordem aleatória</p>
      </div>
    </div>
  );
}
