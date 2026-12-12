import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CabecalhoPagina } from "@/components/site/cabecalho-pagina";
import { CascaSite } from "@/components/site/casca-site";
import { ChamadaOrcamento } from "@/components/site/chamada-orcamento";
import { Revela } from "@/components/site/movimento";
import { ARTIGOS } from "@/lib/site/conteudo";
import { metaSite } from "@/lib/site/meta";

export const metadata = metaSite("Conteúdo sobre SST", "Respostas curtas para as dúvidas mais comuns de SST: PGR, eSocial e eleição da CIPA.");

export default function PaginaConteudo() {
  return (
    <CascaSite>
      <CabecalhoPagina linha1="Respostas curtas" linha2="para dúvidas comuns" texto="O que as empresas mais perguntam sobre SST, explicado em poucos minutos de leitura." />

      <div className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8 lg:pb-28">
        <ul className="grid">
          {ARTIGOS.map((a, i) => (
            <li key={a.slug} className="border-t border-border last:border-b">
              <Revela aoRolar atraso={i * 0.06}>
                <Link href={`/conteudo/${a.slug}`} className="group grid gap-x-10 gap-y-3 py-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_auto] lg:items-center">
                  <h2 className="font-display text-2xl font-extrabold text-foreground underline-offset-4 group-hover:underline sm:text-3xl">{a.titulo}</h2>
                  <p className="text-base text-muted">{a.resumo}</p>
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                    {a.leitura} de leitura
                    <ArrowRight aria-hidden className="size-5 transition-transform duration-200 ease-out group-hover:translate-x-1" strokeWidth={2} />
                  </span>
                </Link>
              </Revela>
            </li>
          ))}
        </ul>
      </div>

      <ChamadaOrcamento titulo="A sua dúvida não está aqui?" texto="Pergunte direto para a KeroSeg. A resposta vem com o que a sua empresa precisa fazer." />
    </CascaSite>
  );
}
