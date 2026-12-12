import type { ReactNode } from "react";
import type { Papel } from "@/lib/dados/tipos";
import { MovimentoSite } from "@/components/site/movimento";
import { BarraLateral } from "./barra-lateral";

/** Casca da área logada: barra lateral + conteúdo. O movimento (biblioteca motion) é ligado aqui. */
export function CascaPainel({ papel, acaoSair, children }: { papel: Papel; acaoSair: () => Promise<void>; children: ReactNode }) {
  return (
    <MovimentoSite>
      <div className="min-h-dvh">
        <BarraLateral papel={papel} acaoSair={acaoSair} />
        <main className="mx-auto max-w-[1480px] px-4 pt-5 pb-28 sm:px-6 lg:pt-7 lg:pr-8 lg:pb-10 lg:pl-[276px] print:p-0">{children}</main>
      </div>
    </MovimentoSite>
  );
}
