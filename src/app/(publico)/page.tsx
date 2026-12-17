import type { Metadata } from "next";
import { robotsSite } from "@/lib/site/meta";
import { CascaSite } from "@/components/site/casca-site";
import { ComoFunciona } from "@/components/site/como-funciona";
import { Diagnostico } from "@/components/site/diagnostico";
import { Duvidas } from "@/components/site/duvidas";
import { Empresa } from "@/components/site/empresa";
import { EquipeOTrabalhador } from "@/components/site/equipe-o-trabalhador";
import { Galpao } from "@/components/site/galpao";
import { Hero } from "@/components/site/hero";
import { Orcamento } from "@/components/site/orcamento";
import { Pacotes } from "@/components/site/pacotes";
import { Riscos } from "@/components/site/riscos";
import { Servicos } from "@/components/site/servicos";

const TITULO = "KeroSeg · Saúde e Segurança do Trabalho para empresas";
const DESCRICAO =
  "Consultoria de SST desde 2018: PGR, PCMSO, eSocial, treinamentos, perícias e ergonomia para indústrias, transportadoras e obras. Mais que conformidade. Segurança para crescer.";

export const metadata: Metadata = {
  title: { absolute: TITULO },
  description: DESCRICAO,
  robots: robotsSite(),
  openGraph: { title: TITULO, description: DESCRICAO, type: "website", locale: "pt_BR", siteName: "KeroSeg", images: ["/opengraph-image.png"] },
  twitter: { card: "summary_large_image", images: ["/opengraph-image.png"], title: TITULO, description: DESCRICAO },
};

/* Site institucional da KeroSeg. A apresentação da plataforma da CIPA fica em /cipa. */
export default function Inicio() {
  return (
    <CascaSite>
      <Hero />
      <Galpao />
      <Servicos />
      <EquipeOTrabalhador />
      <Diagnostico />
      <ComoFunciona />
      <Riscos />
      <Empresa />
      <Pacotes />
      <Duvidas />
      <Orcamento />
    </CascaSite>
  );
}
