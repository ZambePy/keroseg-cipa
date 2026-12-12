import type { Metadata } from "next";

/* Metadados das páginas do site. O resto da plataforma fica fora dos buscadores (layout raiz). */
export function metaSite(titulo: string, descricao: string): Metadata {
  const completo = `${titulo} · KeroSeg`;
  return {
    title: { absolute: completo },
    description: descricao,
    robots: { index: true, follow: true },
    openGraph: { title: completo, description: descricao, type: "website", locale: "pt_BR", siteName: "KeroSeg" },
    twitter: { card: "summary", title: completo, description: descricao },
  };
}
