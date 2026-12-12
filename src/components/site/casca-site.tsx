import type { ReactNode } from "react";
import { BotaoWhatsapp } from "./botao-whatsapp";
import { FundoVivo } from "./fundo-vivo";
import { MovimentoSite } from "./movimento";
import { Navbar } from "./navbar";
import { RodapeSite } from "./rodape-site";

/* Casca de todas as páginas do site: tom de azul do site, fundo, barra, rodapé e atalho do WhatsApp. */
export function CascaSite({ children }: { children: ReactNode }) {
  return (
    <MovimentoSite>
      <div className="site isolate min-h-dvh bg-background text-foreground">
        <a href="#conteudo" className="sr-only z-[60] rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
          Pular para o conteúdo
        </a>
        <FundoVivo />
        <Navbar />
        <main id="conteudo">{children}</main>
        <RodapeSite />
        <BotaoWhatsapp />
      </div>
    </MovimentoSite>
  );
}
