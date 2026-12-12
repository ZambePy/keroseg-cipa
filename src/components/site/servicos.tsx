import Link from "next/link";
import { ArrowRight, Check, FileCheck2, GraduationCap, Scale, Smartphone, type LucideIcon } from "lucide-react";
import { TituloMarca } from "@/components/marca/titulo-marca";
import { cn } from "@/lib/utils";
import { CartaoVivo, Revela } from "./movimento";

interface Servico {
  Icone: LucideIcon;
  titulo: string;
  texto: string;
  itens: readonly string[];
  /** Cor cheia do bloco. */
  cor: "azul" | "superficie" | "verde";
}

/* As seis áreas da KeroSeg (docs/empresa.md), em três frentes. */
const SERVICOS: readonly Servico[] = [
  {
    Icone: FileCheck2,
    titulo: "Documentos em dia",
    texto: "O que a fiscalização pede, pronto e enviado ao governo no prazo.",
    itens: ["PGR, LTCAT e PPP", "Eventos de SST no eSocial", "CAT e monitoramento"],
    cor: "azul",
  },
  {
    Icone: GraduationCap,
    titulo: "Equipe preparada",
    texto: "Quem trabalha sabe o que fazer, e a saúde de cada um está acompanhada.",
    itens: ["Treinamentos das NRs", "Brigada de incêndio", "PCMSO, ASO e exames"],
    cor: "superficie",
  },
  {
    Icone: Scale,
    titulo: "Prova técnica",
    texto: "Quando há disputa ou queixa, o laudo certo responde pela empresa.",
    itens: ["Perícias e laudos", "Assistência técnica e pareceres", "AET e adequações da NR-17"],
    cor: "verde",
  },
];

const CORES = {
  azul: { bloco: "bg-kero-azul text-white", texto: "text-white/85", check: "text-brand-accent" },
  superficie: { bloco: "bg-surface text-foreground", texto: "text-muted", check: "text-success-mark" },
  verde: { bloco: "bg-kero-verde text-white", texto: "text-white/90", check: "text-white" },
} as const;

export function Servicos() {
  return (
    <section id="servicos" aria-label="Serviços" className="scroll-mt-20">
      <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <Revela aoRolar>
          <TituloMarca tamanho="lg" linha1="Tudo de SST," linha2="numa equipe só" />
        </Revela>

        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {SERVICOS.map((s, i) => {
            const c = CORES[s.cor];
            return (
              <Revela key={s.titulo} aoRolar atraso={i * 0.07} className="h-full">
                <CartaoVivo className={cn("flex h-full flex-col gap-5 rounded-3xl p-7 shadow-card sm:p-8", c.bloco)}>
                  <span aria-hidden className="grid size-12 place-items-center rounded-full bg-white shadow-card">
                    <s.Icone className="size-6 text-kero-azul" strokeWidth={1.75} />
                  </span>
                  <div className="grid gap-2">
                    <h3 className="font-display text-2xl font-extrabold">{s.titulo}</h3>
                    <p className={cn("text-base", c.texto)}>{s.texto}</p>
                  </div>
                  <ul className="mt-auto grid gap-2.5 pt-2">
                    {s.itens.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 font-semibold">
                        <Check aria-hidden className={cn("mt-0.5 size-5 shrink-0", c.check)} strokeWidth={2.5} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CartaoVivo>
              </Revela>
            );
          })}
        </div>

        <Revela aoRolar className="mt-6">
          <p className="text-base text-muted">
            Não conhece as siglas?{" "}
            <Link href="/glossario" className="font-semibold text-primary underline underline-offset-4 hover:text-primary-hover">
              Veja o glossário
            </Link>
            , com cada uma explicada em uma frase.
          </p>
        </Revela>

        {/* A plataforma da CIPA: mais um serviço, com página própria. */}
        <Revela aoRolar atraso={0.1} className="mt-8">
          <CartaoVivo>
            <Link
              href="/cipa"
              className="group flex flex-col gap-5 rounded-3xl bg-surface p-7 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-8"
            >
              <span className="flex items-center gap-5">
                <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-white shadow-card">
                  <Smartphone className="size-6 text-kero-azul" strokeWidth={1.75} />
                </span>
                <span className="grid gap-1">
                  <span className="font-display text-xl font-extrabold text-foreground sm:text-2xl">Eleição da CIPA pelo celular</span>
                  <span className="text-base text-muted">Sem urna e sem papel: voto secreto, prazo definido e resultado para todos, como pede a NR-5.</span>
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-2 font-semibold text-primary">
                Conhecer a plataforma
                <ArrowRight aria-hidden className="size-5 transition-transform duration-200 ease-out group-hover:translate-x-1" strokeWidth={2} />
              </span>
            </Link>
          </CartaoVivo>
        </Revela>
      </div>
    </section>
  );
}
