/*
 * Endereço público do site, para mapa do site, robots e imagem de compartilhamento.
 * Ordem: o definido no ambiente (NEXT_PUBLIC_APP_URL: o domínio definitivo ou o endereço
 * workers.dev da Cloudflare), o da Vercel (se um dia voltar para lá), o local.
 */
export function baseUrl(): string {
  const fixo = process.env.NEXT_PUBLIC_APP_URL;
  if (fixo && !fixo.includes("localhost")) return fixo.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}
