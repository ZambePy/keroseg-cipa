import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { TituloMarca } from "@/components/marca/titulo-marca";
import { cn } from "@/lib/utils";
import { CartaoVivo, Revela } from "./movimento";

/*
 * Pacotes por escopo, sem valor: o preço depende do número de funcionários e do grau
 * de risco, então sai por orçamento. A composição é uma proposta a confirmar com a KeroSeg.
 */
const PACOTES = [
  {
    nome: "Documentação em dia",
    para: "Para quem precisa regularizar o básico e parar de correr risco de multa.",
    itens: ["PGR, LTCAT e PPP", "PCMSO e ASO", "Eventos de SST no eSocial"],
    destaque: false,
  },
  {
    nome: "Gestão completa",
    para: "Para quem quer a KeroSeg cuidando de toda a SST da empresa, o ano inteiro.",
    itens: ["Tudo do Documentação em dia", "Treinamentos das NRs e brigada", "Monitoramento do eSocial e CAT", "Eleição da CIPA pela plataforma"],
    destaque: true,
  },
  {
    nome: "Sob medida",
    para: "Para uma necessidade específica, dentro ou fora de um contrato.",
    itens: ["Perícias, laudos e pareceres", "AET e adequações da NR-17", "Um treinamento ou laudo avulso"],
    destaque: false,
  },
] as const;

export function Pacotes() {
  return (
    <section id="pacotes" aria-label="Pacotes" className="scroll-mt-20">
      <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <Revela aoRolar className="grid gap-5">
          <TituloMarca tamanho="lg" linha1="Do básico" linha2="à gestão completa" />
          <p className="max-w-[58ch] text-lg text-muted">
            O valor depende do número de funcionários e do grau de risco da empresa. Escolha por onde começar e peça o orçamento.
          </p>
        </Revela>

        <div className="mt-12 grid gap-4 lg:grid-cols-3 lg:items-stretch">
          {PACOTES.map((p, i) => (
            <Revela key={p.nome} aoRolar atraso={i * 0.07} className="h-full">
              <CartaoVivo className={cn("flex h-full flex-col gap-6 rounded-3xl p-7 shadow-card sm:p-8", p.destaque ? "bg-kero-azul text-white" : "bg-surface text-foreground")}>
                <div className="grid gap-2">
                  <h3 className="font-display text-2xl font-extrabold">{p.nome}</h3>
                  <p className={cn("text-base", p.destaque ? "text-white/85" : "text-muted")}>{p.para}</p>
                </div>
                <ul className="grid gap-2.5">
                  {p.itens.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 font-semibold">
                      <Check aria-hidden className={cn("mt-0.5 size-5 shrink-0", p.destaque ? "text-brand-accent" : "text-success-mark")} strokeWidth={2.5} />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto grid gap-3 pt-2">
                  <p className={cn("text-sm font-semibold", p.destaque ? "text-white/85" : "text-muted")}>Valor sob orçamento</p>
                  <Link
                    href="/#orcamento"
                    className={cn(
                      "pressable group inline-flex h-12 items-center justify-center gap-2 rounded-lg px-5 font-semibold",
                      p.destaque
                        ? "bg-white text-kero-azul hover:bg-white/90 focus-visible:outline-white"
                        : "bg-primary text-primary-foreground hover:bg-primary-hover",
                    )}
                  >
                    Pedir orçamento
                    <ArrowRight aria-hidden className="size-5 transition-transform duration-200 ease-out group-hover:translate-x-1" strokeWidth={2} />
                  </Link>
                </div>
              </CartaoVivo>
            </Revela>
          ))}
        </div>
      </div>
    </section>
  );
}
