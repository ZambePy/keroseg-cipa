import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Lock } from "lucide-react";
import { buscarEmpresa, eleicaoDaEmpresa, periodo, resultado } from "@/lib/dados";
import { dataHoraLonga, relativo } from "@/lib/formatar";
import { lerSessaoPainel } from "@/lib/sessao";
import { Bloco } from "@/components/shell/bloco";
import { CabecalhoPainel } from "@/components/shell/cabecalho-painel";
import { IconeCirculo } from "@/components/icone-estado";
import { TabelaResultado } from "@/components/resultado/tabela-resultado";

export const metadata: Metadata = { title: "Resultado" };

/** Resultado para o RH. Antes do fim, a página diz quando ele sai; o banco é quem garante. */
export default async function PaginaResultadoRh() {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "rh" || !sessao.empresaId) redirect("/entrar");
  const empresa = (await buscarEmpresa(sessao.empresaId))!;
  const eleicao = (await eleicaoDaEmpresa(empresa.id))!;
  const estado = periodo(eleicao);
  const res = estado === "encerrada" ? await resultado(eleicao.id) : undefined;

  return (
    <div className="grid gap-6">
      <CabecalhoPainel titulo="Resultado" subtitulo={empresa.razaoSocial} pessoa={{ nome: sessao.nome, papel: "RH" }} />
      {res ? (
        <Bloco className="entra">
          <TabelaResultado resultado={res} />
        </Bloco>
      ) : (
        <Bloco className="entra grid justify-items-center gap-3 py-12 text-center">
          <IconeCirculo Icone={Lock} tamanho="lg" className="text-muted" />
          <h2 className="text-2xl font-bold">O resultado sai {relativo(eleicao.fim)}.</h2>
          <p className="max-w-[44ch] text-base text-muted">
            A contagem fica fechada até {dataHoraLonga(eleicao.fim)}. Antes disso ninguém vê parcial, nem a KeroSeg. Enquanto isso, acompanhe quem falta votar no andamento.
          </p>
        </Bloco>
      )}
    </div>
  );
}
