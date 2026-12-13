import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Users } from "lucide-react";
import { andamento, buscarEmpresa, candidatosDaEleicao, eleicaoDaEmpresa, listarFuncionarios, periodo, resultado } from "@/lib/dados";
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
import { FormularioEleicao } from "@/components/admin/formulario-eleicao";
import { IncluirCandidato } from "@/components/admin/incluir-candidato";
import { EnviarImagem } from "@/components/perfil/enviar-imagem";
import { Button } from "@/components/ui/button";
import { enviarLogo, removerLogo } from "@/app/(app)/imagens-acoes";
import { criarEleicaoAcao, incluirCandidatoAcao, removerCandidatoAcao, salvarPeriodo } from "./actions";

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
  const funcionarios = await listarFuncionarios(empresa.id);
  const ativos = funcionarios.filter((f) => f.ativo !== false);
  const linkFuncionarios = (
    <Button asChild variant="secondary" size="sm">
      <Link href={`/admin/empresas/${empresa.id}/funcionarios`}>{funcionarios.length === 0 ? "Incluir funcionários" : "Gerenciar funcionários"}</Link>
    </Button>
  );

  const nomeEmpresa = empresa.nomeFantasia || empresa.razaoSocial;
  const logo = (
    <EnviarImagem nome="logo" de={nomeEmpresa} atual={empresa.logoUrl} modo="conter" enviar={enviarLogo.bind(null, empresa.id)} remover={removerLogo.bind(null, empresa.id)} />
  );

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
            <div className="mb-5">{logo}</div>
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
          <Bloco tom="escuro" titulo="Funcionários" className={SPAN.metade}>
            <p className="font-display text-5xl font-extrabold tabular">{ativos.length}</p>
            <p className="mt-1 mb-4 text-base opacity-80">
              {funcionarios.length === 0 ? "Primeiro passo: inclua quem pode votar." : ativos.length === 1 ? "pessoa pode votar." : "pessoas podem votar."}
            </p>
            {linkFuncionarios}
          </Bloco>
          <Bloco titulo="Criar a eleição" className={SPAN.cheio}>
            {ativos.length === 0 ? (
              <p className="text-base text-muted">Inclua os funcionários antes de criar a eleição.</p>
            ) : (
              <FormularioEleicao acao={criarEleicaoAcao.bind(null, empresa.id)} />
            )}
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
          {candidatos.length === 0 ? (
            <p className="mb-3 text-base text-muted">
              {estado === "agendada" ? "Nenhum candidato ainda. Inclua antes de a votação abrir." : "Esta eleição não tem candidatos."}
            </p>
          ) : null}
          <ul className="grid gap-2 sm:grid-cols-2">
            {candidatos.map((c) => (
              <li key={c.id} className="flex items-start gap-3 rounded-xl bg-surface-sunken p-3">
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-brand font-display text-xs font-bold text-brand-foreground">
                  {iniciais(c.funcionario.nome)}
                </span>
                <span className="grid min-w-0 gap-0.5 leading-tight">
                  <span className="font-semibold break-words">{c.apelido}</span>
                  <span className="text-sm text-muted break-words">
                    {c.funcionario.nome} · {c.funcionario.setor}
                  </span>
                </span>
                {estado === "agendada" ? (
                  <form action={removerCandidatoAcao.bind(null, empresa.id, eleicao.id, c.id)} className="ml-auto">
                    <Button type="submit" variant="ghost" size="sm" aria-label={`Remover ${c.apelido} dos candidatos`}>
                      Remover
                    </Button>
                  </form>
                ) : null}
              </li>
            ))}
          </ul>
          {estado === "agendada" ? (
            <div className="mt-4">
              <IncluirCandidato
                acao={incluirCandidatoAcao.bind(null, empresa.id, eleicao.id)}
                funcionarios={ativos.filter((f) => !candidatos.some((c) => c.funcionarioId === f.id)).map((f) => ({ id: f.id, nome: f.nome, setor: f.setor }))}
              />
            </div>
          ) : null}
          <p className="mt-3 text-sm text-muted">
            {eleicao.titulares} {eleicao.titulares === 1 ? "vaga de titular" : "vagas de titular"} e{" "}
            {eleicao.suplentes === undefined ? "o mesmo número de suplentes" : `${eleicao.suplentes} de suplente`}.
          </p>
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
          acao={linkFuncionarios}
          className={SPAN.doisTercos}
        >
          <ListaAndamento linhas={dados.linhas} setores={dados.porSetor.map((s) => s.setor)} />
        </Bloco>

        <Bloco titulo="Logo da empresa" className={estado === "encerrada" ? SPAN.terco : SPAN.cheio}>
          {logo}
          <p className="mt-3 text-sm text-muted">Aparece no topo da tela de votação, ao lado do nome da empresa.</p>
        </Bloco>
        {estado === "encerrada" ? (
          <Bloco titulo="Nova eleição" className={SPAN.doisTercos}>
            <p className="mb-4 text-base text-muted">
              Esta eleição terminou. Ao criar a próxima, esta página passa a mostrar a nova; o resultado desta continua no link dela.
            </p>
            {ativos.length === 0 ? <p className="text-base text-muted">Inclua os funcionários antes de criar a eleição.</p> : <FormularioEleicao acao={criarEleicaoAcao.bind(null, empresa.id)} />}
          </Bloco>
        ) : null}
      </Grade>
    </div>
  );
}
