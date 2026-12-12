import Link from "next/link";
import { TituloMarca } from "@/components/marca/titulo-marca";
import { CascaSite } from "@/components/site/casca-site";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Página não encontrada" };

export default function NaoEncontrada() {
  return (
    <CascaSite>
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-5 pt-36 pb-28 sm:px-8 lg:pt-44">
        <TituloMarca nivel="h1" tamanho="lg" linha1="Esta página" linha2="não existe" />
        <p className="max-w-[52ch] text-lg text-muted">O endereço pode ter mudado ou sido digitado errado. Se você recebeu um link de votação, confira com o RH da sua empresa.</p>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/">Ir para o início</Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href="/#orcamento">Falar com a KeroSeg</Link>
          </Button>
        </div>
      </div>
    </CascaSite>
  );
}
