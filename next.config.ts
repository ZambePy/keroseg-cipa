import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // cacheComponents fica desligado até a Fase 1: as páginas leem cookies e dados por requisição.
  reactStrictMode: true,
  // No Cloudflare Workers a otimização de imagem do Next exigiria o Cloudflare Images (cobrado por
  // transformação). As únicas imagens com next/image são os logos em public/marca, já em PNG:
  // servidos como estão, pelos arquivos estáticos do Worker, sem custo.
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
