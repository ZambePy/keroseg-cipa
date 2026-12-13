import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, Plus } from "lucide-react";
import { andamento, eleicaoDaEmpresa, listarEmpresas, periodo } from "@/lib/dados";
import { dataHoraCurta } from "@/lib/formatar";
import { lerSessaoPainel } from "@/lib/sessao";
import { cn, iniciais } from "@/lib/utils";
import { Bloco, NumeroGrande, Rotulo } from "@/components/shell/bloco";
import { CabecalhoPainel } from "@/components/shell/cabecalho-painel";
import { Grade, SPAN } from "@/components/painel/grade";
import { StatusEleicaoBadge } from "@/components/status-eleicao";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Painel KeroSeg" };

/** Painel da KeroSeg: todas as empresas, o status de cada eleição e a participação. */
export default async function PaginaAdmin() {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "keroseg") redirect("/entrar");

  const empresas = await Promise.all(
    (await listarEmpresas()).map(async (e) => {
      const el = await eleicaoDaEmpresa(e.id);
      const a = el ? await andamento(el.id) : undefined;
      return { empresa: e, eleicao: el, estado: el ? periodo(el) : null, andamento: a };
    }),
  );
  const abertas = empresas.filter((e) => e.estado === "aberta").length;
  const agendadas = empresas.filter((e) => e.estado === "agendada").length;

  return (
    <div className="grid gap-6">
      <CabecalhoPainel titulo="Empresas" subtitulo="Eleições da CIPA que a KeroSeg conduz." pessoa={{ nome: sessao.nome, papel: "KeroSeg" }} />

      <Button asChild className="w-fit">
        <Link href="/admin/empresas/nova">
          <Plus aria-hidden strokeWidth={2} />
          Nova empresa
        </Link>
      </Button>

      {empresas.length === 0 ? (
        <Bloco className="entra max-w-2xl">
          <h2 className="font-display text-xl font-bold">Nenhuma empresa ainda</h2>
          <p className="mt-1 text-base text-muted">Cadastre a primeira empresa. Depois você inclui os funcionários e cria a eleição dela.</p>
        </Bloco>
      ) : null}

      <Grade>
        <Bloco tom="escuro" className={SPAN.terco}>
          <Rotulo>Votações abertas agora</Rotulo>
          <NumeroGrande className="mt-1">{abertas}</NumeroGrande>
          <p className="mt-2 text-sm opacity-75">{agendadas} {agendadas === 1 ? "agendada" : "agendadas"} para os próximos dias</p>
        </Bloco>
        <Bloco className={SPAN.terco}>
          <Rotulo className="text-muted opacity-100">Empresas clientes</Rotulo>
          <NumeroGrande className="mt-1">{empresas.length}</NumeroGrande>
          <p className="mt-2 text-sm text-muted">{empresas.filter((e) => e.eleicao).length} com eleição cadastrada</p>
        </Bloco>
        <Bloco className={SPAN.terco}>
          <Rotulo className="text-muted opacity-100">Funcionários aptos a votar</Rotulo>
          <NumeroGrande className="mt-1">{empresas.reduce((n, e) => n + (e.andamento?.total ?? 0), 0)}</NumeroGrande>
          <p className="mt-2 text-sm text-muted">somando todas as empresas</p>
        </Bloco>

        {empresas.map(({ empresa, eleicao, estado, andamento: a }) => {
          const pct = a && a.total ? Math.round((a.votaram / a.total) * 100) : 0;
          return (
            <Link
              key={empresa.id}
              href={`/admin/empresas/${empresa.id}`}
              className={cn(SPAN.terco, "liftable group flex flex-col rounded-2xl bg-surface p-5 text-foreground shadow-card sm:p-6 dark:ring-1 dark:ring-border")}
            >
              <div className="flex items-start justify-between gap-3">
                <span aria-hidden className="grid size-11 place-items-center rounded-xl bg-brand font-display text-sm font-bold text-brand-foreground">
                  {iniciais(empresa.nomeFantasia || empresa.razaoSocial)}
                </span>
                {estado ? <StatusEleicaoBadge status={estado} /> : null}
              </div>
              <h2 className="mt-4 flex items-center gap-1.5 text-lg font-bold leading-tight">
                {empresa.nomeFantasia || empresa.razaoSocial}
                <ArrowUpRight aria-hidden className="size-4 text-muted transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={2} />
              </h2>
              <p className="text-sm text-muted">
                {eleicao && estado === "aberta" ? `Aberta até ${dataHoraCurta(eleicao.fim)}` : eleicao && estado === "agendada" ? `Começa em ${dataHoraCurta(eleicao.inicio)}` : eleicao ? `Encerrada em ${dataHoraCurta(eleicao.fim)}` : "Sem eleição ainda"}
              </p>
              {eleicao ? (
              <>
              <div className="mt-5 flex items-end justify-between gap-3">
                <p className="font-display text-3xl font-extrabold tabular">
                  {pct}
                  <span className="text-success-mark">%</span>
                </p>
                <p className="text-sm text-muted tabular">
                  {a?.votaram ?? 0} de {a?.total ?? 0} votaram
                </p>
              </div>
              <div aria-hidden className="mt-2 h-2 overflow-hidden rounded-full bg-surface-sunken">
                <div className="h-full rounded-full bg-success-mark" style={{ width: `${pct}%` }} />
              </div>
              </>
              ) : (
                <p className="mt-5 text-sm text-muted">{[empresa.cidade, empresa.uf].filter(Boolean).join(" / ") || "Cadastro feito"}</p>
              )}
            </Link>
          );
        })}
      </Grade>
    </div>
  );
}
