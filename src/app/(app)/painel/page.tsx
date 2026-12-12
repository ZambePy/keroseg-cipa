import type { Metadata } from "next";
import { andamento, resultado } from "@/lib/dados";
import { dataHoraCurta, relativo } from "@/lib/formatar";
import { contextoRh } from "@/lib/painel-rh";
import { urlVotacao } from "@/lib/url";
import { Bloco } from "@/components/shell/bloco";
import { CabecalhoPainel } from "@/components/shell/cabecalho-painel";
import { AtualizarAutomatico } from "@/components/painel/atualizar-automatico";
import { TrilhaEleicao } from "@/components/painel/trilha-eleicao";
import { VisaoGeral } from "@/components/painel/visao-geral";
import { TabelaResultado } from "@/components/resultado/tabela-resultado";
import { EstadoErro } from "@/components/estados";

export const metadata: Metadata = { title: "Painel da empresa" };

/*
 * Visão geral do painel da empresa. Mostra só o andamento: quem votou, quem falta,
 * participação geral e por setor. Antes do fim não existe contagem em lugar nenhum desta página.
 */
export default async function PaginaPainel() {
  const { sessao, empresa, eleicao, estado } = await contextoRh();
  if (!empresa || !eleicao || !estado) {
    return <EstadoErro titulo="Nenhuma eleição cadastrada." descricao="A KeroSeg ainda não configurou a eleição da sua empresa." />;
  }

  const dados = (await andamento(eleicao.id))!;
  const res = estado === "encerrada" ? await resultado(eleicao.id) : undefined;
  const url = await urlVotacao(eleicao.token);

  return (
    <div className="grid gap-4">
      <CabecalhoPainel
        className="mb-2"
        titulo={empresa.razaoSocial}
        subtitulo={<>Eleição da CIPA · {estado === "aberta" ? <>aberta até {dataHoraCurta(eleicao.fim)}</> : estado === "agendada" ? <>começa em {dataHoraCurta(eleicao.inicio)}</> : <>encerrada em {dataHoraCurta(eleicao.fim)}</>}</>}
        pessoa={{ nome: sessao.nome, papel: "RH" }}
        acoes={estado === "aberta" ? <AtualizarAutomatico /> : undefined}
      />

      <TrilhaEleicao estado={estado} />

      {res ? (
        <Bloco className="entra">
          <h2 className="font-display text-2xl font-bold">Resultado</h2>
          <p className="mb-5 text-base text-muted">Apurado depois do fim do prazo. O mesmo resultado aparece no link da votação.</p>
          <TabelaResultado resultado={res} />
        </Bloco>
      ) : null}

      <VisaoGeral
        linhas={dados.linhas}
        setores={dados.porSetor.map((s) => s.setor)}
        estado={estado}
        bloqueiosHoje={dados.bloqueiosHoje}
        agora={{
          quando: relativo(estado === "agendada" ? eleicao.inicio : eleicao.fim),
          prazo: `De ${dataHoraCurta(eleicao.inicio)} até ${dataHoraCurta(eleicao.fim)}`,
          lembrete: `Lembrete: a votação da CIPA da ${empresa.razaoSocial} vai até ${dataHoraCurta(eleicao.fim)}. Quem ainda não votou leva menos de um minuto, pelo celular: ${url}`,
        }}
      />
    </div>
  );
}
