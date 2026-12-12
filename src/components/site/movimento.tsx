"use client";

import type { ReactNode } from "react";
import { LazyMotion, MotionConfig, domAnimation, m } from "motion/react";

/*
 * Movimento do site institucional (biblioteca motion).
 * LazyMotion carrega só o necessário (o pacote completo pesa no Lighthouse) e
 * MotionConfig respeita "reduzir movimento" do aparelho: some o deslocamento, fica o fade.
 */
export const SAIDA_SUAVE = [0.23, 1, 0.32, 1] as const;

export function MovimentoSite({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

/** Bloco que responde ao mouse: sobe 4 px no hover (o motion ignora toque) e cede ao clique. */
export function CartaoVivo({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <m.div
      className={className}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: "spring", duration: 0.35, bounce: 0.2 }}
    >
      {children}
    </m.div>
  );
}

export interface RevelaProps {
  children: ReactNode;
  /** Atraso em segundos, para sequências curtas. */
  atraso?: number;
  /** true: entra quando aparece na rolagem (uma vez). false: entra ao carregar. */
  aoRolar?: boolean;
  className?: string;
}

/** Entrada curta: sobe 12 px e aparece. Uma vez só, nunca repete ao rolar de volta. */
export function Revela({ children, atraso = 0, aoRolar = false, className }: RevelaProps) {
  const visivel = { opacity: 1, transform: "translateY(0px)" };
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, transform: "translateY(12px)" }}
      {...(aoRolar ? { whileInView: visivel, viewport: { once: true, margin: "-80px" } } : { animate: visivel })}
      transition={{ duration: 0.5, delay: atraso, ease: SAIDA_SUAVE }}
    >
      {children}
    </m.div>
  );
}
