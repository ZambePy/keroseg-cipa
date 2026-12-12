import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { andamento, buscarEmpresa, eleicaoDaEmpresa, periodo, resultado } from "@/lib/dados";
import { dataHoraCurta } from "@/lib/formatar";
import { lerSessaoPainel } from "@/lib/sessao";
import { Bloco, NumeroGrande, Rotulo } from "@/components/shell/bloco";
import { CabecalhoPainel } from "@/components/shell/cabecalho-painel";
import { PainelParticipacao } from "@/components/painel-participacao";
import { AtualizarAutomatico } from "@/components/painel/atualizar-automatico";
import { CartaoPeriodo } from "@/components/painel/cartao-periodo";
import { Grade, SPAN } from "@/components/painel/grade";
import { ListaAndamento } from "@/components/painel/lista-andamento";
import { PorSetor } from "@/components/painel/por-setor";
import { TabelaResultado } from "@/components/resultado/tabela-resultado";
import { EstadoErro } from "@/components/estados";

export const metadata: Metadata = { title: "Painel da empresa" };

/*
 * Painel do RH. Mostra só o andamento: quem votou, quem falta, participação
 * geral e por setor. Antes do fim não existe contagem em lugar nenhum desta página.
 */
export default async function PaginaPainel() {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "rh" || !sessao.empresaId) redirect("/entrar");

  const empresa = await buscarEmpresa(sessao.empresaId);
  const eleicao = empresa ? await eleicaoDaEmpresa(empresa.id) : undefined;
  if (!empresa || !eleicao) {
    return <EstadoErro titulo="Nenhuma eleição cadastrada." descricao="A KeroSeg ainda não configurou a eleição da sua empresa." />;
  }

  const estado = periodo(eleicao);
  const dados = (await andamento(eleicao.id))!;
  const res = estado === "encerrada" ? await resultado(eleicao.id) : undefined;
  const faltam = dados.total - dados.votaram;

  return (
    <div className="grid gap-6">
      <CabecalhoPainel
        titulo={empresa.razaoSocial}
        subtitulo={<>Eleição da CIPA · {estado === "aberta" ? <>aberta até {dataHoraCurta(eleicao.fim)}</> : estado === "agendada" ? <>começa em {dataHoraCurta(eleicao.inicio)}</> : <>encerrada em {dataHoraCurta(eleicao.fim)}</>}</>}
        pessoa={{ nome: sessao.nome, papel: "RH" }}
        acoes={estado === "aberta" ? <AtualizarAutomatico /> : undefined}
      />

      {res ? (
        <Bloco className="entra">
          <h2 className="font-display text-2xl font-bold">Resultado</h2>
          <p className="mb-5 text-base text-muted">Apurado depois do fim do prazo. O mesmo resultado aparece no link da votação.</p>
          <TabelaResultado resultado={res} />
        </Bloco>
      ) : null}

      <Grade>
        <CartaoPeriodo eleicao={eleicao} estado={estado} className={SPAN.terco} />
        <PainelParticipacao votaram={dados.votaram} total={dados.total} className={SPAN.terco} />
        <Bloco className={SPAN.terco}>
          <Rotulo className="text-muted opacity-100">Faltam votar</Rotulo>
          <NumeroGrande className="mt-1">{faltam}</NumeroGrande>
          <p className="mt-2 text-sm text-muted">de {dados.total} funcionários</p>
          <div className="mt-auto flex items-center gap-2 pt-4 text-sm text-muted">
            <ShieldAlert aria-hidden className="size-4 shrink-0" strokeWidth={1.75} />
            {dados.bloqueiosHoje === 0 ? "Nenhum bloqueio por tentativas hoje" : `${dados.bloqueiosHoje} ${dados.bloqueiosHoje === 1 ? "bloqueio" : "bloqueios"} por tentativas hoje`}
          </div>
        </Bloco>

        <Bloco titulo="Por setor" className={SPAN.terco}>
          <PorSetor setores={dados.porSetor} />
        </Bloco>
        <Bloco titulo="Funcionários" className={SPAN.doisTercos}>
          <ListaAndamento linhas={dados.linhas} setores={dados.porSetor.map((s) => s.setor)} />
        </Bloco>
      </Grade>
    </div>
  );
}
