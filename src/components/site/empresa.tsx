import { ArrowUpRight } from "lucide-react";
import { FraseDestaque } from "./frase-destaque";
import { Revela } from "./movimento";

/* Só fatos documentados (docs/empresa.md). Nenhum depoimento ou número inventado. */
const FATOS = [
  { destaque: "Desde 2018", texto: "Cuidando da Saúde e Segurança do Trabalho de empresas com funcionário em área de risco." },
  { destaque: "6 áreas", texto: "Gestão de SST, eSocial, treinamentos, saúde ocupacional, perícias e ergonomia, com a mesma equipe." },
  { destaque: "Enfermeira do trabalho", texto: "Na equipe multidisciplinar, ao lado de quem cuida dos laudos e dos treinamentos." },
  { destaque: "Contabilidades parceiras", texto: "Escritórios de contabilidade indicam clientes para a KeroSeg e recebem comissão." },
] as const;

export function Empresa() {
  return (
    <section id="empresa" aria-label="A KeroSeg" className="scroll-mt-20">
      <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 lg:py-32">
        <h2 className="sr-only">A KeroSeg</h2>
        <FraseDestaque />
        <span aria-hidden className="mt-8 block h-1 w-14 rounded-full bg-success-mark" />

        <dl className="mt-14 grid gap-x-12 sm:grid-cols-2">
          {FATOS.map((f, i) => (
            <Revela key={f.destaque} aoRolar atraso={(i % 2) * 0.08} className="grid gap-2 border-t border-border py-7">
              <dt className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">{f.destaque}</dt>
              <dd className="max-w-[46ch] text-lg text-muted">{f.texto}</dd>
            </Revela>
          ))}
        </dl>

        <Revela aoRolar className="mt-6">
          <a
            href="https://www.instagram.com/keroseg"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline"
          >
            Veja o dia a dia em @keroseg no Instagram
            <ArrowUpRight aria-hidden className="size-5 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={2} />
          </a>
        </Revela>
      </div>
    </section>
  );
}
