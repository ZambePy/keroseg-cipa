import { Link2Off } from "lucide-react";
import { IconeCirculo } from "@/components/icone-estado";
import { Logo } from "@/components/marca/logo";

export function LinkInvalido() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-md content-center justify-items-center gap-4 px-6 text-center">
      <Logo versao="vertical" altura={96} />
      <IconeCirculo Icone={Link2Off} tamanho="lg" className="text-muted" />
      <h1 className="text-2xl font-bold">Este link não existe.</h1>
      <p className="text-base text-muted">Confira o link que a sua empresa enviou. Se continuar dando errado, fale com o RH.</p>
    </main>
  );
}
