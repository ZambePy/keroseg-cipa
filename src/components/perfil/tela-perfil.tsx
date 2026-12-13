import { LogOut } from "lucide-react";
import { enviarFoto, removerFoto, salvarNome } from "@/app/(app)/imagens-acoes";
import { sair } from "@/app/(auth)/entrar/actions";
import type { Empresa } from "@/lib/dados/tipos";
import type { SessaoPainel } from "@/lib/sessao";
import { MarcaEmpresa } from "@/components/marca/marca-empresa";
import { Grade, SPAN } from "@/components/painel/grade";
import { Bloco } from "@/components/shell/bloco";
import { CabecalhoPainel } from "@/components/shell/cabecalho-painel";
import { AlternarTema } from "@/components/tema/alternar-tema";
import { Button } from "@/components/ui/button";
import { EnviarImagem } from "./enviar-imagem";
import { FormularioNome } from "./formulario-nome";

/** Perfil de quem usa o painel (RH ou KeroSeg): nome, foto, tema e sair. O RH vê também a empresa, só para leitura. */
export function TelaPerfil({ sessao, empresa }: { sessao: SessaoPainel; empresa?: Empresa }) {
  const cnpj = empresa?.cnpj.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
  return (
    <div className="grid gap-6">
      <CabecalhoPainel titulo="Perfil" subtitulo="Seus dados no painel." pessoa={{ nome: sessao.nome, papel: sessao.papel === "keroseg" ? "KeroSeg" : "RH" }} />
      <Grade>
        <Bloco titulo="Seus dados" className={SPAN.doisTercos}>
          <EnviarImagem nome="foto" de={sessao.nome} atual={sessao.fotoUrl} modo="cobrir" enviar={enviarFoto} remover={removerFoto} className="mb-6" />
          <FormularioNome acao={salvarNome} nome={sessao.nome} email={sessao.email} />
        </Bloco>

        <div className={`${SPAN.terco} grid content-start gap-4`}>
          <Bloco titulo="Tema">
            <AlternarTema className="w-fit" />
            <p className="mt-3 text-sm text-muted">Vale só neste aparelho.</p>
          </Bloco>
          <Bloco titulo="Sair do painel">
            <form action={sair}>
              <Button type="submit" variant="secondary">
                <LogOut aria-hidden strokeWidth={1.75} />
                Sair
              </Button>
            </form>
          </Bloco>
        </div>

        {empresa ? (
          <Bloco titulo="Sua empresa" className={SPAN.cheio}>
            <div className="flex flex-wrap items-start gap-4">
              <MarcaEmpresa nome={empresa.nomeFantasia || empresa.razaoSocial} logoUrl={empresa.logoUrl} className="size-14" />
              <dl className="grid min-w-0 flex-1 gap-3 text-base sm:grid-cols-3">
                {[
                  ["Razão social", empresa.razaoSocial],
                  ["CNPJ", cnpj],
                  ["Cidade", [empresa.cidade, empresa.uf].filter(Boolean).join(" / ")],
                ].map(([rotulo, valor]) => (
                  <div key={rotulo} className="grid gap-0.5">
                    <dt className="text-sm text-muted">{rotulo}</dt>
                    <dd className="font-semibold break-words">{valor || "Não informado"}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <p className="mt-4 text-sm text-muted">Quem muda os dados e a logo da empresa é a KeroSeg.</p>
          </Bloco>
        ) : null}
      </Grade>
    </div>
  );
}
