"use client";

import { m } from "motion/react";
import { TituloMarca } from "@/components/marca/titulo-marca";
import { Revela, SAIDA_SUAVE } from "./movimento";

/* O caminho depois de contratar. Etapas propostas pelo desenvolvedor: a KeroSeg confirma. */
const ETAPAS = [
  { titulo: "Conversa", texto: "Você conta como a empresa funciona. A KeroSeg diz o que a lei pede e manda o orçamento." },
  { titulo: "Visita técnica", texto: "A equipe vai até a empresa, vê os postos de trabalho e mede os riscos." },
  { titulo: "Laudos e programas", texto: "PGR, LTCAT e PCMSO saem prontos, com o plano do que precisa mudar." },
  { titulo: "eSocial e treinamentos", texto: "Os eventos vão ao governo no prazo e a equipe é treinada nas NRs." },
  { titulo: "Acompanhamento", texto: "Exames, reciclagens e renovações entram no calendário. Nada vence sem aviso." },
] as const;

export function ComoFunciona() {
  return (
    <section id="como-funciona" aria-label="Como funciona" className="scroll-mt-20">
      <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <Revela aoRolar>
          <TituloMarca tamanho="lg" linha1="Do primeiro contato" linha2="ao dia a dia" />
        </Revela>

        <ol className="mt-14 grid gap-10 lg:grid-cols-5 lg:gap-6">
          {ETAPAS.map((e, i) => (
            <li key={e.titulo} className="relative">
              {/* O traço até a próxima etapa se desenha quando a seção aparece, um depois do outro. */}
              {i < ETAPAS.length - 1 ? (
                <m.span
                  aria-hidden
                  className="absolute top-6 -right-6 left-12 hidden h-0.5 origin-left bg-success-mark lg:block"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, margin: "-120px" }}
                  transition={{ duration: 0.45, ease: SAIDA_SUAVE, delay: 0.3 + i * 0.18 }}
                />
              ) : null}
              <Revela aoRolar atraso={0.1 + i * 0.09} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-3 lg:grid-cols-1">
                <span className="grid size-12 place-items-center rounded-full bg-success-mark font-display text-lg font-extrabold text-success-foreground">
                  {i + 1}
                </span>
                <div className="grid gap-1.5 lg:mt-2 lg:pr-4">
                  <h3 className="font-display text-xl font-extrabold text-foreground">{e.titulo}</h3>
                  <p className="text-base text-muted">{e.texto}</p>
                </div>
              </Revela>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
