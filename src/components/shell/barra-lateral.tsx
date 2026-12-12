"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { Building2, Inbox, LayoutGrid, LogOut, Trophy, Vote } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Papel } from "@/lib/dados/tipos";
import { Logo } from "@/components/marca/logo";

/*
 * Barra lateral do painel: coluna azul-marinho arredondada, solta da borda,
 * com ícones. O item ativo ganha um "encaixe" claro que se funde com o conteúdo,
 * como na referência do dashboard. No celular vira uma barra no rodapé.
 */

interface Item {
  href: string;
  rotulo: string;
  Icone: LucideIcon;
}

const ITENS: Record<Papel, Item[]> = {
  rh: [
    { href: "/painel", rotulo: "Andamento", Icone: LayoutGrid },
    { href: "/painel/resultado", rotulo: "Resultado", Icone: Trophy },
  ],
  keroseg: [
    { href: "/admin", rotulo: "Empresas", Icone: Building2 },
    { href: "/admin/eleicoes", rotulo: "Eleições", Icone: Vote },
    { href: "/admin/pedidos", rotulo: "Pedidos", Icone: Inbox },
  ],
};

export function BarraLateral({ papel, acaoSair }: { papel: Papel; acaoSair: () => Promise<void> }) {
  const caminho = usePathname();
  const itens = ITENS[papel];

  return (
    <nav
      aria-label="Principal"
      className={cn(
        "fixed inset-x-3 bottom-3 z-20 flex h-16 items-center justify-around rounded-3xl bg-brand px-2 text-brand-foreground shadow-dialog dark:ring-1 dark:ring-white/10",
        "lg:inset-auto lg:top-3 lg:bottom-3 lg:left-3 lg:h-auto lg:w-[84px] lg:flex-col lg:justify-start lg:gap-2 lg:px-0 lg:py-5",
      )}
      style={{ paddingBottom: "max(0px, env(safe-area-inset-bottom))" }}
    >
      <Link href="/" className="pressable hidden rounded-xl p-1 lg:mb-5 lg:block" aria-label="Página inicial">
        <Logo versao="escudo" altura={56} />
      </Link>

      <ul className="flex flex-1 items-center justify-around gap-1 lg:w-full lg:flex-col lg:justify-start lg:gap-1">
        {itens.map(({ href, rotulo, Icone }) => {
          const ativo = caminho === href || (href !== "/painel" && href !== "/admin" && caminho.startsWith(href));
          return (
            <li key={href} className="relative lg:w-full">
              <Link
                href={href}
                aria-current={ativo ? "page" : undefined}
                className={cn(
                  "pressable group relative flex h-12 w-14 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold",
                  "text-white/70 hover:text-white",
                  "lg:mx-auto lg:h-14 lg:w-16",
                  ativo && "text-white",
                )}
              >
                {/* Encaixe: no desktop, uma aba clara sai da barra e encosta no conteúdo. */}
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-0 rounded-xl transition-[background-color,transform] duration-200 ease-out",
                    ativo ? "bg-white/12 lg:bg-background lg:text-foreground lg:rounded-r-none lg:left-2 lg:-right-3 lg:rounded-l-2xl" : "bg-transparent",
                  )}
                />
                <Icone
                  aria-hidden
                  strokeWidth={1.75}
                  className={cn("relative size-5 transition-transform duration-200 ease-out group-hover:scale-105", ativo && "lg:text-primary")}
                />
                <span className={cn("relative lg:sr-only", ativo && "lg:text-foreground")}>{rotulo}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <form action={acaoSair} className="lg:mt-auto lg:w-full">
        <button
          type="submit"
          className="pressable flex h-12 w-14 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold text-white/70 hover:text-white lg:mx-auto lg:h-14"
          aria-label="Sair"
        >
          <LogOut aria-hidden strokeWidth={1.75} className="size-5" />
          <span className="lg:sr-only">Sair</span>
        </button>
      </form>
    </nav>
  );
}
