import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { dataHoraLonga } from "@/lib/formatar";
import type { Curso, LinhaTurma, ResumoTurma, Turma } from "@/lib/treinamentos/tipos";
import { cn } from "@/lib/utils";

const hora = (iso: string) => new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(new Date(iso));

/** Lista de presença, notas e certificados de uma turma. O RH e a KeroSeg veem a mesma lista. */
export function DetalheTurma({ turma, curso, resumo, linhas }: { turma: Turma; curso: Pick<Curso, "norma" | "nome" | "cargaHoras">; resumo: ResumoTurma; linhas: LinhaTurma[] }) {
  const numeros = [
    { rotulo: "Inscritos", valor: resumo.inscritos },
    { rotulo: "Presentes", valor: resumo.presentes },
    { rotulo: "Aprovados", valor: resumo.aprovados },
    { rotulo: "Certificados", valor: resumo.certificados },
  ];
  return (
    <div className="grid gap-4">
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {numeros.map((n, i) => (
          <div key={n.rotulo} className={cn("entra rounded-2xl p-5 shadow-card", i === 1 ? "bg-brand text-brand-foreground" : "bg-surface/90 dark:ring-1 dark:ring-border")} style={{ "--i": i } as React.CSSProperties}>
            <dt className={cn("text-sm font-semibold", i === 1 ? "text-brand-foreground/75" : "text-muted")}>{n.rotulo}</dt>
            <dd className="font-display text-4xl leading-tight font-extrabold tabular">{n.valor}</dd>
          </div>
        ))}
      </dl>

      <section className="rounded-2xl bg-surface/90 shadow-card dark:ring-1 dark:ring-border">
        <header className="grid gap-0.5 p-5 pb-3 sm:px-6">
          <h2 className="font-display text-xl font-bold">Lista de presença</h2>
          <p className="text-sm text-muted">
            {curso.norma} {curso.nome} · {dataHoraLonga(turma.inicio)} · {turma.local}
          </p>
        </header>
        <ul className="divide-y divide-border">
          {linhas.map((l) => (
            <li key={l.funcionarioId} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-5 py-3.5 sm:grid-cols-[auto_minmax(0,1fr)_7rem_5rem_7rem] sm:gap-x-5 sm:px-6">
              <span aria-hidden className={cn("grid size-8 place-items-center rounded-full", l.presenteEm ? "bg-success-mark text-white" : "bg-surface-sunken text-muted")}>
                {l.presenteEm ? <Check className="size-4" strokeWidth={3} /> : <Minus className="size-4" strokeWidth={2} />}
              </span>
              <div className="grid min-w-0 leading-tight">
                <p className="font-semibold">{l.nome}</p>
                <p className="text-sm text-muted">
                  {l.setor} · {l.funcao}
                </p>
              </div>
              <p className="text-sm text-muted tabular">{l.presenteEm ? `Presente às ${hora(l.presenteEm)}` : "Sem presença"}</p>
              <p className="col-start-2 text-sm tabular sm:col-start-auto">
                {l.nota === null ? <span className="text-muted">Sem nota</span> : <span className={cn("font-bold", l.aprovado ? "text-success dark:text-success-mark" : "text-warning-text")}>Nota {l.nota.toLocaleString("pt-BR")}</span>}
              </p>
              <p className="text-sm">
                {l.certificado ? (
                  <Link href={`/certificado/${l.certificado}`} className="font-semibold text-primary underline underline-offset-4">
                    Certificado
                  </Link>
                ) : (
                  <span className="text-muted">Sem certificado</span>
                )}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
