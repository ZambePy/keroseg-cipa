import { CabecalhoPagina } from "@/components/site/cabecalho-pagina";
import { CascaSite } from "@/components/site/casca-site";
import { ChamadaOrcamento } from "@/components/site/chamada-orcamento";
import { Revela } from "@/components/site/movimento";
import { GLOSSARIO } from "@/lib/site/conteudo";
import { metaSite } from "@/lib/site/meta";

export const metadata = metaSite("Glossário de SST", "PGR, PCMSO, ASO, LTCAT, PPP, CAT e CIPA explicados em linguagem simples: o que é, quem precisa e o que acontece se faltar.");

const ancora = (sigla: string) => sigla.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");

export default function PaginaGlossario() {
  return (
    <CascaSite>
      <CabecalhoPagina linha1="As siglas de SST," linha2="sem complicar" texto="Cada sigla em uma frase: o que é, quem precisa e o que acontece se faltar." />

      <div className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8 lg:pb-28">
        <nav aria-label="Siglas" className="flex flex-wrap gap-2">
          {GLOSSARIO.map((t) => (
            <a
              key={t.sigla}
              href={`#${ancora(t.sigla)}`}
              className="pressable inline-flex min-h-11 items-center rounded-full border border-border bg-surface px-4 text-sm font-semibold text-foreground hover:border-muted"
            >
              {t.sigla}
            </a>
          ))}
        </nav>

        <dl className="mt-12 grid">
          {GLOSSARIO.map((t) => (
            <Revela key={t.sigla} aoRolar>
              <div id={ancora(t.sigla)} className="grid scroll-mt-24 gap-5 border-t border-border py-9 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
                <dt className="grid content-start gap-1">
                  <span className="font-display text-3xl font-extrabold text-success dark:text-success-mark sm:text-4xl">{t.sigla}</span>
                  <span className="text-base font-semibold text-foreground">{t.nome}</span>
                </dt>
                <dd className="grid gap-5">
                  <p className="max-w-[62ch] text-lg text-foreground">{t.oQueE}</p>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="grid content-start gap-1">
                      <span className="text-sm font-semibold text-muted">Quem precisa</span>
                      <span className="text-base text-foreground">{t.quemPrecisa}</span>
                    </div>
                    <div className="grid content-start gap-1">
                      <span className="text-sm font-semibold text-muted">Se faltar</span>
                      <span className="text-base text-foreground">{t.seFaltar}</span>
                    </div>
                  </div>
                </dd>
              </div>
            </Revela>
          ))}
        </dl>
      </div>

      <ChamadaOrcamento titulo="Não sabe por onde começar?" texto="Conte como a empresa funciona. A KeroSeg diz quais destes documentos você precisa." />
    </CascaSite>
  );
}
