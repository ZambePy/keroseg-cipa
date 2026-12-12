import Link from "next/link";
import { Logo } from "@/components/marca/logo";

const LINKS = [
  { href: "/#servicos", rotulo: "Serviços" },
  { href: "/#diagnostico", rotulo: "Diagnóstico rápido" },
  { href: "/setores", rotulo: "Setores" },
  { href: "/treinamentos", rotulo: "Treinamentos" },
  { href: "/#pacotes", rotulo: "Pacotes" },
  { href: "/#duvidas", rotulo: "Dúvidas" },
  { href: "/glossario", rotulo: "Glossário" },
  { href: "/prazos", rotulo: "Prazos de SST" },
  { href: "/conteudo", rotulo: "Conteúdo" },
  { href: "/parceiros", rotulo: "Para contabilidades" },
  { href: "/cipa", rotulo: "Eleição da CIPA" },
  { href: "/entrar", rotulo: "Área do cliente" },
  { href: "/privacidade", rotulo: "Privacidade" },
] as const;

const LINK = "inline-flex min-h-11 items-center text-base text-muted underline-offset-4 hover:text-foreground hover:underline";

export function RodapeSite() {
  return (
    <footer className="border-t border-border bg-surface-sunken">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_minmax(0,3fr)]">
        <div className="grid content-start gap-4">
          <Logo altura={40} />
          <p className="max-w-[30ch] font-display text-lg font-bold text-foreground">Mais que conformidade. Segurança para crescer.</p>
        </div>
        <nav aria-label="Rodapé">
          <ul className="grid grid-cols-2 gap-x-6">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={LINK}>
                  {l.rotulo}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="grid content-start">
          <li>
            <a href="https://wa.me/5511925029640" target="_blank" rel="noopener noreferrer" className={LINK}>
              (11) 92502-9640 · WhatsApp
            </a>
          </li>
          <li>
            <a href="mailto:comercial@keroseg.com.br" className={LINK}>
              comercial@keroseg.com.br
            </a>
          </li>
          <li>
            <a href="https://www.instagram.com/keroseg" target="_blank" rel="noopener noreferrer" className={LINK}>
              @keroseg no Instagram
            </a>
          </li>
        </ul>
      </div>
      <p className="mx-auto w-full max-w-6xl px-5 pb-8 text-sm text-muted sm:px-8">KeroSeg Segurança do Trabalho · desde 2018</p>
    </footer>
  );
}
