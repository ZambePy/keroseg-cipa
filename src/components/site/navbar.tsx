"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, m, useMotionValueEvent, useScroll } from "motion/react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/marca/logo";
import { cn } from "@/lib/utils";
import { SAIDA_SUAVE } from "./movimento";

const LINKS = [
  { href: "/#servicos", rotulo: "Serviços" },
  { href: "/setores", rotulo: "Setores" },
  { href: "/treinamentos", rotulo: "Treinamentos" },
  { href: "/conteudo", rotulo: "Conteúdo" },
  { href: "/parceiros", rotulo: "Parceiros" },
  { href: "/cipa", rotulo: "Eleição da CIPA" },
] as const;

/* Só no menu do celular, que tem espaço: o que no computador fica no rodapé. */
const LINKS_MENU = [
  ...LINKS,
  { href: "/glossario", rotulo: "Glossário" },
  { href: "/prazos", rotulo: "Prazos" },
] as const;

/*
 * Barra fixa do site. No topo da página é transparente (o fundo aparece);
 * depois de rolar ganha fundo e linha, para o texto por baixo não brigar com os links.
 * No celular os links viram um menu de tela inteira.
 */
export function Navbar() {
  const [rolou, setRolou] = useState(false);
  const [aberto, setAberto] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => setRolou(y > 12));

  useEffect(() => {
    if (!aberto) return;
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAberto(false);
    };
    window.addEventListener("keydown", aoTeclar);
    return () => {
      document.body.style.overflow = antes;
      window.removeEventListener("keydown", aoTeclar);
    };
  }, [aberto]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        <m.div
          aria-hidden
          className="absolute inset-0 border-b border-border bg-background/85 backdrop-blur-md"
          initial={false}
          animate={{ opacity: rolou || aberto ? 1 : 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        />
        <div className="relative mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" aria-label="KeroSeg, página inicial" className="inline-flex min-h-11 items-center" onClick={() => setAberto(false)}>
            <Logo altura={36} prioridade />
          </Link>

          <nav aria-label="Principal" className="hidden items-center gap-6 lg:flex">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "relative inline-flex min-h-11 items-center text-sm font-semibold text-muted transition-colors duration-200 hover:text-foreground",
                  "after:absolute after:inset-x-0 after:bottom-2 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-success-mark",
                  "after:transition-transform after:duration-200 after:ease-out hover:after:scale-x-100",
                )}
              >
                {l.rotulo}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Button asChild className="hidden sm:inline-flex">
              <Link href="/#orcamento">Pedir orçamento</Link>
            </Button>
            <button
              type="button"
              className="pressable grid size-11 place-items-center rounded-lg text-foreground hover:bg-primary-soft lg:hidden"
              aria-expanded={aberto}
              aria-controls="menu-site"
              aria-label={aberto ? "Fechar menu" : "Abrir menu"}
              onClick={() => setAberto((v) => !v)}
            >
              {aberto ? <X aria-hidden className="size-6" strokeWidth={2} /> : <Menu aria-hidden className="size-6" strokeWidth={2} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {aberto ? (
          <m.nav
            id="menu-site"
            aria-label="Menu"
            className="fixed inset-0 z-40 flex flex-col gap-2 overflow-y-auto bg-background px-5 pt-24 pb-8 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {LINKS_MENU.map((l, i) => (
              <m.div
                key={l.href}
                initial={{ opacity: 0, transform: "translateY(10px)" }}
                animate={{ opacity: 1, transform: "translateY(0px)" }}
                transition={{ duration: 0.3, delay: 0.04 + i * 0.04, ease: SAIDA_SUAVE }}
              >
                <Link
                  href={l.href}
                  onClick={() => setAberto(false)}
                  className="flex min-h-13 items-center border-b border-border font-display text-xl font-bold text-foreground"
                >
                  {l.rotulo}
                </Link>
              </m.div>
            ))}
            <Button asChild size="xl" block className="mt-6">
              <Link href="/#orcamento" onClick={() => setAberto(false)}>
                Pedir orçamento
              </Link>
            </Button>
          </m.nav>
        ) : null}
      </AnimatePresence>
    </>
  );
}
