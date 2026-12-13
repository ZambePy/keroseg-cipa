import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Users } from "lucide-react";
import { andamento, buscarEmpresa, candidatosDaEleicao, eleicaoDaEmpresa, periodo, resultado } from "@/lib/dados";
import { paraInputLocal } from "@/lib/formatar";
import { lerSessaoPainel } from "@/lib/sessao";
import { iniciais } from "@/lib/utils";
import { Bloco } from "@/components/shell/bloco";
import { CabecalhoPainel } from "@/components/shell/cabecalho-painel";
import { PainelParticipacao } from "@/components/painel-participacao";
import { AtualizarAutomatico } from "@/components/painel/atualizar-automatico";
import { CartaoLink } from "@/components/painel/cartao-link";
import { CartaoPeriodo } from "@/components/painel/cartao-periodo";
import { FormularioPeriodo } from "@/components/painel/formulario-periodo";
import { Grade, SPAN } from "@/components/painel/grade";
import { ListaAndamento } from "@/components/painel/lista-andamento";
import { PorSetor } from "@/components/painel/por-setor";
import { TabelaResultado } from "@/components/resultado/tabela-resultado";
import { salvarPeriodo } from "./actions";

export async function generateMetadata({ params }: PageProps<"/admin/empresas/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: (await buscarEmpresa(id))?.razaoSocial ?? "Empresa" };
}

/** Página da empresa na KeroSeg: período, link + QR, participação, andamento e resultado. */
export default async function PaginaEmpresa({ params }: PageProps<"/admin/empresas/[id]">) {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "keroseg") redirect("/entrar");

  const { id } = await params;
  const empresa = await buscarEmpresa(id);
  const eleicao = empresa ? await eleicaoDaEmpresa(empresa.id) : undefined;
  if (!empresa) notFound();

  const cnpj = empresa.cnpj.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
  if (!eleicao) {
    return (
      <div className="grid gap-6">
        <Link href="/admin" className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-muted hover:text-foreground">
          <ArrowLeft aria-hidden className="size-4" strokeWidth={2} />
          Empresas
        </Link>
        <CabecalhoPainel titulo={empresa.nomeFantasia || empresa.razaoSocial} subtitulo={`CNPJ ${cnpj}`} pessoa={{ nome: sessao.nome, papel: "KeroSeg" }} />
        <Grade>
          <Bloco titulo="Dados da empresa" className={SPAN.metade}>
            <dl className="grid gap-3 text-base">
              {[
                ["Razão social", empresa.razaoSocial],
                ["Nome fantasia", empresa.nomeFantasia],
                ["CNPJ", cnpj],
                ["Cidade", [empresa.cidade, empresa.uf].filter(Boolean).join(" / ")],
                ["E-mail do RH", empresa.emailRh],
              ].map(([rotulo, valor]) => (
                <div key={rotulo} className="grid gap-0.5">
                  <dt className="text-sm text-muted">{rotulo}</dt>
                  <dd className="font-semibold break-words">{valor || "Não informado"}</dd>
                </div>
              ))}
            </dl>
          </Bloco>
          <Bloco tom="escuro" titulo="Próximos passos" className={SPAN.metade}>
            <ol className="grid gap-3 text-base">
              <li>1. Incluir os funcionários da empresa.</li>
              <li>2. Criar a eleição: período, vagas e candidatos.</li>
              <li>3. Mandar o link de votação para o RH.</li>
            </ol>
            <p className="mt-4 text-sm opacity-75">O cadastro de funcionários e o da eleição ainda estão em construção.</p>
          </Bloco>
        </Grade>
      </div>
    );
  }

  const estado = periodo(eleicao);
  const dados = (await andamento(eleicao.id))!;
  const candidatos = await candidatosDaEleicao(eleicao.id);
  const res = estado === "encerrada" ? await resultado(eleicao.id) : undefined;
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const url = `${base}/v/${eleicao.token}`;

  return (
    <div className="grid gap-6">
      <Link href="/admin" className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-muted hover:text-foreground">
        <ArrowLeft aria-hidden className="size-4" strokeWidth={2} />
        Empresas
      </Link>
      <CabecalhoPainel
        titulo={empresa.razaoSocial}
        subtitulo={`CNPJ ${cnpj}`}
        pessoa={{ nome: sessao.nome, papel: "KeroSeg" }}
        acoes={estado === "aberta" ? <AtualizarAutomatico /> : undefined}
      />

      {res ? (
        <Bloco className="entra">
          <h2 className="font-display text-2xl font-bold">Resultado</h2>
          <p className="mb-5 text-base text-muted">Apurado depois do fim do prazo.</p>
          <TabelaResultado resultado={res} />
        </Bloco>
      ) : null}

      <Grade>
        <CartaoPeriodo eleicao={eleicao} estado={estado} className={SPAN.terco} />
        <PainelParticipacao votaram={dados.votaram} total={dados.total} className={SPAN.terco} />
        <CartaoLink url={url} className={SPAN.terco} />

        <Bloco titulo="Período da votação" className={SPAN.metade}>
          <FormularioPeriodo acao={salvarPeriodo.bind(null, empresa.id)} inicio={paraInputLocal(eleicao.inicio)} fim={paraInputLocal(eleicao.fim)} travado={estado !== "agendada"} />
        </Bloco>

        <Bloco titulo={`Candidatos (${candidatos.length})`} className={SPAN.metade}>
          <ul className="grid gap-2 sm:grid-cols-2">
            {candidatos.map((c) => (
              <li key={c.id} className="flex items-center gap-3 rounded-xl bg-surface-sunken p-3">
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-brand font-display text-xs font-bold text-brand-foreground">
                  {iniciais(c.funcionario.nome)}
                </span>
                <span className="grid min-w-0 leading-tight">
                  <span className="truncate font-semibold">{c.apelido}</span>
                  <span className="truncate text-sm text-muted">
                    {c.funcionario.nome} · {c.funcionario.setor}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">{eleicao.titulares} {eleicao.titulares === 1 ? "vaga de titular" : "vagas de titular"} e o mesmo número de suplentes.</p>
        </Bloco>

        <Bloco titulo="Por setor" className={SPAN.terco}>
          <PorSetor setores={dados.porSetor} />
        </Bloco>
        <Bloco
          titulo={
            <span className="inline-flex items-center gap-2">
              <Users aria-hidden className="size-4 text-muted" strokeWidth={1.75} />
              Funcionários
            </span>
          }
          className={SPAN.doisTercos}
        >
          <ListaAndamento linhas={dados.linhas} setores={dados.porSetor.map((s) => s.setor)} />
        </Bloco>
      </Grade>
    </div>
  );
}
