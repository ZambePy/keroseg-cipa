import type { Metadata, Viewport } from "next";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import { SCRIPT_TEMA } from "@/components/tema/script-tema";
import { inter, montserrat } from "./fontes";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: {
    default: "Eleição da CIPA · KeroSeg",
    template: "%s · KeroSeg",
  },
  description: "Votação da CIPA pelo celular, com voto secreto. Um serviço da KeroSeg Segurança do Trabalho.",
  applicationName: "KeroSeg CIPA",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#061430",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      data-theme="dark"
      className={cn(inter.variable, montserrat.variable)}
      suppressHydrationWarning
    >
      <head>
        {/* Aplica o tema antes da primeira pintura, sem piscar. */}
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body className="min-h-dvh">
        {/* Fundo liso (azul-marinho da marca). A aurora ficou só nos painéis e no login:
            (app)/layout.tsx e (auth)/layout.tsx. O site tem o FundoVivo (motion). */}
        {children}
        <Toaster />
      </body>
    </html>
  );
}
