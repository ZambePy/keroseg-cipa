import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { dataHoraCurta } from "@/lib/formatar";
import { FASE } from "@/lib/treinamentos/textos";
import type { Curso, ResumoTurma, Turma } from "@/lib/treinamentos/tipos";
import { Badge } from "@/components/ui/badge";

/** Cartão de uma turma, para as listas do RH e da KeroSeg. */
export function CartaoTurma({ turma, curso, resumo, href, empresa }: { turma: Turma; curso: Pick<Curso, "norma" | "nome" | "cargaHoras">; resumo: ResumoTurma; href: string; empresa?: string }) {
  const pct = resumo.inscritos ? Math.round((resumo.presentes / resumo.inscritos) * 100) : 0;
  return (
    <Link href={href} className="liftable group flex h-full flex-col rounded-2xl bg-surface/90 p-5 text-foreground shadow-card sm:p-6 dark:ring-1 dark:ring-border">
      <div className="flex items-start justify-between gap-3">
        <span className="font-display text-2xl font-extrabold text-success dark:text-success-mark">{curso.norma}</span>
        <Badge variant={FASE[turma.fase].tom}>{FASE[turma.fase].rotulo}</Badge>
      </div>
      <h3 className="mt-2 flex items-center gap-1.5 text-lg leading-tight font-bold">
        {curso.nome}
        <ArrowUpRight aria-hidden className="size-4 shrink-0 text-muted transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={2} />
      </h3>
      <p className="text-sm text-muted tabular">
        {empresa ? `${empresa} · ` : ""}
        {dataHoraCurta(turma.inicio)} · {curso.cargaHoras} h
      </p>
      <div className="mt-auto pt-5">
        <p className="flex items-baseline justify-between text-sm text-muted tabular">
          <span>
            <span className="font-display text-2xl font-extrabold text-foreground">{resumo.presentes}</span> de {resumo.inscritos} presentes
          </span>
          <span>{resumo.certificados} {resumo.certificados === 1 ? "certificado" : "certificados"}</span>
        </p>
        <div aria-hidden className="mt-2 h-2 overflow-hidden rounded-full bg-surface-sunken">
          <div className="h-full rounded-full bg-success-mark" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </Link>
  );
}
