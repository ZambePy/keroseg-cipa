import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import QRCode from "qrcode";
import { buscarEmpresa } from "@/lib/dados";
import { lerSessaoPainel } from "@/lib/sessao";
import { buscarCurso, buscarTurma, listaDaTurma, resumoTurma } from "@/lib/treinamentos";
import { urlVotacao } from "@/lib/url";
import { AtualizarAutomatico } from "@/components/painel/atualizar-automatico";
import { BotaoCopiar } from "@/components/painel/botao-copiar";
import { CabecalhoPainel } from "@/components/shell/cabecalho-painel";
import { ControleFase } from "@/components/treinamento/controle-fase";
import { DetalheTurma } from "@/components/treinamento/detalhe-turma";
import { definirFase } from "../actions";

export const metadata: Metadata = { title: "Turma de treinamento" };
export const dynamic = "force-dynamic";

/** A turma vista por quem conduz: QR code da sala, fase e lista ao vivo. */
export default async function PaginaTurmaAdmin({ params }: PageProps<"/admin/treinamentos/[id]">) {
  const { id } = await params;
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "keroseg") redirect("/entrar");
  const turma = buscarTurma(id);
  const curso = turma ? buscarCurso(turma.cursoId) : undefined;
  if (!turma || !curso) notFound();
  const empresa = await buscarEmpresa(turma.empresaId);

  const url = (await urlVotacao(turma.token)).replace(`/v/${turma.token}`, `/t/${turma.token}`);
  const qr = await QRCode.toString(url, { type: "svg", margin: 1, color: { dark: "#061430", light: "#FFFFFF" } });

  return (
    <div className="grid gap-4">
      <Link href="/admin/treinamentos" className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-muted hover:text-foreground">
        <ArrowLeft aria-hidden className="size-4" strokeWidth={2} /> Treinamentos
      </Link>
      <CabecalhoPainel className="mb-2" titulo={`${curso.norma} ${curso.nome}`} subtitulo={empresa?.razaoSocial} pessoa={{ nome: sessao.nome, papel: "KeroSeg" }} />

      <div className="grid gap-4 xl:grid-cols-12">
        <section className="grid gap-4 rounded-2xl bg-surface/90 p-5 shadow-card sm:p-6 xl:col-span-8 dark:ring-1 dark:ring-border">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold">Condução da turma</h2>
            {turma.fase !== "encerrada" ? <AtualizarAutomatico intervaloMs={15_000} /> : null}
          </div>
          <ControleFase atual={turma.fase} acao={definirFase.bind(null, turma.id)} />
          <p className="text-sm text-muted">
            Instrutor: {turma.instrutor.nome}. Responsável técnico: {turma.responsavelTecnico.nome}. {curso.cargaHoras} horas.
          </p>
        </section>

        <section className="flex items-center gap-5 rounded-2xl bg-kero-azul p-5 text-white shadow-card sm:p-6 xl:col-span-4">
          <span role="img" aria-label="QR code da turma" className="block w-32 shrink-0 rounded-xl bg-white p-2 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: qr }} />
          <div className="grid min-w-0 gap-2">
            <h2 className="font-display text-xl leading-tight font-bold">QR code da sala</h2>
            <p className="text-sm text-white/85">O participante aponta a câmera, entra com o CPF e registra a presença.</p>
            <p className="text-xs break-all text-white/70">{url}</p>
            <BotaoCopiar texto={url} rotulo="Copiar link" aviso="Link da turma copiado." size="sm" className="w-fit bg-white text-[#0b1f3f] hover:bg-white/90" />
          </div>
        </section>
      </div>

      <DetalheTurma turma={turma} curso={curso} resumo={resumoTurma(turma.id)} linhas={listaDaTurma(turma.id)} />
    </div>
  );
}
