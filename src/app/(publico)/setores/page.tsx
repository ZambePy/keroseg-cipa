import { Check, TriangleAlert } from "lucide-react";
import { CabecalhoPagina } from "@/components/site/cabecalho-pagina";
import { CascaSite } from "@/components/site/casca-site";
import { ChamadaOrcamento } from "@/components/site/chamada-orcamento";
import { Revela } from "@/components/site/movimento";
import { SETORES } from "@/lib/site/conteudo";
import { metaSite } from "@/lib/site/meta";

export const metadata = metaSite("SST por setor", "Os riscos e as NRs de indústrias, transportadoras e obras, e o que a KeroSeg entrega em cada uma.");

export default function PaginaSetores() {
  return (
    <CascaSite>
      <CabecalhoPagina linha1="Cada setor," linha2="um risco diferente" texto="Indústria, transporte e obra não têm os mesmos perigos nem as mesmas NRs. Veja o seu." />

      <div className="mx-auto w-full max-w-6xl px-5 pb-12 sm:px-8">
        <nav aria-label="Setores" className="flex flex-wrap gap-2">
          {SETORES.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="pressable inline-flex min-h-11 items-center rounded-full border border-border bg-surface px-4 text-sm font-semibold text-foreground hover:border-muted"
            >
              {s.nome}
            </a>
          ))}
        </nav>
      </div>

      {SETORES.map((s) => (
        <section key={s.id} id={s.id} aria-labelledby={`${s.id}-titulo`} className="scroll-mt-20">
          <div className="mx-auto w-full max-w-6xl border-t border-border px-5 py-16 sm:px-8 lg:py-20">
            <Revela aoRolar className="grid gap-3">
              <h2 id={`${s.id}-titulo`} className="font-display text-3xl font-extrabold uppercase tracking-[-0.01em] text-foreground sm:text-4xl">
                {s.nome}
              </h2>
              <p className="max-w-[50ch] text-xl text-muted">{s.frase}</p>
            </Revela>

            <div className="mt-10 grid gap-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,4fr)_minmax(0,4fr)]">
              <Revela aoRolar className="h-full">
                <div className="grid h-full content-start gap-5 rounded-3xl bg-surface p-7 shadow-card">
                  <h3 className="font-display text-xl font-extrabold text-foreground">Onde mora o risco</h3>
                  <ul className="grid gap-3">
                    {s.riscos.map((r) => (
                      <li key={r} className="flex items-start gap-3 text-base text-foreground">
                        <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-warning" strokeWidth={2} />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              </Revela>
              <Revela aoRolar atraso={0.07} className="h-full">
                <div className="grid h-full content-start gap-5 rounded-3xl bg-kero-azul p-7 text-white shadow-card">
                  <h3 className="font-display text-xl font-extrabold">As NRs que mais pesam</h3>
                  <ul className="grid gap-3">
                    {s.normas.map((n) => (
                      <li key={n.nr} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-2 text-base">
                        <span className="font-display font-extrabold text-brand-accent">{n.nr}</span>
                        <span className="text-white/90">{n.assunto}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Revela>
              <Revela aoRolar atraso={0.14} className="h-full">
                <div className="grid h-full content-start gap-5 rounded-3xl bg-kero-verde p-7 text-white shadow-card">
                  <h3 className="font-display text-xl font-extrabold">O que a KeroSeg entrega</h3>
                  <ul className="grid gap-3">
                    {s.entregas.map((e) => (
                      <li key={e} className="flex items-start gap-3 text-base font-semibold">
                        <Check aria-hidden className="mt-0.5 size-5 shrink-0" strokeWidth={2.5} />
                        {e}
                      </li>
                    ))}
                  </ul>
                </div>
              </Revela>
            </div>
          </div>
        </section>
      ))}

      <ChamadaOrcamento titulo="O seu setor não está aqui?" texto="A KeroSeg atende empresas de qualquer ramo. Conte como é o trabalho e receba a lista do que precisa." />
    </CascaSite>
  );
}
