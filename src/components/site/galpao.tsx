"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, m } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { TituloMarca } from "@/components/marca/titulo-marca";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Revela, SAIDA_SUAVE } from "./movimento";

/*
 * A peça que explica SST sem texto corrido: o corte de um galpão com sete placas de
 * aviso (o triângulo amarelo da sinalização de segurança). Cada placa abre o risco
 * daquele ponto, o que pode acontecer e o que resolve. No celular o galpão rola para
 * o lado; a lista de riscos embaixo faz o mesmo papel para teclado e leitor de tela.
 * O texto de cada risco é do desenvolvedor: a KeroSeg revisa antes de publicar.
 */
const LARGURA = 1200;
const ALTURA = 560;

interface Risco {
  id: string;
  /** Posição da placa no desenho (mesmas unidades do viewBox). */
  x: number;
  y: number;
  nome: string;
  norma: string;
  perigo: string;
  resolve: readonly string[];
}

const RISCOS: readonly Risco[] = [
  {
    id: "ergonomia",
    x: 118,
    y: 300,
    nome: "Postura e repetição",
    norma: "NR-17",
    perigo: "Dor nas costas e lesão por repetição viram afastamento e ação trabalhista.",
    resolve: ["Avaliação ergonômica dos postos", "Ajuste de mesa, cadeira e ritmo", "Análise ergonômica (AET) quando precisa"],
  },
  {
    id: "eletricidade",
    x: 325,
    y: 205,
    nome: "Choque elétrico",
    norma: "NR-10",
    perigo: "Um painel aberto ou uma manutenção sem bloqueio pode matar.",
    resolve: ["Treinamento de NR-10 para quem mexe na rede", "Laudo de periculosidade", "Regras de bloqueio no PGR"],
  },
  {
    id: "maquinas",
    x: 512,
    y: 196,
    nome: "Máquina sem proteção",
    norma: "NR-12",
    perigo: "Mão e braço presos em prensa, serra ou correia.",
    resolve: ["Riscos de cada máquina no PGR", "Treinamento de NR-12 para operadores", "Plano de adequação das proteções"],
  },
  {
    id: "ruido",
    x: 640,
    y: 268,
    nome: "Ruído alto",
    norma: "NR-15",
    perigo: "A perda de audição vem devagar e não volta.",
    resolve: ["Medição do ruído no LTCAT", "Audiometria no PCMSO", "Protetor certo para cada função"],
  },
  {
    id: "empilhadeira",
    x: 742,
    y: 318,
    nome: "Empilhadeira e carga",
    norma: "NR-11",
    perigo: "Atropelamento no corredor e carga que cai.",
    resolve: ["Treinamento de operador de empilhadeira", "Rotas e sinalização no PGR", "Exames do operador em dia"],
  },
  {
    id: "altura",
    x: 962,
    y: 196,
    nome: "Trabalho em altura",
    norma: "NR-35",
    perigo: "Queda de altura está entre os acidentes que mais matam no trabalho.",
    resolve: ["Treinamento de NR-35", "ASO com aptidão para altura", "Análise de risco antes de subir"],
  },
  {
    id: "tanque",
    x: 1086,
    y: 250,
    nome: "Tanque e espaço confinado",
    norma: "NR-33 e NR-20",
    perigo: "Falta de ar e gás inflamável. Quem entra para socorrer também corre risco.",
    resolve: ["Treinamento de NR-33 para quem entra e quem vigia", "Treinamento de NR-20 para inflamáveis", "Permissão de entrada por escrito"],
  },
];

/** O triângulo amarelo de atenção da sinalização de segurança. */
function PlacaAtencao({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 44" aria-hidden className={className}>
      <path d="M24 3 46 41H2Z" fill="var(--warning)" stroke="#0b1828" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M24 16v13" stroke="#0b1828" strokeWidth="4" strokeLinecap="round" />
      <circle cx="24" cy="35" r="2.4" fill="#0b1828" />
    </svg>
  );
}

/* O galpão em corte. Traço na cor do texto apagado, preenchimento na cor dos cartões. */
function Desenho() {
  const traco = { fill: "var(--surface)", stroke: "currentColor", strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  const linha = { fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg viewBox={`0 0 ${LARGURA} ${ALTURA}`} aria-hidden className="absolute inset-0 size-full text-muted/70">
      {/* Telhado em dente de serra, paredes e piso */}
      <path d="M40 470V150L264 86v64L488 86v64L712 86v64L936 86v64L1160 86v384" {...linha} />
      <path d="M16 470h1168" {...linha} strokeWidth={4} />
      <path d="M16 492h1168" stroke="var(--color-kero-verde)" strokeWidth={6} strokeLinecap="round" />

      {/* Escritório: mesa, monitor, cadeira e uma pessoa sentada */}
      <path d="M84 404h120M96 404v66M192 404v66" {...linha} />
      <rect x="150" y="356" width="44" height="32" rx="4" {...traco} />
      <path d="M172 388v16" {...linha} />
      <circle cx="118" cy="352" r="13" {...traco} />
      <rect x="103" y="368" width="30" height="50" rx="10" {...traco} />
      <path d="M100 430h40M120 430v40M104 470h32" {...linha} />

      {/* Quadro elétrico */}
      <path d="M325 150v96" {...linha} />
      <rect x="288" y="246" width="74" height="116" rx="6" fill="var(--color-kero-azul)" stroke="currentColor" strokeWidth={3} />
      <path d="M332 268 312 306h20l-8 34 24-42h-20z" fill="var(--warning)" />

      {/* Prensa */}
      <rect x="428" y="404" width="168" height="66" rx="6" {...traco} />
      <rect x="446" y="262" width="42" height="142" {...traco} />
      <rect x="446" y="234" width="150" height="52" rx="6" fill="var(--color-kero-azul)" stroke="currentColor" strokeWidth={3} />
      <rect x="532" y="286" width="42" height="58" {...traco} />
      <path d="M512 392h84" {...linha} strokeWidth={5} />
      <circle cx="467" cy="430" r="14" {...traco} />
      <circle cx="467" cy="430" r="4" fill="currentColor" />

      {/* Ruído saindo da prensa */}
      <path d="M612 330q14 14 0 28M626 318q26 26 0 52M640 306q38 38 0 76" {...linha} />

      {/* Empilhadeira com carga */}
      <rect x="692" y="408" width="84" height="40" rx="10" fill="var(--color-kero-verde)" stroke="currentColor" strokeWidth={3} />
      <path d="M704 408v-52h44l16 52" {...linha} />
      <path d="M786 340v118M786 452h52" {...linha} strokeWidth={5} />
      <rect x="792" y="402" width="44" height="46" rx="3" {...traco} />
      <path d="M792 424h44M814 402v46" {...linha} strokeWidth={2} />
      <circle cx="710" cy="456" r="14" {...traco} />
      <circle cx="760" cy="456" r="14" {...traco} />

      {/* Mezanino com escada, guarda-corpo e uma pessoa em cima */}
      <rect x="876" y="292" width="170" height="10" rx="2" {...traco} />
      <path d="M1034 302v168M1006 302v168" {...linha} />
      <path d="M884 302v168M912 302v168M884 330h28M884 362h28M884 394h28M884 426h28M884 458h28" {...linha} />
      <path d="M924 292v-36h122v36M984 256v36" {...linha} />
      <circle cx="962" cy="238" r="12" {...traco} />
      <rect x="949" y="252" width="26" height="40" rx="9" {...traco} />

      {/* Tanque */}
      <rect x="1046" y="296" width="82" height="174" rx="34" {...traco} />
      <circle cx="1087" cy="366" r="17" {...traco} />
      <path d="M1087 296v-34h56" {...linha} />
      <path d="M1068 420h38" {...linha} />
    </svg>
  );
}

export function Galpao() {
  const primeiro = RISCOS[0]!;
  const [ativo, setAtivo] = useState<string>(primeiro.id);
  const [vistos, setVistos] = useState<readonly string[]>([primeiro.id]);
  const placas = useRef(new Map<string, HTMLButtonElement>());

  const risco = RISCOS.find((r) => r.id === ativo) ?? primeiro;
  const todos = vistos.length === RISCOS.length;

  function escolher(id: string, rolar: boolean) {
    setAtivo(id);
    setVistos((atual) => (atual.includes(id) ? atual : [...atual, id]));
    // No celular o galpão rola para o lado: traz a placa escolhida para o meio.
    if (rolar) placas.current.get(id)?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }

  return (
    <section id="riscos-no-galpao" aria-label="Os riscos dentro da empresa" className="scroll-mt-20">
      <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <Revela aoRolar className="grid gap-6">
          <TituloMarca tamanho="lg" linha1="Ande pela empresa" linha2="e ache os riscos" />
          <p className="max-w-[54ch] text-lg text-muted">Toque em uma placa amarela. Cada uma mostra o que pode dar errado ali e o que resolve.</p>
        </Revela>

        <Revela aoRolar atraso={0.06} className="mt-10">
          <p className="mb-3 text-sm text-muted lg:hidden">Arraste para o lado para andar pelo galpão.</p>
          <div className="-mx-5 overflow-x-auto px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:overflow-visible lg:px-0">
            <div className="relative min-w-[860px] lg:min-w-0" style={{ aspectRatio: `${LARGURA} / ${ALTURA}` }}>
              <Desenho />
              {RISCOS.map((r) => {
                const visto = vistos.includes(r.id);
                const escolhido = r.id === ativo;
                return (
                  <button
                    key={r.id}
                    ref={(el) => {
                      if (el) placas.current.set(r.id, el);
                      else placas.current.delete(r.id);
                    }}
                    type="button"
                    aria-pressed={escolhido}
                    aria-label={`${r.nome} (${r.norma})`}
                    onClick={() => escolher(r.id, false)}
                    className="group absolute grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    style={{ left: `${(r.x / LARGURA) * 100}%`, top: `${(r.y / ALTURA) * 100}%` }}
                  >
                    {/* Quem ainda não foi visto chama com um pulso lento; o escolhido ganha um anel fixo. */}
                    {!visto ? (
                      <m.span
                        aria-hidden
                        className="absolute inset-1 rounded-full border-2 border-warning"
                        animate={{ transform: ["scale(0.7)", "scale(1.25)"], opacity: [0.9, 0] }}
                        transition={{ duration: 1.8, ease: "easeOut", repeat: Infinity, repeatDelay: 0.6 }}
                      />
                    ) : null}
                    {escolhido ? <span aria-hidden className="absolute inset-0 rounded-full border-2 border-foreground" /> : null}
                    <m.span
                      className="relative grid place-items-center"
                      whileHover={{ scale: 1.12 }}
                      whileTap={{ scale: 0.94 }}
                      transition={{ type: "spring", duration: 0.3, bounce: 0.3 }}
                    >
                      {visto && !escolhido ? (
                        <span className="grid size-9 place-items-center rounded-full bg-success-mark text-success-foreground">
                          <Check aria-hidden className="size-5" strokeWidth={3} />
                        </span>
                      ) : (
                        <PlacaAtencao className="w-11" />
                      )}
                    </m.span>
                  </button>
                );
              })}
            </div>
          </div>
        </Revela>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start lg:gap-10">
          <div aria-live="polite" className="min-h-[15rem] rounded-3xl bg-surface p-6 shadow-lift sm:p-8">
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={risco.id}
                className="grid gap-6 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] sm:gap-8"
                initial={{ opacity: 0, transform: "translateY(8px)" }}
                animate={{ opacity: 1, transform: "translateY(0px)" }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, ease: SAIDA_SUAVE }}
              >
                <div className="grid content-start gap-3">
                  <div className="flex items-center gap-3">
                    <PlacaAtencao className="w-9 shrink-0" />
                    <span className="font-display text-sm font-bold text-muted">{risco.norma}</span>
                  </div>
                  <h3 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">{risco.nome}</h3>
                  <p className="text-base text-muted">{risco.perigo}</p>
                </div>
                <div className="grid content-start gap-3">
                  <h4 className="text-sm font-semibold text-muted">O que resolve</h4>
                  <ul className="grid gap-2.5">
                    {risco.resolve.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 font-semibold text-foreground">
                        <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-success-mark" strokeWidth={2.5} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </m.div>
            </AnimatePresence>
          </div>

          <div className="grid gap-5">
            <ul className="flex flex-wrap gap-2">
              {RISCOS.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    aria-pressed={r.id === ativo}
                    onClick={() => escolher(r.id, true)}
                    className={cn(
                      "pressable inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors duration-150 ease-out",
                      r.id === ativo ? "border-transparent bg-primary text-primary-foreground" : "border-border bg-surface text-foreground hover:border-muted",
                    )}
                  >
                    {vistos.includes(r.id) && r.id !== ativo ? <Check aria-hidden className="size-4 text-success-mark" strokeWidth={3} /> : null}
                    {r.nome}
                  </button>
                </li>
              ))}
            </ul>
            <p className="text-base text-muted">
              {todos ? (
                <span className="font-semibold text-foreground">Você viu os {RISCOS.length} riscos. A KeroSeg cuida de todos.</span>
              ) : (
                `${vistos.length} de ${RISCOS.length} riscos vistos.`
              )}
            </p>
            <Button asChild size="lg" variant={todos ? "primary" : "secondary"} className="justify-self-start">
              <Link href="/#diagnostico">
                Ver o que a minha empresa precisa
                <ArrowRight aria-hidden strokeWidth={2} />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
