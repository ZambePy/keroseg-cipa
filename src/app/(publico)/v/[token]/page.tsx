import type { Metadata } from "next";
import { buscarEmpresa, eleicaoPorToken, eleitoresDeTeste, periodo, resultado, sessaoValida } from "@/lib/dados";
import { MODO_DEMO } from "@/lib/demo";
import { lerSessaoVoto } from "@/lib/sessao";
import { CabecalhoEleicao } from "@/components/votacao/cabecalho-eleicao";
import { PortaSessao } from "@/components/votacao/porta-sessao";
import { Cedula } from "@/components/votacao/cedula";
import { EntradaEleitor } from "@/components/votacao/entrada-eleitor";
import { LinkInvalido } from "@/components/votacao/link-invalido";
import { ResultadoPublico } from "@/components/votacao/resultado-publico";
import { VotacaoAgendada } from "@/components/votacao/votacao-agendada";
import { RodapeKeroseg } from "@/components/marca/rodape-keroseg";
import { confirmarVoto, entrarParaVotar, sairDaVotacao } from "./actions";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/v/[token]">): Promise<Metadata> {
  const { token } = await params;
  const el = await eleicaoPorToken(token);
  const empresa = el ? await buscarEmpresa(el.empresaId) : undefined;
  return { title: empresa ? `Eleição da CIPA · ${empresa.razaoSocial}` : "Eleição da CIPA" };
}

export default async function PaginaVotacao({ params }: PageProps<"/v/[token]">) {
  const { token } = await params;
  const el = await eleicaoPorToken(token);
  const empresa = el ? await buscarEmpresa(el.empresaId) : undefined;

  if (!el || !empresa) return <LinkInvalido />;

  const estado = periodo(el);
  const sessaoId = await lerSessaoVoto(token);
  const sessao = sessaoId ? await sessaoValida(sessaoId) : undefined;

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pt-4 pb-8 sm:max-w-lg sm:pt-8">
        <CabecalhoEleicao empresa={empresa.razaoSocial} logoUrl={empresa.logoUrl} eleicao={el} estado={estado} />

        <div className="mt-6 flex-1">
          {estado === "agendada" ? <VotacaoAgendada inicio={el.inicio} fim={el.fim} /> : null}

          {estado === "encerrada" ? <ResultadoPublico fim={el.fim} resultado={await resultado(el.id)} /> : null}

          {estado === "aberta" && !sessao ? (
            <EntradaEleitor
              acao={entrarParaVotar.bind(null, token)}
              token={token}
              fim={el.fim}
              eleitoresDeTeste={MODO_DEMO ? await eleitoresDeTeste(token) : []}
            />
          ) : null}

          {estado === "aberta" && sessao ? (
            <PortaSessao token={token} acaoSair={sairDaVotacao.bind(null, token)}>
              <Cedula sessao={sessao} fim={el.fim} acaoVotar={confirmarVoto.bind(null, token)} acaoSair={sairDaVotacao.bind(null, token)} />
            </PortaSessao>
          ) : null}
        </div>

        <RodapeKeroseg className="mt-10" />
      </div>
    </div>
  );
}
