import { cn } from "@/lib/utils";

/*
 * Efeitos de fundo nas cores da KeroSeg, para colocar atrás de uma seção
 * (o pai precisa de `relative overflow-hidden`):
 *   - aurora: três manchas grandes e desfocadas (azul-marinho, azul KeroSeg, verde)
 *     que derivam devagar, como no Stripe e no Linear;
 *   - pontos: a malha de pontos dos cantos da apresentação institucional;
 *   - grao: granulado leve que tira o aspecto "plástico" do desfoque.
 * Tudo em transform/opacity, por trás do conteúdo (pointer-events: none),
 * e parado quando a pessoa prefere menos movimento.
 */
export interface FundoMarcaProps {
  /** claro: sobre --background; escuro: sobre azul-marinho. */
  tom?: "claro" | "escuro";
  intensidade?: "leve" | "media" | "forte";
  pontos?: boolean;
  grao?: boolean;
  className?: string;
}

const OPACIDADE = { leve: "opacity-50", media: "opacity-80", forte: "opacity-100" } as const;

export function FundoMarca({ tom = "claro", intensidade = "media", pontos = true, grao = true, className }: FundoMarcaProps) {
  const escuro = tom === "escuro";
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", OPACIDADE[intensidade], className)}>
      {/* Aurora */}
      <div
        className={cn(
          "absolute -top-[20%] -left-[10%] h-[70vmax] w-[70vmax] rounded-full blur-3xl motion-safe:animate-[aurora-1_26s_ease-in-out_infinite]",
          escuro ? "bg-primary/40" : "bg-primary/[0.14]",
        )}
      />
      <div
        className={cn(
          "absolute -right-[15%] -bottom-[25%] h-[65vmax] w-[65vmax] rounded-full blur-3xl motion-safe:animate-[aurora-2_32s_ease-in-out_infinite]",
          escuro ? "bg-success-mark/30" : "bg-success-mark/[0.14]",
        )}
      />
      <div
        className={cn(
          "absolute top-[30%] left-[35%] h-[45vmax] w-[45vmax] rounded-full blur-3xl motion-safe:animate-[aurora-3_38s_ease-in-out_infinite]",
          escuro ? "bg-brand-accent/15" : "bg-brand/[0.08]",
        )}
      />

      {/* Malha de pontos nos cantos, como na apresentação */}
      {pontos ? (
        <>
          <div className={cn("malha-pontos absolute top-6 left-6 h-28 w-40", escuro ? "text-white/25" : "text-brand/20")} style={{ maskImage: "linear-gradient(135deg, black, transparent 80%)" }} />
          <div className={cn("malha-pontos absolute right-6 bottom-6 h-28 w-40", escuro ? "text-white/25" : "text-brand/20")} style={{ maskImage: "linear-gradient(-45deg, black, transparent 80%)" }} />
        </>
      ) : null}

      {/* Granulado */}
      {grao ? <div className={cn("granulado absolute inset-0 mix-blend-overlay", escuro ? "opacity-[0.18]" : "opacity-[0.35]")} /> : null}
    </div>
  );
}
