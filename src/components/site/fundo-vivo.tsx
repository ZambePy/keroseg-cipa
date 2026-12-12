"use client";

import { m, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

/*
 * Fundo do site: cor lisa da marca e as faixas diagonais da apresentação da KeroSeg
 * (azul + verde + verde-limão), em cor cheia. Elas se desenham ao carregar e sobem em
 * velocidades diferentes conforme a página rola. Sem gradiente e sem desfoque: só transform.
 * Ficam nas laterais (atrás do painel do hero e nas margens), fora do caminho do texto.
 */
function Faixa({ className, atraso }: { className: string; atraso: number }) {
  return (
    <m.div
      className={cn("h-full origin-top", className)}
      initial={{ scaleY: 0 }}
      animate={{ scaleY: 1 }}
      transition={{ type: "spring", duration: 1.5, bounce: 0, delay: atraso }}
    />
  );
}

export function FundoVivo() {
  const reduz = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const suave = useSpring(scrollYProgress, { stiffness: 70, damping: 22, mass: 0.5 });
  const direita = useTransform(suave, [0, 1], ["0vh", "-70vh"]);
  const esquerda = useTransform(suave, [0, 1], ["0vh", "-160vh"]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Fita da direita: passa atrás do painel do hero e escorrega para a margem ao rolar. */}
      <m.div style={reduz ? undefined : { y: direita }} className="absolute -top-[45vh] left-[62vw] flex h-[300vh] origin-top -rotate-[12deg] gap-3 lg:left-[72vw]">
        <Faixa className="w-20 bg-primary-soft sm:w-36" atraso={0.1} />
        <Faixa className="w-2 bg-success-mark sm:w-2.5" atraso={0.28} />
        <Faixa className="w-1 bg-brand-accent" atraso={0.4} />
      </m.div>
      {/* Fita da esquerda: só em tela larga, na margem; sobe mais rápido que a da direita. */}
      <m.div style={reduz ? undefined : { y: esquerda }} className="absolute top-[70vh] -left-[3vw] hidden h-[260vh] origin-top rotate-[12deg] gap-3 lg:flex">
        <Faixa className="w-1 bg-brand-accent" atraso={0.5} />
        <Faixa className="w-2.5 bg-success-mark" atraso={0.6} />
        <Faixa className="w-28 bg-primary-soft" atraso={0.7} />
      </m.div>
    </div>
  );
}
