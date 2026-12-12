import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Revela } from "./movimento";

/* Fecho das páginas internas: leva ao pedido de orçamento da página inicial. */
export function ChamadaOrcamento({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <section aria-label="Pedir orçamento" className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8 lg:pb-28">
      <Revela aoRolar>
        <div className="flex flex-col gap-6 rounded-3xl bg-kero-azul p-7 text-white shadow-card sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid gap-2">
            <h2 className="font-display text-2xl font-extrabold sm:text-3xl">{titulo}</h2>
            <p className="max-w-[52ch] text-base text-white/85">{texto}</p>
          </div>
          <Button asChild size="lg" className="shrink-0 bg-white text-kero-azul hover:bg-white/90 focus-visible:outline-white">
            <Link href="/#orcamento">
              Pedir orçamento
              <ArrowRight aria-hidden strokeWidth={2} />
            </Link>
          </Button>
        </div>
      </Revela>
    </section>
  );
}
