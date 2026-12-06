import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, Eye, EyeOff, Mail, Phone, ShieldCheck, Smartphone, Timer, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/marca/logo";
import { FundoMarca } from "@/components/marca/fundo-marca";
import { CelularDemo } from "@/components/inicio/celular-demo";
import { ComoFunciona } from "@/components/inicio/como-funciona";
import { IntroMarca } from "@/components/inicio/intro-marca";
import { DiagramaVotoSecreto } from "@/components/inicio/mini-ui";
import { cn } from "@/lib/utils";

const TITULO = "Eleição da CIPA pelo celular · KeroSeg";
const DESCRICAO = "A KeroSeg conduz a eleição da CIPA da sua empresa: voto secreto pelo celular, prazo definido e resultado para todos no fim.";

export const metadata: Metadata = {
  title: TITULO,
  description: DESCRICAO,
  openGraph: { title: TITULO, description: DESCRICAO, type: "website", locale: "pt_BR", siteName: "KeroSeg CIPA" },
  twitter: { card: "summary", title: TITULO, description: DESCRICAO },
};

/*
 * Página inicial. Duas portas levam até aqui: o site da KeroSeg (o cliente clica
 * "acessar a plataforma") e o link direto. Cada seção ocupa uma tela; o hero é
 * o produto funcionando num celular. Um par de botões na página inteira:
 * azul para a ação principal, branco para a secundária.
 */
const AREAS = [
  {
    Icone: Smartphone,
    titulo: "Funcionário",
    descricao: "Recebe o link, vota pelo celular em menos de um minuto e guarda o comprovante.",
    ve: "A cédula e o resultado depois do prazo",
    naoVe: "Quem votou em quem (ninguém vê)",
    href: "/v/boa-vista-2026",
    acao: "Abrir a votação de exemplo",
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

const SECAO = "relative mx-auto flex w-full max-w-6xl flex-col justify-center px-5 py-16 sm:px-8 lg:min-h-[100svh] lg:py-24";

function TituloSecao({ id, linha1, linha2, escuro = false }: { id: string; linha1: string; linha2: string; escuro?: boolean }) {
  return (
    <div className="mb-10 grid gap-3 lg:mb-14">
      <h2 id={id} className="font-display text-3xl font-extrabold uppercase leading-tight sm:text-5xl">
        <span className="block">{linha1}</span>
        <span className={cn("block", escuro ? "text-brand-accent" : "text-success")}>{linha2}</span>
      </h2>
      <span aria-hidden className={cn("h-1 w-14 rounded-full", escuro ? "bg-brand-accent" : "bg-success-mark")} />
    </div>
  );
}

export default function Inicio() {
  return (
    <div className="min-h-dvh bg-background">
      <a href="#conteudo" className="sr-only z-[60] rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Pular para o conteúdo
      </a>
      <IntroMarca />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <Link href="/" aria-label="KeroSeg, página inicial" className="inline-flex min-h-11 items-center">
          <Logo altura={30} prioridade />
        </Link>
        <nav aria-label="Topo" className="flex items-center gap-2">
          <Link href="/v/boa-vista-2026" className="hidden min-h-11 items-center px-3 text-sm font-semibold text-foreground underline-offset-4 hover:underline sm:inline-flex">
            Votação de exemplo
          </Link>
          <Button asChild>
            <Link href="/entrar">Entrar no painel</Link>
          </Button>
        </nav>
      </header>

      <main id="conteudo">
        {/* 1. Hero: o produto funcionando */}
        <section aria-labelledby="hero" className="relative -mt-[76px] overflow-hidden pt-[76px]">
          <FundoMarca tom="claro" intensidade="media" />
          <div className={cn(SECAO, "grid items-center gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]")}>
            <div className="grid gap-7">
              <p className="entra text-sm font-bold text-success" style={{ "--i": 0 } as React.CSSProperties}>
                Eleição da CIPA conforme a NR-5
              </p>
              <h1 id="hero" className="entra font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.02em] sm:text-5xl lg:text-[3.6rem]" style={{ "--i": 1 } as React.CSSProperties}>
                A eleição da CIPA pelo celular, com voto secreto e resultado no prazo.
              </h1>
              <p className="entra max-w-[52ch] text-lg text-muted sm:text-xl" style={{ "--i": 2 } as React.CSSProperties}>
                A KeroSeg conduz a votação da sua empresa do começo ao fim. O funcionário vota em menos de um minuto; o RH acompanha quem falta; o resultado sai para todos quando o prazo acaba.
              </p>
              <div className="entra flex flex-wrap gap-3" style={{ "--i": 3 } as React.CSSProperties}>
                <Button asChild size="lg">
                  <Link href="/v/boa-vista-2026">
                    Abrir a votação de exemplo
                    <ArrowRight aria-hidden strokeWidth={2} />
                  </Link>
                </Button>
                <Button asChild variant="secondary" size="lg">
                  <Link href="/entrar">Entrar no painel</Link>
                </Button>
              </div>
              <ul className="entra flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-foreground" style={{ "--i": 4 } as React.CSSProperties}>
                <li className="flex items-center gap-1.5">
                  <ShieldCheck aria-hidden className="size-4 text-success" strokeWidth={2} /> Voto secreto
                </li>
                <li className="flex items-center gap-1.5">
                  <Timer aria-hidden className="size-4 text-success" strokeWidth={2} /> Início e fim definidos
                </li>
                <li className="flex items-center gap-1.5">
                  <EyeOff aria-hidden className="size-4 text-success" strokeWidth={2} /> Sem parcial para ninguém
                </li>
              </ul>
            </div>
            <div className="entra grid justify-items-center gap-4" style={{ "--i": 3 } as React.CSSProperties}>
              <CelularDemo />
              <p className="text-sm font-medium text-muted">Pode tocar: é a cédula de verdade, só não grava nada.</p>
            </div>
          </div>
        </section>

        {/* 2. Como funciona a eleição */}
        <section aria-labelledby="como" className={SECAO}>
          <TituloSecao id="como" linha1="Como funciona" linha2="a eleição" />
          <ComoFunciona />
        </section>

        {/* 3. Três áreas */}
        <section aria-labelledby="areas" className="relative overflow-hidden bg-brand text-brand-foreground">
          <FundoMarca tom="escuro" intensidade="media" />
          <div className={SECAO}>
            <TituloSecao id="areas" linha1="Três áreas," linha2="cada uma vê só o que precisa" escuro />
            <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-3">
              {AREAS.map((a) => (
                <article key={a.titulo} className="flex min-w-0 flex-col gap-5 rounded-2xl bg-white/[0.06] p-6 ring-1 ring-white/10">
                  <div className="flex items-center gap-3">
                    <span aria-hidden className="grid size-11 place-items-center rounded-full bg-white/10">
                      <a.Icone className="size-5 text-brand-accent" strokeWidth={1.75} />
                    </span>
                    <h3 className="font-display text-xl font-bold">{a.titulo}</h3>
                  </div>
                  <p className="text-base text-white/85">{a.descricao}</p>
                  <dl className="grid min-w-0 gap-2 text-sm">
                    <div className="flex gap-2">
                      <dt className="flex items-center text-brand-accent">
                        <Eye aria-hidden className="size-4" strokeWidth={2} />
                        <span className="sr-only">Vê</span>
                      </dt>
                      <dd className="min-w-0 text-white/90">{a.ve}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="flex items-center text-white/70">
                        <EyeOff aria-hidden className="size-4" strokeWidth={2} />
                        <span className="sr-only">Não vê</span>
                      </dt>
                      <dd className="min-w-0 text-white/75">{a.naoVe}</dd>
                    </div>
                  </dl>
                  <Button asChild variant="secondary" className="mt-auto whitespace-normal focus-visible:outline-white">
                    <Link href={a.href}>
                      {a.acao}
                      <ArrowRight aria-hidden strokeWidth={2} />
                    </Link>
                  </Button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Garantias da NR-5, com o diagrama do voto secreto */}
        <section aria-labelledby="garantias" className={SECAO}>
          <TituloSecao id="garantias" linha1="Feito para" linha2="a NR-5" />
          <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center">
            <div className="grid gap-6">
              {GARANTIAS.map((g) => (
                <div key={g.titulo} className="flex gap-4">
                  <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-success-soft">
                    <g.Icone className="size-5 text-success" strokeWidth={1.75} />
                  </span>
                  <div className="grid gap-1">
                    <h3 className="font-display text-lg font-bold">{g.titulo}</h3>
                    <p className="text-base text-muted">{g.texto}</p>
                  </div>
                </div>
              ))}
              <p className="text-sm text-muted">Empate resolvido por tempo de serviço, como manda a NR-5. Os registros da eleição ficam guardados por pelo menos 5 anos.</p>
            </div>
            <DiagramaVotoSecreto />
          </div>
        </section>

        {/* 5. Fechamento: a eleição da sua empresa */}
        <section aria-labelledby="contato" className="relative overflow-hidden bg-brand text-brand-foreground">
          <FundoMarca tom="escuro" intensidade="forte" pontos={false} />
          <div className={cn(SECAO, "lg:min-h-[70svh]")}>
            <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
              <div className="grid gap-5">
                <h2 id="contato" className="font-display text-3xl font-extrabold leading-tight sm:text-5xl">
                  A eleição da CIPA da sua empresa, <span className="text-brand-accent">sem urna e sem papel.</span>
                </h2>
                <p className="max-w-[50ch] text-lg text-white/85">A KeroSeg cuida de tudo: cadastro, período, link para os funcionários e resultado. Você só acompanha.</p>
                <div className="flex flex-wrap gap-3">
                  <Button asChild size="lg" className="bg-white text-brand hover:bg-white/90 focus-visible:outline-white">
                    <a href="mailto:comercial@keroseg.com.br?subject=Eleição da CIPA">
                      <Mail aria-hidden strokeWidth={2} />
                      Falar com a KeroSeg
                    </a>
                  </Button>
                  <Button asChild variant="ghost" size="lg" className="text-white hover:bg-white/10 focus-visible:outline-white">
                    <Link href="/entrar">Já sou cliente: entrar</Link>
                  </Button>
                </div>
              </div>
              <dl className="grid gap-3 text-base text-white/85 lg:justify-items-end lg:text-right">
                <div className="flex items-center gap-2 lg:flex-row-reverse">
                  <Phone aria-hidden className="size-4 text-brand-accent" strokeWidth={2} />
                  <dd>(11) 92502-9640 · WhatsApp</dd>
                </div>
                <div className="flex items-center gap-2 lg:flex-row-reverse">
                  <Mail aria-hidden className="size-4 text-brand-accent" strokeWidth={2} />
                  <dd>comercial@keroseg.com.br</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-muted sm:px-8">
        <Logo altura={24} />
        <p>KeroSeg Segurança do Trabalho · Mais que conformidade. Segurança para crescer.</p>
      </footer>
    </div>
  );
}
