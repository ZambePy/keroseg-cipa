"use client";

import { useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { Plus } from "lucide-react";
import { TituloMarca } from "@/components/marca/titulo-marca";
import { Revela, SAIDA_SUAVE } from "./movimento";

const DUVIDAS = [
  {
    pergunta: "Minha empresa é pequena. Preciso de PGR?",
    resposta:
      "Quase toda empresa com funcionário precisa. A NR-1 dispensa o MEI e as micro e pequenas empresas de grau de risco 1 e 2 que não têm exposição a agentes nocivos. A gente confere o seu caso antes de propor qualquer coisa.",
  },
  {
    pergunta: "O que é o eSocial de SST?",
    resposta:
      "São os eventos de Saúde e Segurança do Trabalho que a empresa envia ao governo: a CAT (S-2210), o monitoramento da saúde do trabalhador (S-2220) e as condições do ambiente de trabalho (S-2240). A KeroSeg prepara, envia e acompanha.",
  },
  {
    pergunta: "Que tipo de empresa vocês atendem?",
    resposta: "Empresas com funcionário em área de risco e obrigações de NR: indústrias, transportadoras e construtoras, de qualquer porte.",
  },
  {
    pergunta: "Quanto custa?",
    resposta:
      "Depende do número de funcionários, do grau de risco e do que a empresa já tem em dia. Por isso o valor sai por orçamento, depois de uma conversa rápida.",
  },
  {
    pergunta: "Como funciona a eleição da CIPA pela plataforma?",
    resposta:
      "A KeroSeg cadastra a empresa e o período. A empresa manda um link, o funcionário vota pelo celular com voto secreto e o RH acompanha quem ainda falta. O resultado aparece para todos quando o prazo acaba.",
  },
  {
    pergunta: "Sou contador. Como funciona a parceria?",
    resposta: "A contabilidade indica os clientes que precisam regularizar a SST e recebe comissão. Peça o orçamento dizendo que é contador e a gente explica.",
  },
] as const;

export function Duvidas() {
  const [aberta, setAberta] = useState<number | null>(0);

  return (
    <section id="duvidas" aria-label="Dúvidas" className="scroll-mt-20">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:py-28">
        <Revela aoRolar>
          <TituloMarca tamanho="lg" linha1="Dúvidas" linha2="de quem contrata" />
        </Revela>

        <Revela aoRolar atraso={0.08}>
          <ul className="border-t border-border">
            {DUVIDAS.map((d, i) => {
              const ativa = aberta === i;
              return (
                <li key={d.pergunta} className="border-b border-border">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={ativa}
                      aria-controls={`resposta-${i}`}
                      id={`pergunta-${i}`}
                      onClick={() => setAberta(ativa ? null : i)}
                      className="flex min-h-16 w-full items-center justify-between gap-4 py-4 text-left font-display text-lg font-bold text-foreground sm:text-xl"
                    >
                      {d.pergunta}
                      <m.span
                        aria-hidden
                        className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-foreground"
                        animate={{ rotate: ativa ? 45 : 0 }}
                        transition={{ duration: 0.25, ease: SAIDA_SUAVE }}
                      >
                        <Plus className="size-5" strokeWidth={2} />
                      </m.span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {ativa ? (
                      <m.div
                        id={`resposta-${i}`}
                        role="region"
                        aria-labelledby={`pergunta-${i}`}
                        className="overflow-hidden"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: SAIDA_SUAVE }}
                      >
                        <p className="max-w-[64ch] pb-6 text-lg text-muted">{d.resposta}</p>
                      </m.div>
                    ) : null}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </Revela>
      </div>
    </section>
  );
}
