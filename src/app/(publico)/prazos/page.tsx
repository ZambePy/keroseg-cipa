import { CabecalhoPagina } from "@/components/site/cabecalho-pagina";
import { CascaSite } from "@/components/site/casca-site";
import { ChamadaOrcamento } from "@/components/site/chamada-orcamento";
import { Revela } from "@/components/site/movimento";
import { PRAZOS } from "@/lib/site/conteudo";
import { metaSite } from "@/lib/site/meta";

export const metadata = metaSite("Prazos de SST", "Os prazos de SST que toda empresa precisa acompanhar: CAT, eSocial, exames, CIPA, PGR e reciclagens das NRs.");

export default function PaginaPrazos() {
  return (
    <CascaSite>
      <CabecalhoPagina linha1="Os prazos" linha2="que não podem vencer" texto="O que a sua empresa precisa fazer, e de quanto em quanto tempo. Guarde esta página." />

      <div className="mx-auto grid w-full max-w-6xl gap-14 px-5 pb-20 sm:px-8 lg:pb-28">
        {PRAZOS.map((g) => (
          <section key={g.grupo} aria-label={g.grupo} className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] lg:gap-12">
            <Revela aoRolar>
              <h2 className="font-display text-2xl font-extrabold text-success dark:text-success-mark lg:sticky lg:top-24">{g.grupo}</h2>
            </Revela>
            <ul className="grid">
              {g.itens.map((p) => (
                <li key={p.obrigacao} className="border-t border-border last:border-b">
                  <Revela aoRolar className="grid gap-x-8 gap-y-1.5 py-5 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
                    <span className="grid content-start gap-1">
                      <span className="font-display text-lg font-bold text-foreground">{p.obrigacao}</span>
                      <span className="text-sm font-semibold text-muted">{p.base}</span>
                    </span>
                    <span className="text-base text-foreground">{p.quando}</span>
                  </Revela>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <ChamadaOrcamento titulo="Deixe o calendário com a KeroSeg" texto="Quem é cliente recebe o aviso antes de cada vencimento: exame, reciclagem, renovação e eleição." />
    </CascaSite>
  );
}
