"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, m } from "motion/react";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { EPIS, SERVICOS_EPI, type EpiId } from "@/lib/site/epi";
import { TituloMarca } from "@/components/marca/titulo-marca";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Revela, SAIDA_SUAVE } from "./movimento";

/*
 * "Equipe o trabalhador": o visitante escolhe um serviço e veste o trabalhador com os EPIs.
 * O site responde na hora: o certo veste, o que depende veste com ressalva e o errado volta.
 * Sem servidor e sem I.A.: é tudo regra em src/lib/site/epi.ts.
 */
const ENTRA = { initial: { opacity: 0, scale: 0.6 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.8 } };
const MOLA = { type: "spring", duration: 0.45, bounce: 0.35 } as const;

function Peca({ children }: { children: React.ReactNode }) {
  return (
    <m.g {...ENTRA} transition={MOLA} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
      {children}
    </m.g>
  );
}

function Trabalhador({ vestido }: { vestido: Set<EpiId> }) {
  const tem = (id: EpiId) => vestido.has(id);
  return (
    <svg viewBox="0 0 240 400" role="img" aria-label="Trabalhador sendo equipado" className="mx-auto h-full max-h-[380px] w-auto">
      {/* corpo */}
      <rect x="52" y="112" width="26" height="112" rx="13" fill="#2b4a74" />
      <rect x="162" y="112" width="26" height="112" rx="13" fill="#2b4a74" />
      <rect x="88" y="214" width="28" height="146" rx="12" fill="#23405f" />
      <rect x="124" y="214" width="28" height="146" rx="12" fill="#23405f" />
      <rect x="82" y="106" width="76" height="126" rx="22" fill="#2b4a74" />
      <circle cx="65" cy="232" r="13" fill="#dbe4f2" />
      <circle cx="175" cy="232" r="13" fill="#dbe4f2" />
      <rect x="80" y="352" width="38" height="20" rx="9" fill="#dbe4f2" />
      <rect x="122" y="352" width="38" height="20" rx="9" fill="#dbe4f2" />
      <circle cx="120" cy="70" r="30" fill="#dbe4f2" />

      <AnimatePresence>
        {tem("botina") ? (
          <Peca key="botina">
            <rect x="74" y="346" width="46" height="30" rx="10" fill="#5a4330" />
            <rect x="120" y="346" width="46" height="30" rx="10" fill="#5a4330" />
            <rect x="74" y="368" width="46" height="8" rx="4" fill="#2c2017" />
            <rect x="120" y="368" width="46" height="8" rx="4" fill="#2c2017" />
          </Peca>
        ) : null}
        {tem("colete") ? (
          <Peca key="colete">
            <rect x="82" y="106" width="76" height="104" rx="20" fill="#b6e31a" />
            <rect x="82" y="150" width="76" height="9" fill="#eef3f9" />
            <rect x="82" y="178" width="76" height="9" fill="#eef3f9" />
          </Peca>
        ) : null}
        {tem("avental") ? (
          <Peca key="avental">
            <path d="M98 112h44l8 30v112a8 8 0 0 1-8 8H98a8 8 0 0 1-8-8V142z" fill="#8a5a2b" />
            <path d="M98 112l-6-8M142 112l6-8" stroke="#8a5a2b" strokeWidth="5" strokeLinecap="round" />
          </Peca>
        ) : null}
        {tem("cinto") ? (
          <Peca key="cinto">
            <path d="M92 110l56 92M148 110l-56 92" stroke="#ff6b2c" strokeWidth="7" strokeLinecap="round" />
            <rect x="82" y="198" width="76" height="12" rx="5" fill="#ff6b2c" />
            <path d="M150 204c30 0 44-22 52-52" stroke="#ff6b2c" strokeWidth="5" fill="none" strokeLinecap="round" />
            <circle cx="203" cy="146" r="8" fill="none" stroke="#dbe4f2" strokeWidth="4" />
          </Peca>
        ) : null}
        {tem("luvas") ? (
          <Peca key="luvas">
            <rect x="48" y="212" width="34" height="38" rx="14" fill="#c77d2e" />
            <rect x="158" y="212" width="34" height="38" rx="14" fill="#c77d2e" />
          </Peca>
        ) : null}
        {tem("oculos") ? (
          <Peca key="oculos">
            <rect x="94" y="60" width="52" height="16" rx="8" fill="#9fd3ff" stroke="#0b1f3f" strokeWidth="2.5" />
            <path d="M120 60v16" stroke="#0b1f3f" strokeWidth="2.5" />
          </Peca>
        ) : null}
        {tem("auricular") ? (
          <Peca key="auricular">
            <path d="M88 68a32 32 0 0 1 64 0" stroke="#3b4658" strokeWidth="5" fill="none" />
            <rect x="80" y="58" width="14" height="26" rx="7" fill="#e5484d" />
            <rect x="146" y="58" width="14" height="26" rx="7" fill="#e5484d" />
          </Peca>
        ) : null}
        {tem("respirador") ? (
          <Peca key="respirador">
            <path d="M104 78h32l-4 20h-24z" fill="#d9dee6" stroke="#0b1f3f" strokeWidth="2" />
            <circle cx="102" cy="90" r="7" fill="#8b95a5" />
            <circle cx="138" cy="90" r="7" fill="#8b95a5" />
          </Peca>
        ) : null}
        {tem("mascara") ? (
          <Peca key="mascara">
            <rect x="88" y="42" width="64" height="66" rx="16" fill="#3b4658" />
            <rect x="99" y="60" width="42" height="15" rx="3" fill="#17382a" stroke="#84cd10" strokeWidth="2" />
          </Peca>
        ) : null}
        {tem("capacete") ? (
          <Peca key="capacete">
            <path d="M86 60a34 34 0 0 1 68 0v4H86z" fill="#fca405" />
            <rect x="78" y="60" width="84" height="9" rx="4.5" fill="#e08f00" />
            <rect x="116" y="27" width="8" height="33" rx="4" fill="#e08f00" />
          </Peca>
        ) : null}
      </AnimatePresence>
    </svg>
  );
}

export function EquipeOTrabalhador() {
  const [servicoId, setServicoId] = useState(SERVICOS_EPI[0]!.id);
  const [vestido, setVestido] = useState<Set<EpiId>>(new Set());
  const [aviso, setAviso] = useState<{ id: EpiId; tom: "certo" | "depende" | "errado"; texto: string; n: number } | null>(null);

  const servico = SERVICOS_EPI.find((s) => s.id === servicoId)!;
  const essenciais = EPIS.filter((e) => servico.itens[e.id].veredito === "precisa");
  const feitos = essenciais.filter((e) => vestido.has(e.id)).length;
  const pronto = feitos === essenciais.length;
  const nome = (id: EpiId) => servico.nomes?.[id] ?? EPIS.find((e) => e.id === id)!.nome;

  function trocarServico(id: string) {
    setServicoId(id);
    setVestido(new Set());
    setAviso(null);
  }

  function tocar(id: EpiId) {
    const item = servico.itens[id];
    const n = (aviso?.n ?? 0) + 1;
    if (vestido.has(id)) {
      const novo = new Set(vestido);
      novo.delete(id);
      setVestido(novo);
      setAviso(null);
      return;
    }
    if (item.veredito === "nao") {
      setAviso({ id, tom: "errado", texto: `${nome(id)}: não é para este serviço. ${item.porque}`, n });
      return;
    }
    setVestido(new Set(vestido).add(id));
    setAviso({ id, tom: item.veredito === "precisa" ? "certo" : "depende", texto: `${nome(id)}: ${item.veredito === "precisa" ? "certo." : "depende."} ${item.porque}`, n });
  }

  return (
    <section id="equipe-o-trabalhador" aria-label="Equipe o trabalhador" className="scroll-mt-20">
      <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <Revela aoRolar className="grid gap-6">
          <TituloMarca tamanho="lg" linha1="Equipe o trabalhador" linha2="para o serviço" />
          <p className="max-w-[58ch] text-lg text-muted">Escolha o serviço e toque nos equipamentos. O certo veste, o errado volta, e você vê o porquê de cada um.</p>
        </Revela>

        <Revela aoRolar atraso={0.06} className="mt-10 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {/* Palco */}
          <div className="relative flex flex-col overflow-hidden rounded-3xl bg-brand p-5 text-brand-foreground sm:p-7">
            <div role="tablist" aria-label="Serviço" className="-mx-5 flex gap-1 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
              {SERVICOS_EPI.map((s) => {
                const ativo = s.id === servicoId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={ativo}
                    onClick={() => trocarServico(s.id)}
                    className={cn("pressable relative h-10 shrink-0 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors duration-150", ativo ? "text-[#0b1f3f]" : "text-brand-foreground/80 hover:text-brand-foreground")}
                  >
                    {ativo ? <m.span layoutId="servico-ativo" aria-hidden className="absolute inset-0 rounded-full bg-white" transition={{ type: "spring", duration: 0.4, bounce: 0.15 }} /> : null}
                    <span className="relative">{s.nome}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-4 text-base text-brand-foreground/85">{servico.cena}</p>

            <div className="relative mt-2 grid h-[230px] place-items-center sm:mt-4 sm:h-[380px]">
              <Trabalhador vestido={vestido} />
              <AnimatePresence>
                {pronto ? (
                  <m.span
                    key="pronto"
                    initial={{ opacity: 0, scale: 1.6, rotate: -16 }}
                    animate={{ opacity: 1, scale: 1, rotate: -8 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
                    className="absolute top-3 right-0 rounded-md border-[3px] border-brand-accent px-3 py-1 font-display text-lg font-extrabold tracking-[0.1em] text-brand-accent uppercase"
                  >
                    Liberado
                  </m.span>
                ) : null}
              </AnimatePresence>
            </div>

            <div className="mt-2">
              <p className="flex items-baseline justify-between text-sm font-semibold">
                <span>Equipamentos essenciais</span>
                <span className="tabular">
                  {feitos} de {essenciais.length}
                </span>
              </p>
              <div aria-hidden className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/15">
                <m.div className="h-full origin-left rounded-full bg-brand-accent" initial={false} animate={{ scaleX: feitos / essenciais.length }} transition={{ type: "spring", duration: 0.5, bounce: 0.1 }} />
              </div>
            </div>
          </div>

          {/* Bancada de equipamentos */}
          <div className="flex flex-col rounded-3xl bg-surface p-5 ring-1 ring-border sm:p-7">
            <h3 className="font-display text-xl font-bold">Bancada de equipamentos</h3>
            <ul className="mt-4 grid grid-cols-2 gap-2 sm:gap-3">
              {EPIS.map((e) => {
                const usado = vestido.has(e.id);
                const veredito = servico.itens[e.id].veredito;
                const recusado = aviso?.tom === "errado" && aviso.id === e.id;
                return (
                  <li key={e.id}>
                    <m.button
                      type="button"
                      aria-pressed={usado}
                      onClick={() => tocar(e.id)}
                      key={recusado ? `${e.id}-${aviso.n}` : e.id}
                      animate={recusado ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
                      transition={{ duration: 0.35, ease: SAIDA_SUAVE }}
                      whileTap={{ scale: 0.97 }}
                      className={cn(
                        "flex min-h-16 w-full items-center gap-3 rounded-2xl p-3 text-left text-sm font-semibold transition-colors duration-150 sm:text-base",
                        usado
                          ? veredito === "precisa"
                            ? "bg-success-soft ring-2 ring-success-mark"
                            : "bg-warning-soft ring-2 ring-warning"
                          : "bg-surface-sunken hover:bg-primary-soft",
                      )}
                    >
                      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: e.cor }}>
                        {usado ? <Check className="size-5 text-[#0b1f3f]" strokeWidth={3} /> : null}
                      </span>
                      <span className="min-w-0">{nome(e.id)}</span>
                    </m.button>
                  </li>
                );
              })}
            </ul>

            {/* Resposta na hora, também lida por leitor de tela. */}
            <div aria-live="polite" className="mt-4 min-h-[5.5rem]">
              <AnimatePresence mode="wait">
                {aviso ? (
                  <m.p
                    key={aviso.n}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, ease: SAIDA_SUAVE }}
                    className={cn(
                      "rounded-2xl border-l-4 bg-surface-sunken p-4 text-base",
                      aviso.tom === "certo" && "border-success-mark",
                      aviso.tom === "depende" && "border-warning",
                      aviso.tom === "errado" && "border-[#e5484d]",
                    )}
                  >
                    {aviso.texto}
                  </m.p>
                ) : (
                  <m.p key="dica" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-4 text-base text-muted">
                    Toque num equipamento para vestir. Toque de novo para tirar.
                  </m.p>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
              {pronto ? (
                <Button asChild>
                  <Link href="/treinamentos#turma">
                    Treinar a minha equipe <ArrowRight aria-hidden strokeWidth={2} />
                  </Link>
                </Button>
              ) : null}
              <Button type="button" variant="ghost" onClick={() => trocarServico(servicoId)} disabled={vestido.size === 0}>
                <RotateCcw aria-hidden strokeWidth={1.75} /> Recomeçar
              </Button>
              <p className="basis-full pt-2 text-sm text-muted">Exemplos típicos. O EPI certo de cada função sai do PGR da sua empresa.</p>
            </div>
          </div>
        </Revela>
      </div>
    </section>
  );
}
