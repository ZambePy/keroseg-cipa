import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

/*
 * Adaptador OpenNext para o Cloudflare Workers.
 * As páginas geradas no build (site institucional, conteúdo) saem dos arquivos estáticos do
 * próprio Worker, sem R2 nem KV: o app não usa revalidação por tempo, e as telas com dados
 * (votação, painéis) são dinâmicas. Se um dia houver ISR, trocar por um cache em R2.
 */
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
