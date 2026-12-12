import type { Metadata } from "next";
import { contextoRh } from "@/lib/painel-rh";
import { CabecalhoPainel } from "@/components/shell/cabecalho-painel";
import { Roteiro } from "@/components/painel/roteiro";
import { TrilhaEleicao } from "@/components/painel/trilha-eleicao";
import { EstadoErro } from "@/components/estados";

export const metadata: Metadata = { title: "Etapas da eleição" };

/** Roteiro da eleição da CIPA: o que fazer antes, durante e depois, e quem faz cada coisa. */
export default async function PaginaEtapas() {
  const { sessao, empresa, eleicao, estado } = await contextoRh();
  if (!empresa || !eleicao || !estado) {
    return <EstadoErro titulo="Nenhuma eleição cadastrada." descricao="A KeroSeg ainda não configurou a eleição da sua empresa." />;
  }
  return (
    <div className="grid gap-4">
      <CabecalhoPainel
        className="mb-2"
        titulo="Etapas da eleição"
        subtitulo="O caminho inteiro, do edital à posse. Marque o que a sua empresa já fez."
        pessoa={{ nome: sessao.nome, papel: "RH" }}
      />
      <TrilhaEleicao estado={estado} />
      <Roteiro eleicaoId={eleicao.id} estado={estado} />
    </div>
  );
}
