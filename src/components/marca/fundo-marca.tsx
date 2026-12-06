import { cn } from "@/lib/utils";

/*
 * Efeitos de fundo nas cores da KeroSeg:
 *   - aurora: três manchas grandes e desfocadas (azul KeroSeg, verde do logo,
 *     verde-limão) que derivam devagar, como no Stripe e no Linear;
 *   - pontos: a malha de pontos dos cantos da apresentação institucional;
 *   - grao: granulado leve que tira o aspecto "plástico" do desfoque.
 * Tudo em transform/opacity, por trás do conteúdo (pointer-events: none),
 * e parado quando a pessoa prefere menos movimento.
 *
 * Usos:
 *   - atrás de uma seção: o pai precisa de `relative overflow-hidden`;
 *   - atrás da plataforma inteira: `tom="auto" className="fixed -z-10"`
 *     no <body> (layout.tsx) — segue o tema e fica parado enquanto a tela rola.
 */
export interface FundoMarcaProps {
  /** claro: sobre --background claro; escuro: sobre azul-marinho; auto: segue o tema. */
  tom?: "claro" | "escuro" | "auto";
  intensidade?: "leve" | "media" | "forte";
  pontos?: boolean;
  grao?: boolean;
  className?: string;
}

const OPACIDADE = { leve: "opacity-50", media: "opacity-80", forte: "opacity-100" } as const;

/* Cor de cada mancha por tom. No claro a aurora é mais forte que num fundo branco
   comum: é ela que dá cor à tela, não um branco liso. */
const MANCHA = {
  claro: ["bg-primary/[0.22]", "bg-success-mark/[0.2]", "bg-brand-accent/[0.14]"],
  escuro: ["bg-primary/40", "bg-success-mark/30", "bg-brand-accent/15"],
  auto: [
    "bg-primary/[0.22] dark:bg-primary/40",
    "bg-success-mark/[0.2] dark:bg-success-mark/30",
    "bg-brand-accent/[0.14] dark:bg-brand-accent/15",
  ],
} as const;

const PONTOS = {
  claro: "text-brand/20",
  escuro: "text-white/25",
  auto: "text-brand/20 dark:text-white/25",
} as const;

const GRAO = {
  claro: "opacity-[0.35]",
  escuro: "opacity-[0.18]",
  auto: "opacity-[0.35] dark:opacity-[0.18]",
} as const;

export function FundoMarca({ tom = "claro", intensidade = "media", pontos = true, grao = true, className }: FundoMarcaProps) {
  const [m1, m2, m3] = MANCHA[tom];
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", OPACIDADE[intensidade], className)}>
      {/* Aurora */}
      <div className={cn("absolute -top-[20%] -left-[10%] h-[70vmax] w-[70vmax] rounded-full blur-3xl motion-safe:animate-[aurora-1_26s_ease-in-out_infinite]", m1)} />
      <div className={cn("absolute -right-[15%] -bottom-[25%] h-[65vmax] w-[65vmax] rounded-full blur-3xl motion-safe:animate-[aurora-2_32s_ease-in-out_infinite]", m2)} />
      <div className={cn("absolute top-[30%] left-[35%] h-[45vmax] w-[45vmax] rounded-full blur-3xl motion-safe:animate-[aurora-3_38s_ease-in-out_infinite]", m3)} />

      {/* Malha de pontos nos cantos, como na apresentação */}
      {pontos ? (
        <>
          <div className={cn("malha-pontos absolute top-6 left-6 h-28 w-40", PONTOS[tom])} style={{ maskImage: "linear-gradient(135deg, black, transparent 80%)" }} />
          <div className={cn("malha-pontos absolute right-6 bottom-6 h-28 w-40", PONTOS[tom])} style={{ maskImage: "linear-gradient(-45deg, black, transparent 80%)" }} />
        </>
      ) : null}

      {/* Granulado */}
      {grao ? <div className={cn("granulado absolute inset-0 mix-blend-overlay", GRAO[tom])} /> : null}
    </div>
  );
}
