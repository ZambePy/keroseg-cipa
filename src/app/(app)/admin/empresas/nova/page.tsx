import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { lerSessaoPainel } from "@/lib/sessao";
import { Bloco } from "@/components/shell/bloco";
import { CabecalhoPainel } from "@/components/shell/cabecalho-painel";
import { FormularioEmpresa } from "@/components/admin/formulario-empresa";
import { cadastrarEmpresa } from "./actions";

export const metadata: Metadata = { title: "Nova empresa" };

/** KeroSeg: cadastro de uma empresa cliente. Funcionários e eleição vêm depois, na página da empresa. */
export default async function PaginaNovaEmpresa() {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "keroseg") redirect("/entrar");

  return (
    <div className="grid gap-6">
      <Link href="/admin" className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-muted hover:text-foreground">
        <ArrowLeft aria-hidden className="size-4" strokeWidth={2} />
        Empresas
      </Link>
      <CabecalhoPainel titulo="Nova empresa" subtitulo="Cadastre a empresa. Depois vêm os funcionários e a eleição." pessoa={{ nome: sessao.nome, papel: "KeroSeg" }} />
      <Bloco className="entra max-w-2xl">
        <FormularioEmpresa acao={cadastrarEmpresa} />
      </Bloco>
    </div>
  );
}
