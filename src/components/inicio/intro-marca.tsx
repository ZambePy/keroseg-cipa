"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Logo } from "@/components/marca/logo";
import { FundoMarca } from "@/components/marca/fundo-marca";

/*
 * Intro da marca ao abrir a plataforma: tela cheia azul-marinho, o logo da
 * KeroSeg grande no centro, o slogan, e a cortina sobe revelando o hero.
 * Roda uma vez por visita (sessionStorage); clique ou tecla pula; com
 * prefers-reduced-motion nem aparece. O hero fica renderizado por baixo o
 * tempo todo, então nada de layout muda quando a intro sai.
 */
const CHAVE = "keroseg-intro-vista";
const DURACAO_MS = 2300;

/** Decide uma vez por visita se a intro deve aparecer. null no servidor. */
function deveMostrar(): boolean {
  try {
    if (sessionStorage.getItem(CHAVE)) return false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if (navigator.webdriver) return false; // testes e auditorias automáticas veem o hero direto
    sessionStorage.setItem(CHAVE, "1");
    return true;
  } catch {
    return false;
  }
}
let decisao: boolean | null = null;
const lerDecisao = () => (decisao ??= deveMostrar());
const assinarNada = () => () => {};

export function IntroMarca() {
  const mostrar = useSyncExternalStore(assinarNada, lerDecisao, () => false);
  const [saindo, setSaindo] = useState(false);
  const [fechada, setFechada] = useState(false);
  const estado = !mostrar || fechada ? "oculta" : saindo ? "saindo" : "mostrando";
  const setEstado = (e: "oculta" | "mostrando" | "saindo") => {
    if (e === "saindo") setSaindo(true);
    if (e === "oculta") setFechada(true);
  };

  useEffect(() => {
    if (!mostrar) return;
    const id = setTimeout(() => setSaindo(true), DURACAO_MS);
    return () => clearTimeout(id);
  }, [mostrar]);

  useEffect(() => {
    if (estado !== "mostrando") return;
    const pular = () => setEstado("saindo");
    window.addEventListener("keydown", pular, { once: true });
    return () => window.removeEventListener("keydown", pular);
  }, [estado]);

  if (estado === "oculta") return null;

  return (
    <div
      role="presentation"
      onClick={() => setEstado("saindo")}
      onAnimationEnd={(e) => {
        if (e.animationName === "intro-cortina") setEstado("oculta");
      }}
      className="fixed inset-0 z-50 grid cursor-pointer place-items-center overflow-hidden bg-brand text-brand-foreground"
      style={estado === "saindo" ? { animation: "intro-cortina 700ms var(--ease-in-out) forwards" } : undefined}
    >
      <FundoMarca tom="escuro" intensidade="forte" />
      <div className="relative grid justify-items-center gap-6 px-6 text-center" style={{ animation: "intro-logo 900ms var(--ease-out) both" }}>
        <Logo versao="vertical" altura={220} fundo="escuro" prioridade className="max-w-[70vw] [&_img]:h-auto [&_img]:max-w-full" />
        <span aria-hidden className="block h-1 w-16 origin-left rounded-full bg-brand-accent" style={{ animation: "desenha-barra 700ms var(--ease-out) 500ms both" }} />
        <p className="font-display text-xl font-semibold text-white/85 sm:text-2xl" style={{ animation: "intro-logo 700ms var(--ease-out) 650ms both" }}>
          Mais que conformidade. Segurança para crescer.
        </p>
      </div>
      <p className="absolute bottom-8 text-sm text-white/50" style={{ animation: "intro-logo 600ms var(--ease-out) 1200ms both" }}>
        Toque para continuar
      </p>
    </div>
  );
}
