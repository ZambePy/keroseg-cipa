import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { buscarEmpresa, listarFuncionarios } from "@/lib/dados";
import { dataCurta } from "@/lib/formatar";
import { lerSessaoPainel } from "@/lib/sessao";
import { Bloco } from "@/components/shell/bloco";
import { CabecalhoPainel } from "@/components/shell/cabecalho-painel";
import { FormularioFuncionario } from "@/components/admin/formulario-funcionario";
import { ImportarPlanilha } from "@/components/admin/importar-planilha";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { alternarAtivo, conferirPlanilha, editarFuncionario, gravarPlanilha, incluirFuncionario } from "./actions";

export const metadata: Metadata = { title: "Funcionários" };

const paraBr = (iso: string) => iso.replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$3/$2/$1");

/** KeroSeg: quem pode votar nesta empresa. Importa planilha, inclui, edita e desativa. */
export default async function PaginaFuncionarios({ params }: PageProps<"/admin/empresas/[id]/funcionarios">) {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "keroseg") redirect("/entrar");

  const { id } = await params;
  const empresa = await buscarEmpresa(id);
  if (!empresa) notFound();
  const funcionarios = await listarFuncionarios(empresa.id);
  const ativos = funcionarios.filter((f) => f.ativo !== false).length;

  return (
    <div className="grid grid-cols-1 gap-6">
      <Link href={`/admin/empresas/${empresa.id}`} className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-muted hover:text-foreground">
        <ArrowLeft aria-hidden className="size-4" strokeWidth={2} />
        {empresa.nomeFantasia || empresa.razaoSocial}
      </Link>
      <CabecalhoPainel
        titulo="Funcionários"
        subtitulo={funcionarios.length === 0 ? "Quem pode votar nesta empresa." : `${ativos} ${ativos === 1 ? "pessoa pode" : "pessoas podem"} votar.`}
        pessoa={{ nome: sessao.nome, papel: "KeroSeg" }}
      />

      <Bloco titulo="Importar planilha" className="entra min-w-0">
        <ImportarPlanilha conferir={conferirPlanilha.bind(null, empresa.id)} gravar={gravarPlanilha.bind(null, empresa.id)} />
      </Bloco>

      <Bloco titulo="Incluir um funcionário" className="entra min-w-0">
        <FormularioFuncionario acao={incluirFuncionario.bind(null, empresa.id)} prefixo="novo" />
      </Bloco>

      <Bloco titulo={`Cadastrados (${funcionarios.length})`} className="entra min-w-0">
        {funcionarios.length === 0 ? (
          <p className="text-base text-muted">Nenhum funcionário ainda. Importe a planilha ou inclua um por um.</p>
        ) : (
          <ul className="grid gap-2">
            {funcionarios.map((f) => {
              const ativo = f.ativo !== false;
              return (
                <li key={f.id} className="rounded-xl bg-surface-sunken p-3">
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2 font-semibold">
                        <span className={ativo ? undefined : "text-muted line-through"}>{f.nome}</span>
                        {ativo ? null : <Badge variant="warning">Desativado</Badge>}
                      </p>
                      <p className="text-sm text-muted">
                        {f.setor} · {f.funcao} · CPF {f.cpfFinal} · admissão {dataCurta(f.admissao)}
                      </p>
                    </div>
                    <form action={alternarAtivo.bind(null, empresa.id, f.id, !ativo)}>
                      <Button type="submit" variant="secondary" size="sm">
                        {ativo ? "Desativar" : "Reativar"}
                      </Button>
                    </form>
                  </div>
                  <details className="mt-2">
                    <summary className="w-fit cursor-pointer rounded text-sm font-semibold text-primary">Editar</summary>
                    <div className="mt-3">
                      <FormularioFuncionario
                        acao={editarFuncionario.bind(null, empresa.id, f.id)}
                        prefixo={`f-${f.id}`}
                        editar
                        inicial={{ nome: f.nome, nascimento: paraBr(f.nascimento), setor: f.setor, funcao: f.funcao, admissao: paraBr(f.admissao) }}
                      />
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        )}
      </Bloco>
    </div>
  );
}
