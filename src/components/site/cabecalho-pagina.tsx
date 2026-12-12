import { TituloMarca } from "@/components/marca/titulo-marca";
import { Revela } from "./movimento";

/* Abertura das páginas internas do site: título em duas cores e uma frase de contexto. */
export function CabecalhoPagina({ linha1, linha2, texto }: { linha1: string; linha2: string; texto: string }) {
  return (
    <header className="mx-auto w-full max-w-6xl px-5 pt-32 pb-12 sm:px-8 lg:pt-40 lg:pb-16">
      <TituloMarca nivel="h1" tamanho="lg" linha1={linha1} linha2={linha2} />
      <Revela atraso={0.05}>
        <p className="mt-6 max-w-[58ch] text-lg text-muted sm:text-xl">{texto}</p>
      </Revela>
    </header>
  );
}
