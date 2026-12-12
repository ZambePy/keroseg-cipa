import type { MetadataRoute } from "next";
import { baseUrl } from "@/lib/site/base-url";

/* Buscadores: só o site institucional, e só no domínio definitivo (SITE_INDEXAVEL=1). */
export default function robots(): MetadataRoute.Robots {
  if (process.env.SITE_INDEXAVEL !== "1") return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/painel", "/admin", "/entrar", "/v/", "/design"] },
    sitemap: `${baseUrl()}/sitemap.xml`,
  };
}
