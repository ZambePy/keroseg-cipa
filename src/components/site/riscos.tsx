import { Ban, Gavel, Landmark, ReceiptText, type LucideIcon } from "lucide-react";
import { TituloMarca } from "@/components/marca/titulo-marca";
import { Revela } from "./movimento";

/* O que acontece com a empresa irregular. Sem valores: multa e indenização variam caso a caso. */
const CUSTOS: readonly { Icone: LucideIcon; titulo: string; texto: string }[] = [
  { Icone: ReceiptText, titulo: "Multa na fiscalização", texto: "Cada item de NR descumprido gera uma multa, que cresce com o número de funcionários." },
  { Icone: Ban, titulo: "Embargo ou interdição", texto: "Com risco grave, o auditor para a máquina, o setor ou a obra até a empresa corrigir." },
  { Icone: Gavel, titulo: "Ação trabalhista", texto: "Sem laudo e sem registro de treinamento, a empresa não tem como se defender." },
  { Icone: Landmark, titulo: "Cobrança do INSS", texto: "Em acidente por falta de prevenção, o INSS pode cobrar da empresa o que pagou ao funcionário." },
];

export function Riscos() {
  return (
    <section id="riscos" aria-label="O custo de ficar irregular" className="scroll-mt-20">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:py-28">
        <Revela aoRolar className="grid content-start gap-6">
          <TituloMarca tamanho="lg" linha1="Ficar irregular" linha2="custa mais" />
          <p className="max-w-[40ch] text-lg text-muted">O documento em dia custa menos que qualquer uma destas quatro contas.</p>
        </Revela>
        <ul className="grid">
          {CUSTOS.map((c, i) => (
            <li key={c.titulo} className="border-b border-border first:border-t">
              <Revela aoRolar atraso={i * 0.06} className="flex items-start gap-5 py-6">
                <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-white shadow-card">
                  <c.Icone className="size-6 text-kero-azul" strokeWidth={1.75} />
                </span>
                <div className="grid gap-1">
                  <h3 className="font-display text-xl font-extrabold text-foreground">{c.titulo}</h3>
                  <p className="text-base text-muted">{c.texto}</p>
                </div>
              </Revela>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
