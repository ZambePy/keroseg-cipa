"use client";

import { m } from "motion/react";

/*
 * Fundo do hero: cor lisa com uma grade fina de planta técnica, quase na cor do fundo,
 * que desliza bem devagar na diagonal. O laço fecha exatamente em uma célula, então
 * não há salto. Para quem prefere menos movimento, a grade fica parada (MotionConfig).
 */
const CELULA = 72;

export function FundoHero() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <m.div
        className="absolute opacity-45"
        style={{
          inset: -CELULA,
          backgroundImage: "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
          backgroundSize: `${CELULA}px ${CELULA}px`,
        }}
        animate={{ transform: ["translate3d(0px, 0px, 0px)", `translate3d(${CELULA}px, ${CELULA}px, 0px)`] }}
        transition={{ duration: 28, ease: "linear", repeat: Infinity }}
      />
    </div>
  );
}
