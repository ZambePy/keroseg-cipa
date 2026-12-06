import type { ReactNode } from "react";
import type { Papel } from "@/lib/dados/tipos";
import { BarraLateral } from "./barra-lateral";

/** Casca da área logada: barra lateral + conteúdo com entrada orquestrada. */
export function CascaPainel({ papel, acaoSair, children }: { papel: Papel; acaoSair: () => Promise<void>; children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-background">
      <BarraLateral papel={papel} acaoSair={acaoSair} />
      <main className="mx-auto max-w-[1400px] px-4 pt-5 pb-28 sm:px-6 lg:pl-[116px] lg:pr-8 lg:pt-6 lg:pb-10">
        {children}
      </main>
    </div>
  );
}
