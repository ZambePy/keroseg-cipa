import { redirect } from "next/navigation";
import { lerSessaoPainel } from "@/lib/sessao";
import { FundoMarca } from "@/components/marca/fundo-marca";
import { CascaPainel } from "@/components/shell/casca-painel";
import { sair } from "@/app/(auth)/entrar/actions";

export const dynamic = "force-dynamic";

export default async function LayoutApp({ children }: LayoutProps<"/">) {
  const sessao = await lerSessaoPainel();
  if (!sessao) redirect("/entrar");
  return (
    <>
      <FundoMarca tom="auto" intensidade="forte" className="fixed -z-10" />
      <CascaPainel papel={sessao.papel} acaoSair={sair}>
        {children}
      </CascaPainel>
    </>
  );
}
