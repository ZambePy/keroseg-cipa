"use client";

import { useCallback, useEffect, useRef } from "react";
import { m, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useSpring } from "motion/react";

/*
 * Efeito de fundo do hero: a malha de pontos da apresentação da KeroSeg, viva.
 * Uma onda diagonal atravessa a malha e acende os pontos em verde; no computador,
 * os pontos perto do mouse também acendem (a posição segue o mouse com mola).
 * Tudo em cor cheia, sem gradiente nem desfoque. Para quando o hero sai da tela e
 * fica parada para quem prefere menos movimento.
 */
const PASSO = 26; // distância entre os pontos, em px
const RAIO = 1.1;
const RAIO_EXTRA = 2;
const COMPRIMENTO = 1100; // distância entre duas ondas, em px
const LARGURA_ONDA = 150;
const VELOCIDADE = 0.11; // px por ms
const ALCANCE_MOUSE = 170;

type Ponto = [x: number, y: number, raio: number];

const suaviza = (v: number) => v * v * (3 - 2 * v);

export function MalhaViva() {
  const ref = useRef<HTMLCanvasElement>(null);
  const visivel = useInView(ref);
  const reduz = useReducedMotion();
  const medida = useRef({ w: 0, h: 0 });
  const cores = useRef({ base: "#1f3c68", verde: "#3da531", limao: "#84cd10" });

  const mouseX = useMotionValue(-9999);
  const mouseY = useMotionValue(-9999);
  const mx = useSpring(mouseX, { stiffness: 140, damping: 22 });
  const my = useSpring(mouseY, { stiffness: 140, damping: 22 });

  const desenha = useCallback(
    (tempo: number, comOnda: boolean) => {
      const tela = ref.current;
      const ctx = tela?.getContext("2d");
      const { w, h } = medida.current;
      if (!ctx || !w || !h) return;
      ctx.clearRect(0, 0, w, h);

      const largo = w >= 1024;
      const px = mx.get();
      const py = my.get();
      const apagados: Ponto[] = [];
      const verdes: Ponto[] = [];
      const limoes: Ponto[] = [];

      for (let y = PASSO / 2; y < h; y += PASSO) {
        for (let x = PASSO / 2; x < w; x += PASSO) {
          let forca = 0;
          if (comOnda) {
            const fase = (((x + y * 0.6 - tempo * VELOCIDADE) % COMPRIMENTO) + COMPRIMENTO) % COMPRIMENTO;
            forca = Math.max(0, 1 - Math.abs(fase - COMPRIMENTO / 2) / LARGURA_ONDA);
            const d = Math.hypot(x - px, y - py);
            forca = Math.max(forca, 1 - d / ALCANCE_MOUSE);
          }
          // Atrás do texto o efeito fica mais discreto; do lado do painel, inteiro.
          const peso = largo ? 0.35 + 0.65 * suaviza(Math.min(1, Math.max(0, (x / w - 0.4) / 0.25))) : 0.5;
          const k = suaviza(Math.max(0, forca)) * peso;
          (k > 0.6 ? limoes : k > 0.12 ? verdes : apagados).push([x, y, RAIO + RAIO_EXTRA * k]);
        }
      }

      const camadas: [string, Ponto[]][] = [
        [cores.current.base, apagados],
        [cores.current.verde, verdes],
        [cores.current.limao, limoes],
      ];
      camadas.forEach(([tom, pontos]) => {
        ctx.fillStyle = tom;
        ctx.beginPath();
        for (const [x, y, r] of pontos) {
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, Math.PI * 2);
        }
        ctx.fill();
      });
    },
    [mx, my],
  );

  // Tamanho da tela de desenho e cores do tema.
  useEffect(() => {
    const tela = ref.current;
    if (!tela) return;

    const leCores = () => {
      const estilo = getComputedStyle(tela);
      const le = (nome: string, padrao: string) => estilo.getPropertyValue(nome).trim() || padrao;
      cores.current = { base: le("--border", "#1f3c68"), verde: le("--success-mark", "#3da531"), limao: le("--brand-accent", "#84cd10") };
    };
    const ajusta = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { width, height } = tela.getBoundingClientRect();
      medida.current = { w: width, h: height };
      tela.width = Math.round(width * dpr);
      tela.height = Math.round(height * dpr);
      tela.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
      desenha(0, false);
    };

    leCores();
    ajusta();
    const tamanho = new ResizeObserver(ajusta);
    tamanho.observe(tela);
    const tema = new MutationObserver(() => {
      leCores();
      desenha(0, false);
    });
    tema.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      tamanho.disconnect();
      tema.disconnect();
    };
  }, [desenha]);

  // O mouse acende os pontos por perto. Só mouse: no toque não existe "passar por cima".
  useEffect(() => {
    if (reduz) return;
    const move = (e: PointerEvent) => {
      const tela = ref.current;
      if (!tela || e.pointerType !== "mouse") return;
      const caixa = tela.getBoundingClientRect();
      mouseX.set(e.clientX - caixa.left);
      mouseY.set(e.clientY - caixa.top);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [mouseX, mouseY, reduz]);

  useAnimationFrame((tempo) => {
    if (visivel && !reduz) desenha(tempo, true);
  });

  return (
    <m.canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 size-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.2 }}
    />
  );
}
