"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { Building2, ChevronLeft, ChevronRight, CircleHelp, GraduationCap, Inbox, LayoutGrid, ListChecks, LogOut, Megaphone, MessageCircle, Trophy, UserRound, Users, Vote } from "lucide-react";
import { m } from "motion/react";
import { cn } from "@/lib/utils";
import type { Papel } from "@/lib/dados/tipos";
import { linkWhatsapp } from "@/lib/site/contato";
import { Logo } from "@/components/marca/logo";

/*
 * Barra lateral do painel: coluna azul-marinho arredondada, solta da borda, com ícone e
 * rótulo. O item ativo é uma aba da cor do fundo que encosta no conteúdo e desliza de um
 * item para o outro (motion, layoutId). No celular vira uma barra no rodapé, que rola para o lado:
 * setas nas pontas mostram que há mais seções, e a seção aberta é trazida para a vista.
 */

interface Item {
  href: string;
  rotulo: string;
  Icone: LucideIcon;
}

const ITENS: Record<Papel, { titulo: string; itens: Item[] }> = {
  rh: {
    titulo: "Painel da empresa",
    itens: [
      { href: "/painel", rotulo: "Visão geral", Icone: LayoutGrid },
      { href: "/painel/etapas", rotulo: "Etapas", Icone: ListChecks },
      { href: "/painel/divulgacao", rotulo: "Divulgação", Icone: Megaphone },
      { href: "/painel/candidatos", rotulo: "Candidatos", Icone: Users },
      { href: "/painel/resultado", rotulo: "Resultado", Icone: Trophy },
      { href: "/painel/treinamentos", rotulo: "Treinamentos", Icone: GraduationCap },
      { href: "/painel/ajuda", rotulo: "Ajuda", Icone: CircleHelp },
      { href: "/painel/perfil", rotulo: "Perfil", Icone: UserRound },
    ],
  },
  keroseg: {
    titulo: "KeroSeg",
    itens: [
      { href: "/admin", rotulo: "Empresas", Icone: Building2 },
      { href: "/admin/eleicoes", rotulo: "Eleições", Icone: Vote },
      { href: "/admin/treinamentos", rotulo: "Treinamentos", Icone: GraduationCap },
      { href: "/admin/pedidos", rotulo: "Pedidos", Icone: Inbox },
      { href: "/admin/perfil", rotulo: "Perfil", Icone: UserRound },
    ],
  },
};

const MOLA = { type: "spring", duration: 0.4, bounce: 0.15 } as const;

export function BarraLateral({ papel, acaoSair }: { papel: Papel; acaoSair: () => Promise<void> }) {
  const caminho = usePathname();
  const { titulo, itens } = ITENS[papel];

  // No celular a lista rola para o lado. "antes" e "depois" dizem se há seção escondida em cada ponta.
  const lista = useRef<HTMLUListElement>(null);
  const [escondido, setEscondido] = useState({ antes: false, depois: false });
  useEffect(() => {
    const ul = lista.current;
    if (!ul) return;
    const medir = () => {
      const antes = ul.scrollLeft > 4;
      const depois = ul.scrollLeft + ul.clientWidth < ul.scrollWidth - 4;
      setEscondido((atual) => (atual.antes === antes && atual.depois === depois ? atual : { antes, depois }));
    };
    const observador = new ResizeObserver(medir);
    observador.observe(ul);
    ul.addEventListener("scroll", medir, { passive: true });
    return () => {
      observador.disconnect();
      ul.removeEventListener("scroll", medir);
    };
  }, []);
  // A seção aberta nunca fica escondida fora da barra.
  useEffect(() => {
    const ul = lista.current;
    const ativo = ul?.querySelector<HTMLElement>("[aria-current=page]");
    if (!ul || !ativo || ul.scrollWidth <= ul.clientWidth) return;
    const caixa = ul.getBoundingClientRect();
    const item = ativo.getBoundingClientRect();
    ul.scrollTo({ left: ul.scrollLeft + item.left - caixa.left - (caixa.width - item.width) / 2 });
  }, [caminho]);
  const rolar = (sentido: 1 | -1) => lista.current?.scrollBy({ left: sentido * 180, behavior: "smooth" });
  const seta = "pressable grid h-12 w-6 shrink-0 place-items-center rounded-lg text-white/80 hover:text-white lg:hidden";

  return (
    <nav
      aria-label="Principal"
      className={cn(
        "fixed inset-x-3 bottom-3 z-20 flex h-16 items-center gap-1 rounded-3xl bg-brand px-2 text-brand-foreground shadow-dialog dark:ring-1 dark:ring-white/10 print:hidden",
        "lg:inset-auto lg:top-3 lg:bottom-3 lg:left-3 lg:h-auto lg:w-60 lg:flex-col lg:items-stretch lg:gap-0 lg:px-0 lg:py-6",
      )}
      style={{ paddingBottom: "max(0px, env(safe-area-inset-bottom))" }}
    >
      <Link href="/" className="pressable mx-5 mb-7 hidden w-fit rounded-lg lg:block" aria-label="Página inicial">
        <Logo altura={40} fundo="escuro" />
      </Link>
      <p className="mx-6 mb-2 hidden text-xs font-semibold text-white/55 lg:block">{titulo}</p>

      {escondido.antes ? (
        <button type="button" onClick={() => rolar(-1)} aria-label="Ver as seções anteriores" className={seta}>
          <ChevronLeft aria-hidden strokeWidth={2} className="size-5" />
        </button>
      ) : null}
      <ul ref={lista} className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none] lg:flex-none lg:flex-col lg:items-stretch lg:gap-1 lg:overflow-visible lg:pl-3">
        {itens.map(({ href, rotulo, Icone }) => {
          const ativo = caminho === href || (href !== "/painel" && href !== "/admin" && caminho.startsWith(href));
          return (
            <li key={href} className="relative shrink-0">
              <Link
                href={href}
                aria-current={ativo ? "page" : undefined}
                className={cn(
                  "pressable group relative flex h-12 w-[68px] flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-semibold transition-colors duration-150",
                  "lg:h-11 lg:w-auto lg:flex-row lg:justify-start lg:gap-3 lg:rounded-r-none lg:rounded-l-xl lg:px-3 lg:text-sm",
                  ativo ? "text-white lg:text-foreground" : "text-white/70 hover:text-white",
                )}
              >
                {ativo ? (
                  <m.span
                    layoutId="item-ativo"
                    transition={MOLA}
                    aria-hidden
                    className="absolute inset-0 rounded-xl bg-white/12 lg:rounded-r-none lg:rounded-l-xl lg:bg-background"
                  />
                ) : null}
                <Icone aria-hidden strokeWidth={1.75} className={cn("relative size-5 shrink-0", ativo && "lg:text-primary")} />
                <span className="relative">{rotulo}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      {escondido.depois ? (
        <button type="button" onClick={() => rolar(1)} aria-label="Ver mais seções" className={seta}>
          <ChevronRight aria-hidden strokeWidth={2} className="size-5" />
        </button>
      ) : null}

      <div className="flex shrink-0 items-center lg:mt-auto lg:flex-col lg:items-stretch lg:gap-1 lg:px-3">
        {papel === "rh" ? (
          <a
            href={linkWhatsapp("Olá, KeroSeg! Preciso de ajuda no painel da empresa.")}
            target="_blank"
            rel="noopener noreferrer"
            className="pressable hidden h-11 items-center gap-3 rounded-xl bg-white/8 px-3 text-sm font-semibold text-white hover:bg-white/14 lg:flex"
          >
            <MessageCircle aria-hidden strokeWidth={1.75} className="size-5 text-brand-accent" />
            Falar com a KeroSeg
          </a>
        ) : null}
        <form action={acaoSair}>
          <button
            type="submit"
            className="pressable flex h-12 w-[60px] flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-semibold text-white/70 hover:text-white lg:h-11 lg:w-full lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-sm"
          >
            <LogOut aria-hidden strokeWidth={1.75} className="size-5" />
            Sair
          </button>
        </form>
      </div>
    </nav>
  );
}
