import type { Metadata } from "next";

/*
 * O site só aparece nos buscadores quando SITE_INDEXAVEL=1, ou seja, no domínio definitivo.
 * Num endereço provisório (workers.dev) ele fica fora, para o Google não guardar o endereço errado.
 * O resto da plataforma fica sempre fora (layout raiz).
 */
export function robotsSite(): NonNullable<Metadata["robots"]> {
  const indexavel = process.env.SITE_INDEXAVEL === "1";
  return { index: indexavel, follow: indexavel };
}

/* Metadados das páginas do site. */
export function metaSite(titulo: string, descricao: string): Metadata {
  const completo = `${titulo} · KeroSeg`;
  return {
    title: { absolute: completo },
    description: descricao,
    robots: robotsSite(),
    openGraph: { title: completo, description: descricao, type: "website", locale: "pt_BR", siteName: "KeroSeg", images: ["/opengraph-image.png"] },
    twitter: { card: "summary_large_image", images: ["/opengraph-image.png"], title: completo, description: descricao },
  };
}
