import type { Metadata } from "next";
import { Duvidas } from "@/components/site/duvidas";
import { Empresa } from "@/components/site/empresa";
import { FundoVivo } from "@/components/site/fundo-vivo";
import { Hero } from "@/components/site/hero";
import { MovimentoSite } from "@/components/site/movimento";
import { Navbar } from "@/components/site/navbar";
import { Orcamento } from "@/components/site/orcamento";
import { Pacotes } from "@/components/site/pacotes";
import { RodapeSite } from "@/components/site/rodape-site";
import { Servicos } from "@/components/site/servicos";

const TITULO = "KeroSeg · Saúde e Segurança do Trabalho para empresas";
const DESCRICAO =
  "Consultoria de SST desde 2018: PGR, PCMSO, eSocial, treinamentos, perícias e ergonomia para indústrias, transportadoras e obras. Mais que conformidade. Segurança para crescer.";

export const metadata: Metadata = {
  title: { absolute: TITULO },
  description: DESCRICAO,
  /* O resto da plataforma continua fora dos buscadores (layout raiz); só o site aparece. */
  robots: { index: true, follow: true },
  openGraph: { title: TITULO, description: DESCRICAO, type: "website", locale: "pt_BR", siteName: "KeroSeg" },
  twitter: { card: "summary", title: TITULO, description: DESCRICAO },
};

/* Site institucional da KeroSeg. A apresentação da plataforma da CIPA fica em /cipa. */
export default function Inicio() {
  return (
    <MovimentoSite>
      <div className="site isolate min-h-dvh bg-background text-foreground">
      <a href="#conteudo" className="sr-only z-[60] rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Pular para o conteúdo
      </a>
      <FundoVivo />
      <Navbar />
      <main id="conteudo">
        <Hero />
        <Servicos />
        <Empresa />
        <Pacotes />
        <Duvidas />
        <Orcamento />
      </main>
      <RodapeSite />
      </div>
    </MovimentoSite>
  );
}
