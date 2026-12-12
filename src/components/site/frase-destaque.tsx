"use client";

import { useRef } from "react";
import { m, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";

const LINHAS = [
  { texto: "Mais que conformidade.", verde: false },
  { texto: "Segurança para crescer.", verde: true },
] as const;

const PALAVRAS = LINHAS.flatMap((l) => l.texto.split(" ").map((palavra) => ({ palavra, verde: l.verde })));

function Palavra({ progresso, indice, total, verde, children }: { progresso: MotionValue<number>; indice: number; total: number; verde: boolean; children: string }) {
  const inicio = indice / total;
  const opacity = useTransform(progresso, [inicio, inicio + 1 / total], [0.22, 1]);
  return (
    <m.span style={{ opacity }} className={cn("inline-block", verde && "text-success dark:text-success-mark")}>
      {children}
    </m.span>
  );
}

/* O slogan da empresa, aceso palavra por palavra conforme a página rola. */
export function FraseDestaque() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "start 0.35"] });

  return (
    <p ref={ref} className="flex flex-wrap gap-x-[0.28em] font-display text-[2.4rem] font-extrabold uppercase leading-[1.04] tracking-[-0.02em] sm:text-6xl lg:text-[5rem]">
      {PALAVRAS.map((p, i) => (
        <Palavra key={i} progresso={scrollYProgress} indice={i} total={PALAVRAS.length} verde={p.verde}>
          {p.palavra}
        </Palavra>
      ))}
    </p>
  );
}
