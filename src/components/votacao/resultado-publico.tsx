import { Trophy } from "lucide-react";
import type { Resultado } from "@/lib/dados/tipos";
import { dataHoraCurta } from "@/lib/formatar";
import { IconeCirculo } from "@/components/icone-estado";
import { TabelaResultado } from "@/components/resultado/tabela-resultado";

/** Depois do fim: resultado para todos, sem login. */
export function ResultadoPublico({ fim, resultado }: { fim: string; resultado: Resultado | undefined }) {
  return (
    <section className="entra grid gap-5">
      <div className="flex items-start gap-4">
        <IconeCirculo Icone={Trophy} className="text-success" />
        <div className="grid gap-1">
          <h1 className="font-display text-2xl font-bold">O período de votação acabou.</h1>
          <p className="text-base text-muted">A votação terminou em {dataHoraCurta(fim)} e não aceita mais votos. Este é o resultado:</p>
        </div>
      </div>
      {resultado ? <TabelaResultado resultado={resultado} /> : <p className="text-base text-muted">O resultado ainda está sendo apurado.</p>}
    </section>
  );
}
