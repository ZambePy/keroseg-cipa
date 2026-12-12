import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CascaSite } from "@/components/site/casca-site";
import { ChamadaOrcamento } from "@/components/site/chamada-orcamento";
import { ARTIGOS } from "@/lib/site/conteudo";
import { metaSite } from "@/lib/site/meta";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return ARTIGOS.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const artigo = ARTIGOS.find((a) => a.slug === slug);
  return artigo ? metaSite(artigo.titulo, artigo.resumo) : {};
}

export default async function PaginaArtigo({ params }: Props) {
  const { slug } = await params;
  const artigo = ARTIGOS.find((a) => a.slug === slug);
  if (!artigo) notFound();

  return (
    <CascaSite>
      <article className="mx-auto w-full max-w-3xl px-5 pt-32 pb-20 sm:px-8 lg:pt-40">
        <Link href="/conteudo" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline">
          <ArrowLeft aria-hidden className="size-4" strokeWidth={2} />
          Todo o conteúdo
        </Link>
        <header className="mt-4 grid gap-4">
          <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-[-0.02em] text-foreground sm:text-5xl">{artigo.titulo}</h1>
          <span aria-hidden className="block h-1 w-14 rounded-full bg-success-mark" />
          <p className="text-xl text-muted">{artigo.resumo}</p>
        </header>
        <div className="mt-12 grid gap-10">
          {artigo.secoes.map((s) => (
            <section key={s.titulo} className="grid gap-4">
              <h2 className="font-display text-2xl font-extrabold text-foreground">{s.titulo}</h2>
              {s.paragrafos.map((p) => (
                <p key={p} className="text-lg leading-relaxed text-foreground/90">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
        {artigo.slug === "eleicao-da-cipa-passo-a-passo" ? (
          <p className="mt-10 text-lg">
            <Link href="/cipa" className="font-semibold text-primary underline underline-offset-4 hover:text-primary-hover">
              Conhecer a plataforma de eleição da CIPA
            </Link>
          </p>
        ) : null}
      </article>
      <ChamadaOrcamento titulo="Quer resolver isso na sua empresa?" texto="Conte o básico e a KeroSeg responde com o que precisa ser feito e quanto custa." />
    </CascaSite>
  );
}
