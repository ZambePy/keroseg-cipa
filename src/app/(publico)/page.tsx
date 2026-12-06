import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, Eye, EyeOff, ShieldCheck, Smartphone, Timer, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/marca/logo";
import { RodapeKeroseg } from "@/components/marca/rodape-keroseg";
import { CelularDemo } from "@/components/inicio/celular-demo";
import { IntroMarca } from "@/components/inicio/intro-marca";
import { FundoMarca } from "@/components/marca/fundo-marca";
import { ComoFunciona } from "@/components/inicio/como-funciona";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Eleição da CIPA pelo celular · KeroSeg",
  description: "A KeroSeg conduz a eleição da CIPA da sua empresa: voto secreto pelo celular, prazo definido e resultado para todos no fim.",
};

/*
 * Página inicial: apresenta a plataforma para a empresa cliente e para a KeroSeg.
 * O hero é o próprio produto funcionando dentro de um celular. Sem foto de banco,
 * sem brilho; a marca entra pela estrutura (azul-marinho) e pelo verde nos destaques.
 */
const AREAS = [
  {
    Icone: Smartphone,
    titulo: "Funcionário",
    descricao: "Recebe o link, vota pelo celular em menos de um minuto e guarda o comprovante.",
    ve: "A cédula e o resultado depois do prazo",
    naoVe: "Quem votou em quem (ninguém vê)",
    href: "/v/boa-vista-2026",
    acao: "Ver a votação de exemplo",
  },
  {
    Icone: Users,
    titulo: "RH da empresa",
    descricao: "Acompanha a participação em tempo real e cobra quem ainda não votou.",
    ve: "Quem votou, quem falta, participação por setor",
    naoVe: "A contagem de votos antes do fim",
    href: "/entrar",
    acao: "Entrar como RH",
  },
  {
    Icone: Building2,
    titulo: "KeroSeg",
    descricao: "Prepara a eleição de cada cliente, define o período e entrega o link e o QR code.",
    ve: "Todas as empresas, períodos e participação",
    naoVe: "Parcial antes do fim, nem a KeroSeg",
    href: "/entrar",
    acao: "Entrar como KeroSeg",
  },
] as const;

const GARANTIAS = [
  { Icone: ShieldCheck, titulo: "Voto secreto de verdade", texto: "Quem votou e em quem ficam em registros separados, sem nada que ligue um ao outro. Nem o RH, nem a KeroSeg conseguem cruzar." },
  { Icone: Timer, titulo: "Prazo conferido no servidor", texto: "Início e fim valem pelo relógio do sistema, não pelo do celular. Fora do período, o voto não entra." },
  { Icone: Eye, titulo: "Resultado para todos, no fim", texto: "A contagem só pode ser lida depois do prazo. Aí aparece para a KeroSeg, para o RH e para quem votou, no mesmo link." },
] as const;

export default function Inicio() {
  return (
    <div className="min-h-dvh bg-background">
      <IntroMarca />
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Logo altura={30} prioridade />
        <nav aria-label="Topo" className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link href="/v/boa-vista-2026">Votação de exemplo</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/entrar">Entrar</Link>
          </Button>
        </nav>
      </header>

      <main>
        {/* Hero: o produto funcionando */}
        <section className="relative -mt-20 overflow-hidden pt-20">
          <FundoMarca tom="claro" intensidade="forte" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pt-8 pb-16 sm:px-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:pt-16 lg:pb-24">
            <div className="grid gap-7">
              <p className="entra text-sm font-semibold text-success" style={{ "--i": 0 } as React.CSSProperties}>
                Eleição da CIPA · NR-5
              </p>
              <h1 className="entra font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.02em] sm:text-5xl lg:text-[3.6rem]" style={{ "--i": 1 } as React.CSSProperties}>
                A eleição da CIPA pelo celular, com voto secreto e resultado no prazo.
              </h1>
              <p className="entra max-w-[52ch] text-lg text-muted sm:text-xl" style={{ "--i": 2 } as React.CSSProperties}>
                A KeroSeg conduz a votação da sua empresa do começo ao fim. O funcionário vota em menos de um minuto; o RH acompanha quem falta; o resultado sai para todos quando o prazo acaba.
              </p>
              <div className="entra flex flex-wrap gap-3" style={{ "--i": 3 } as React.CSSProperties}>
                <Button asChild size="lg">
                  <Link href="/v/boa-vista-2026">
                    Ver a votação de exemplo
                    <ArrowRight aria-hidden strokeWidth={2} />
                  </Link>
                </Button>
                <Button asChild variant="secondary" size="lg">
                  <Link href="/entrar">Entrar no painel</Link>
                </Button>
              </div>
              <ul className="entra flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted" style={{ "--i": 4 } as React.CSSProperties}>
                <li className="flex items-center gap-1.5">
                  <ShieldCheck aria-hidden className="size-4 text-success-mark" strokeWidth={1.75} /> Voto secreto
                </li>
                <li className="flex items-center gap-1.5">
                  <Timer aria-hidden className="size-4 text-success-mark" strokeWidth={1.75} /> Início e fim definidos
                </li>
                <li className="flex items-center gap-1.5">
                  <EyeOff aria-hidden className="size-4 text-success-mark" strokeWidth={1.75} /> Sem parcial para ninguém
                </li>
              </ul>
            </div>
            <div className="entra" style={{ "--i": 3 } as React.CSSProperties}>
              <CelularDemo />
              <p className="mt-4 text-center text-sm text-muted">Pode tocar: é a cédula de verdade, só não grava nada.</p>
            </div>
          </div>
        </section>

        {/* Como funciona */}
        <section aria-labelledby="como" className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
          <div className="mb-12 grid gap-3">
            <h2 id="como" className="font-display text-3xl font-extrabold uppercase leading-tight sm:text-5xl">
              <span className="block">Como</span>
              <span className="block text-success">funciona</span>
            </h2>
            <span aria-hidden className="h-1 w-14 rounded-full bg-success-mark" />
          </div>
          <ComoFunciona />
        </section>

        {/* Três áreas */}
        <section aria-labelledby="areas" className="relative overflow-hidden bg-brand text-brand-foreground">
          <FundoMarca tom="escuro" intensidade="media" />
          <div className="relative mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
            <div className="mb-12 grid gap-3">
              <h2 id="areas" className="font-display text-3xl font-extrabold uppercase leading-tight sm:text-5xl">
                <span className="block">Cada um vê</span>
                <span className="block text-brand-accent">só o que precisa</span>
              </h2>
              <span aria-hidden className="h-1 w-14 rounded-full bg-brand-accent" />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {AREAS.map((a) => (
                <article key={a.titulo} className="flex flex-col gap-5 rounded-2xl bg-white/[0.06] p-6 ring-1 ring-white/10">
                  <div className="flex items-center gap-3">
                    <span aria-hidden className="grid size-11 place-items-center rounded-full bg-white/10">
                      <a.Icone className="size-5 text-brand-accent" strokeWidth={1.75} />
                    </span>
                    <h3 className="font-display text-xl font-bold">{a.titulo}</h3>
                  </div>
                  <p className="text-base text-white/80">{a.descricao}</p>
                  <dl className="grid gap-2 text-sm">
                    <div className="flex gap-2">
                      <dt className="flex items-center gap-1 text-brand-accent">
                        <Eye aria-hidden className="size-4" strokeWidth={2} />
                        <span className="sr-only">Vê</span>
                      </dt>
                      <dd className="text-white/85">{a.ve}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="flex items-center gap-1 text-white/50">
                        <EyeOff aria-hidden className="size-4" strokeWidth={2} />
                        <span className="sr-only">Não vê</span>
                      </dt>
                      <dd className="text-white/60">{a.naoVe}</dd>
                    </div>
                  </dl>
                  <Link href={a.href} className={cn("pressable mt-auto inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-brand hover:bg-white/90")}>
                    {a.acao}
                    <ArrowRight aria-hidden className="size-4" strokeWidth={2} />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Garantias */}
        <section aria-labelledby="garantias" className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
          <div className="mb-12 grid gap-3">
            <h2 id="garantias" className="font-display text-3xl font-extrabold uppercase leading-tight sm:text-5xl">
              <span className="block">Feito para</span>
              <span className="block text-success">a NR-5</span>
            </h2>
            <span aria-hidden className="h-1 w-14 rounded-full bg-success-mark" />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {GARANTIAS.map((g) => (
              <div key={g.titulo} className="grid gap-4 rounded-2xl bg-surface p-6 shadow-card dark:ring-1 dark:ring-border">
                <span aria-hidden className="grid size-11 place-items-center rounded-full bg-success-soft">
                  <g.Icone className="size-5 text-success" strokeWidth={1.75} />
                </span>
                <h3 className="font-display text-lg font-bold">{g.titulo}</h3>
                <p className="text-base text-muted">{g.texto}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-sm text-muted">Empate resolvido por tempo de serviço, como manda a NR-5. Os registros da eleição ficam guardados por pelo menos 5 anos.</p>
        </section>
      </main>

      <RodapeKeroseg completo className="border-t border-border px-5 py-10" />
    </div>
  );
}
