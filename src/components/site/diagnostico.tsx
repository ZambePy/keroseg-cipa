"use client";

import { useState, type ReactNode } from "react";
import { m } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { TituloMarca } from "@/components/marca/titulo-marca";
import { Button } from "@/components/ui/button";
import { ESOCIAL, FAIXAS, GRUPOS, RAMOS, RISCOS, diagnosticar, resumoDiagnostico, type Esocial, type Faixa, type Ramo, type Risco } from "@/lib/site/diagnostico";
import { Revela, SAIDA_SUAVE } from "./movimento";

/** Evento que leva o diagnóstico para o formulário de orçamento (orcamento.tsx). */
export const EVENTO_DIAGNOSTICO = "keroseg:diagnostico";
export interface DetalheDiagnostico {
  funcionarios: Faixa;
  mensagem: string;
}

function Pergunta({ titulo, dica, children }: { titulo: string; dica?: string; children: ReactNode }) {
  return (
    <fieldset className="grid gap-3">
      <legend className="font-display text-lg font-bold text-foreground">
        {titulo}
        {dica ? <span className="block text-sm font-normal text-muted sm:ml-2 sm:inline">{dica}</span> : null}
      </legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Opcao({ tipo, nome, marcado, aoMudar, children }: { tipo: "radio" | "checkbox"; nome: string; marcado: boolean; aoMudar: () => void; children: ReactNode }) {
  return (
    <label className="cursor-pointer">
      <input type={tipo} name={nome} checked={marcado} onChange={aoMudar} className="peer sr-only" />
      <span className="pressable inline-flex min-h-11 items-center rounded-full border border-border bg-surface px-4 text-sm font-semibold text-foreground transition-colors duration-150 ease-out peer-checked:border-transparent peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary">
        {children}
      </span>
    </label>
  );
}

/*
 * Diagnóstico rápido: quatro perguntas e a lista do que a empresa provavelmente precisa.
 * A lista aparece assim que o ramo e o tamanho são escolhidos e muda a cada resposta.
 */
export function Diagnostico() {
  const [ramo, setRamo] = useState<Ramo | null>(null);
  const [faixa, setFaixa] = useState<Faixa | null>(null);
  const [riscos, setRiscos] = useState<readonly Risco[]>([]);
  const [esocial, setEsocial] = useState<Esocial | null>(null);

  const respostas = ramo && faixa ? { ramo, faixa, riscos, esocial } : null;
  const itens = respostas ? diagnosticar(respostas) : [];

  function pedirOrcamento() {
    if (!respostas) return;
    const detalhe: DetalheDiagnostico = { funcionarios: respostas.faixa, mensagem: resumoDiagnostico(respostas) };
    window.dispatchEvent(new CustomEvent(EVENTO_DIAGNOSTICO, { detail: detalhe }));
    document.getElementById("orcamento")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <section id="diagnostico" aria-label="Diagnóstico rápido" className="scroll-mt-20">
      <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <Revela aoRolar className="grid gap-6">
          <TituloMarca tamanho="lg" linha1="O que a sua empresa" linha2="precisa?" />
          <p className="max-w-[52ch] text-lg text-muted">Responda quatro perguntas e veja a lista. Leva menos de um minuto.</p>
        </Revela>

        <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-start lg:gap-12">
          <Revela aoRolar className="grid gap-8">
            <Pergunta titulo="1. Qual é o ramo?">
              {RAMOS.map((r) => (
                <Opcao key={r.id} tipo="radio" nome="diag-ramo" marcado={ramo === r.id} aoMudar={() => setRamo(r.id)}>
                  {r.rotulo}
                </Opcao>
              ))}
            </Pergunta>
            <Pergunta titulo="2. Quantos funcionários?">
              {FAIXAS.map((f) => (
                <Opcao key={f} tipo="radio" nome="diag-faixa" marcado={faixa === f} aoMudar={() => setFaixa(f)}>
                  {f}
                </Opcao>
              ))}
            </Pergunta>
            <Pergunta titulo="3. O que existe no trabalho?" dica="Marque quantos quiser">
              {RISCOS.map((r) => (
                <Opcao
                  key={r.id}
                  tipo="checkbox"
                  nome="diag-riscos"
                  marcado={riscos.includes(r.id)}
                  aoMudar={() => setRiscos((atual) => (atual.includes(r.id) ? atual.filter((x) => x !== r.id) : [...atual, r.id]))}
                >
                  {r.rotulo}
                </Opcao>
              ))}
            </Pergunta>
            <Pergunta titulo="4. Já envia SST ao eSocial?">
              {ESOCIAL.map((e) => (
                <Opcao key={e.id} tipo="radio" nome="diag-esocial" marcado={esocial === e.id} aoMudar={() => setEsocial(e.id)}>
                  {e.rotulo}
                </Opcao>
              ))}
            </Pergunta>
          </Revela>

          <Revela aoRolar atraso={0.08} className="lg:sticky lg:top-24">
            <div aria-live="polite" className="grid gap-6 rounded-3xl bg-surface p-6 shadow-lift sm:p-8">
              <h3 className="font-display text-xl font-extrabold text-foreground">
                {respostas ? `A sua empresa provavelmente precisa de ${itens.length} itens` : "A lista aparece aqui"}
              </h3>
              {respostas ? (
                <>
                  {GRUPOS.map((grupo) => {
                    const doGrupo = itens.filter((i) => i.grupo === grupo);
                    if (doGrupo.length === 0) return null;
                    return (
                      <div key={grupo} className="grid gap-3">
                        <h4 className="text-sm font-semibold text-muted">{grupo}</h4>
                        <ul className="grid gap-3">
                          {doGrupo.map((item) => (
                            <m.li
                              key={item.titulo}
                              className="flex items-start gap-3"
                              initial={{ opacity: 0, transform: "translateY(6px)" }}
                              animate={{ opacity: 1, transform: "translateY(0px)" }}
                              transition={{ duration: 0.3, ease: SAIDA_SUAVE }}
                            >
                              <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-success-mark text-success-foreground">
                                <Check className="size-4" strokeWidth={3} />
                              </span>
                              <span className="grid gap-0.5">
                                <span className="font-semibold text-foreground">{item.titulo}</span>
                                <span className="text-sm text-muted">{item.motivo}</span>
                              </span>
                            </m.li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                  <div className="grid gap-3 border-t border-border pt-6">
                    <Button type="button" size="lg" block onClick={pedirOrcamento}>
                      Pedir orçamento com esta lista
                      <ArrowRight aria-hidden strokeWidth={2} />
                    </Button>
                    <p className="text-sm text-muted">É uma indicação inicial. O diagnóstico certo sai da visita técnica da KeroSeg.</p>
                  </div>
                </>
              ) : (
                <p className="text-base text-muted">Escolha o ramo e o número de funcionários. Os riscos e o eSocial deixam a lista mais precisa.</p>
              )}
            </div>
          </Revela>
        </div>
      </div>
    </section>
  );
}
