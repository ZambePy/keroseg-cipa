import localFont from "next/font/local";

/*
 * Fontes servidas pelo próprio app (sem chamada ao Google Fonts):
 * mais rápido, funciona offline no build e não envia o IP do eleitor a terceiros.
 * Arquivos variáveis do @fontsource-variable, licença OFL (ver ./fonts/LICENSE-*.txt).
 */

export const inter = localFont({
  src: [
    { path: "./fonts/inter-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
    { path: "./fonts/inter-latin-ext-wght-normal.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});

export const montserrat = localFont({
  src: [
    { path: "./fonts/montserrat-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
    { path: "./fonts/montserrat-latin-ext-wght-normal.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-montserrat",
  display: "swap",
});
