import type { MetadataRoute } from "next";
import { baseUrl } from "@/lib/site/base-url";
import { ARTIGOS } from "@/lib/site/conteudo";

/* Mapa do site: só as páginas institucionais. A plataforma (votação, painéis) fica de fora. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = baseUrl();
  const paginas = ["", "/setores", "/treinamentos", "/prazos", "/glossario", "/parceiros", "/conteudo", "/cipa", "/privacidade"];
  return [
    ...paginas.map((p) => ({ url: `${base}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.6 })),
    ...ARTIGOS.map((a) => ({ url: `${base}/conteudo/${a.slug}`, changeFrequency: "yearly" as const, priority: 0.5 })),
  ];
}
