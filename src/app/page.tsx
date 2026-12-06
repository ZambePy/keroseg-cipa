import Link from "next/link";
import { Logo } from "@/components/marca/logo";
import { TituloMarca } from "@/components/marca/titulo-marca";

/*
 * Página inicial provisória (Fase 0). O plano não define uma tela aqui:
 * quem vota entra pelo link da eleição (/v/[token]); RH e KeroSeg vão entrar por /entrar (Fase 3).
 */
export default function Inicio() {
  const dev = process.env.NODE_ENV !== "production";

  return (
    <main className="mx-auto grid min-h-dvh max-w-xl content-center gap-8 px-6 py-16">
      <Logo versao="vertical" altura={112} prioridade />
      <TituloMarca linha1="Eleição" linha2="da CIPA" nivel="h1" tamanho="lg" />
      <p className="text-lg text-muted">
        Votação pelo celular, com voto secreto. Para votar, use o link que a sua empresa enviou.
      </p>
      {dev ? (
        <p className="text-sm text-muted">
          Desenvolvimento:{" "}
          <Link href="/design" className="font-semibold text-primary underline underline-offset-4">
            ver o sistema de design
          </Link>
        </p>
      ) : null}
    </main>
  );
}
