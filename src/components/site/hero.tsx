import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FundoHero } from "./fundo-hero";
import { PainelObrigacoes } from "./painel-obrigacoes";
import { Revela } from "./movimento";

/*
 * Primeira tela: a frase da empresa em duas cores (padrão da apresentação), quem ela
 * atende e a ação principal. O título não tem animação de entrada: ele é o maior
 * elemento da tela e precisa pintar na hora (LCP).
 */
export function Hero() {
  return (
    <section aria-labelledby="hero" className="relative isolate overflow-hidden">
      <FundoHero />
      <div className="mx-auto grid min-h-[100svh] w-full max-w-6xl items-center gap-12 px-5 pt-28 pb-16 sm:px-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16 lg:pt-24">
        <div className="grid gap-7">
          <div className="grid gap-4">
            <h1 id="hero" className="font-display text-[2.6rem] font-extrabold uppercase leading-[1.02] tracking-[-0.02em] sm:text-6xl lg:text-[4.5rem]">
              <span className="block">SST não é gasto.</span>
              <span className="block text-success dark:text-success-mark">É proteção.</span>
            </h1>
            <span aria-hidden className="block h-1 w-14 rounded-full bg-success-mark" />
          </div>
          <Revela atraso={0.05}>
            <p className="max-w-[54ch] text-lg text-muted sm:text-xl">
              A KeroSeg é a consultoria de Saúde e Segurança do Trabalho que deixa indústrias, transportadoras e obras em dia com as NRs e o eSocial. Dos
              laudos aos treinamentos, com uma equipe só, desde 2018.
            </p>
          </Revela>
          <Revela atraso={0.12} className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/#orcamento">
                Pedir orçamento
                <ArrowRight aria-hidden strokeWidth={2} />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/#diagnostico">Descobrir o que preciso</Link>
            </Button>
          </Revela>
        </div>
        <PainelObrigacoes />
      </div>
    </section>
  );
}
