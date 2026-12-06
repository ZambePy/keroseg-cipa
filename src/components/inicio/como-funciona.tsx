"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarClock, Smartphone, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { IconeCirculo } from "@/components/icone-estado";

/*
 * "Como funciona": três passos em sequência real (por isso a numeração),
 * ligados por uma linha que se desenha uma vez quando a seção entra na tela.
 * É o único efeito de rolagem da página.
 */
const PASSOS = [
  {
    Icone: CalendarClock,
    titulo: "A KeroSeg prepara a eleição",
    texto: "Cadastra a empresa, os funcionários e os candidatos, define início e fim da votação e entrega o link.",
  },
  {
    Icone: Smartphone,
    titulo: "O funcionário vota pelo celular",
    texto: "Entra com CPF e data de nascimento, escolhe o candidato, confirma e recebe um comprovante. Uma vez só.",
  },
  {
    Icone: Trophy,
    titulo: "O resultado sai para todos",
    texto: "Enquanto a votação está aberta, o RH vê só quem falta. Quando o prazo acaba, o resultado aparece para todo mundo.",
  },
] as const;

export function ComoFunciona() {
  const ref = useRef<HTMLDivElement>(null);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entrada]) => {
        if (entrada?.isIntersecting) {
          setVisivel(true);
          obs.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative">
      {/* Linha que liga os passos (desktop): cresce da esquerda para a direita uma vez. */}
      <div
        aria-hidden
        className="absolute top-8 right-[calc(33.333%-1rem)] left-8 hidden h-0.5 origin-left rounded-full bg-success-mark transition-transform duration-700 ease-[var(--ease-in-out)] motion-reduce:transition-none md:block"
        style={{ transform: visivel ? "scaleX(1)" : "scaleX(0)" }}
      />

      <ol className="grid gap-8 md:grid-cols-3 md:gap-6">
        {PASSOS.map((p, i) => (
          <li key={p.titulo} className={cn("relative grid gap-4 transition-[opacity,transform] duration-500 ease-[var(--ease-out)] motion-reduce:transition-none", visivel ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0")} style={{ transitionDelay: `${i * 140}ms` }}>
            <IconeCirculo Icone={p.Icone} tamanho="lg" className="bg-surface" />
            <div className="grid gap-1">
              <span className="font-display text-sm font-bold text-success">Passo {i + 1}</span>
              <h3 className="font-display text-xl font-bold leading-snug">{p.titulo}</h3>
            </div>
            <p className="text-base text-muted">{p.texto}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
