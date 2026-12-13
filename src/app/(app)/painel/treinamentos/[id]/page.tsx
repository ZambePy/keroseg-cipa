import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { contextoRh } from "@/lib/painel-rh";
import { buscarCurso, buscarTurma, listaDaTurma, resumoTurma } from "@/lib/treinamentos";
import { FASE } from "@/lib/treinamentos/textos";
import { AtualizarAutomatico } from "@/components/painel/atualizar-automatico";
import { CabecalhoPainel } from "@/components/shell/cabecalho-painel";
import { DetalheTurma } from "@/components/treinamento/detalhe-turma";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Turma de treinamento" };
export const dynamic = "force-dynamic";

/** A turma vista pelo RH: presença, notas e certificados. Só da própria empresa. */
export default async function PaginaTurmaRh({ params }: PageProps<"/painel/treinamentos/[id]">) {
  const { id } = await params;
  const { sessao, empresa } = await contextoRh();
  const turma = buscarTurma(id);
  const curso = turma ? buscarCurso(turma.cursoId) : undefined;
  if (!turma || !curso || !empresa || turma.empresaId !== empresa.id) notFound();

  return (
    <div className="grid gap-4">
      <Link href="/painel/treinamentos" className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-muted hover:text-foreground">
        <ArrowLeft aria-hidden className="size-4" strokeWidth={2} /> Treinamentos
      </Link>
      <CabecalhoPainel
        className="mb-2"
        titulo={`${curso.norma} ${curso.nome}`}
        subtitulo={<Badge variant={FASE[turma.fase].tom}>{FASE[turma.fase].rotulo}</Badge>}
        pessoa={{ nome: sessao.nome, papel: "RH" }}
      />
      {turma.fase !== "encerrada" ? <AtualizarAutomatico /> : null}
      <DetalheTurma turma={turma} curso={curso} resumo={resumoTurma(turma.id)} linhas={listaDaTurma(turma.id)} />
    </div>
  );
}
