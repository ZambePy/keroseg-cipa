import "server-only";
import { redirect } from "next/navigation";
import { buscarEmpresa, eleicaoDaEmpresa, periodo } from "@/lib/dados";
import { lerSessaoPainel } from "@/lib/sessao";

/** O que toda página do painel da empresa precisa: quem está logado, a empresa e a eleição dela. */
export async function contextoRh() {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "rh" || !sessao.empresaId) redirect("/entrar");
  const empresa = await buscarEmpresa(sessao.empresaId);
  const eleicao = empresa ? await eleicaoDaEmpresa(empresa.id) : undefined;
  return { sessao, empresa, eleicao, estado: eleicao ? periodo(eleicao) : null };
}
