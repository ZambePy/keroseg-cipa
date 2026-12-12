import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { andamento, eleicaoDaEmpresa, listarEmpresas, periodo } from "@/lib/dados";
import { dataHoraLonga } from "@/lib/formatar";
import { lerSessaoPainel } from "@/lib/sessao";
import { Bloco } from "@/components/shell/bloco";
import { CabecalhoPainel } from "@/components/shell/cabecalho-painel";
import { StatusEleicaoBadge } from "@/components/status-eleicao";

export const metadata: Metadata = { title: "Eleições" };

/** Todas as eleições em uma lista, por período. */
export default async function PaginaEleicoes() {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "keroseg") redirect("/entrar");

  const comEleicao = await Promise.all((await listarEmpresas()).map(async (e) => ({ empresa: e, eleicao: await eleicaoDaEmpresa(e.id) })));
  const linhas = (
    await Promise.all(
      comEleicao
        .filter((x): x is { empresa: (typeof x)["empresa"]; eleicao: NonNullable<(typeof x)["eleicao"]> } => Boolean(x.eleicao))
        .map(async (x) => ({ ...x, estado: periodo(x.eleicao), andamento: (await andamento(x.eleicao.id))! })),
    )
  ).sort((a, b) => Date.parse(a.eleicao.inicio) - Date.parse(b.eleicao.inicio));

  return (
    <div className="grid gap-6">
      <CabecalhoPainel titulo="Eleições" subtitulo="Período, status e participação de cada votação." pessoa={{ nome: sessao.nome, papel: "KeroSeg" }} />
      <Bloco className="entra p-0 sm:p-0">
        <ul className="divide-y divide-border">
          {linhas.map(({ empresa, eleicao, estado, andamento: a }) => (
            <li key={eleicao.id}>
              <Link href={`/admin/empresas/${empresa.id}`} className="grid gap-2 p-5 transition-colors hover:bg-surface-sunken sm:grid-cols-[1fr_auto_auto] sm:items-center sm:gap-6 sm:px-6">
                <div className="grid gap-0.5">
                  <p className="font-semibold">{empresa.razaoSocial}</p>
                  <p className="text-sm text-muted tabular">
                    {dataHoraLonga(eleicao.inicio)} até {dataHoraLonga(eleicao.fim)}
                  </p>
                </div>
                <p className="text-sm text-muted tabular">
                  {a.votaram} de {a.total} votaram
                </p>
                <StatusEleicaoBadge status={estado} />
              </Link>
            </li>
          ))}
        </ul>
      </Bloco>
    </div>
  );
}
