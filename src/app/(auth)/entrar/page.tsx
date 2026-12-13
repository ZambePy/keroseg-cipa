import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { MODO_DEMO } from "@/lib/demo";
import { lerSessaoPainel } from "@/lib/sessao";
import { Logo } from "@/components/marca/logo";
import { Alert } from "@/components/ui/alert";
import { FaixaDiagonal } from "@/components/marca/faixa-diagonal";
import { FormularioLogin } from "@/components/auth/formulario-login";
import { entrarComoDemo, pedirLinkMagico } from "./actions";

export const metadata: Metadata = { title: "Entrar" };
export const dynamic = "force-dynamic";

/*
 * Login da KeroSeg e do RH. Metade esquerda: painel azul-marinho com a
 * proposta da plataforma. Metade direita: o formulário. No celular, só o formulário.
 */
/*
 * Duas portas levam aqui: o botão "acessar a plataforma" no site da KeroSeg
 * (que pode mandar ?voltar=/painel) e o link direto. Quem já está logado passa direto.
 */
export default async function PaginaEntrar({ searchParams }: PageProps<"/entrar">) {
  const { voltar, erro } = await searchParams;
  const destino = typeof voltar === "string" ? voltar : null;
  const sessao = await lerSessaoPainel();
  if (sessao) redirect(sessao.papel === "keroseg" ? "/admin" : "/painel");

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden overflow-hidden bg-brand p-10 text-brand-foreground lg:flex lg:flex-col lg:justify-between">
        <FaixaDiagonal lado="direita" className="absolute top-0 right-0 h-40 w-56 opacity-90" />
        <Logo altura={44} fundo="escuro" prioridade className="relative" />

        <div className="relative grid max-w-md gap-6">
          <h2 className="font-display text-4xl font-extrabold leading-[1.1]">
            A eleição da CIPA, <span className="text-brand-accent">sem urna, sem papel</span> e sem dúvida.
          </h2>
          <ul className="grid gap-3 text-lg text-white/85">
            <li className="flex gap-3">
              <Marca /> O funcionário vota pelo celular, com voto secreto.
            </li>
            <li className="flex gap-3">
              <Marca /> O RH acompanha quem falta, nunca a contagem.
            </li>
            <li className="flex gap-3">
              <Marca /> O resultado sai para todos quando o prazo acaba.
            </li>
          </ul>
        </div>

        <p className="relative text-sm text-white/60">KeroSeg Segurança do Trabalho · Mais que conformidade. Segurança para crescer.</p>
      </aside>

      <main className="relative flex flex-col bg-background/80 px-5 py-6 sm:px-10 sm:py-10">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-muted hover:text-foreground">
            <ArrowLeft aria-hidden className="size-4" strokeWidth={2} />
            Início
          </Link>
          <span className="lg:hidden">
            <Logo altura={26} prioridade />
          </span>
        </div>

        <div className="mx-auto grid w-full max-w-md flex-1 content-center gap-8 py-10">
          <div className="grid gap-2">
            <h1 className="font-display text-3xl font-bold">Entrar</h1>
            <p className="text-base text-muted">Acesso da KeroSeg e do RH das empresas clientes. Quem vai votar usa o link enviado pela empresa.</p>
          </div>

          {erro === "link" ? (
            <Alert variant="warning" title="Esse link não vale mais.">
              Ele já foi usado ou venceu. Peça um novo abaixo e abra neste mesmo aparelho.
            </Alert>
          ) : erro === "sem-acesso" ? (
            <Alert variant="danger" title="Este e-mail não tem acesso.">
              Fale com a KeroSeg para liberar a sua conta.
            </Alert>
          ) : null}

          <FormularioLogin acao={pedirLinkMagico.bind(null, destino)} />

          {MODO_DEMO ? (
            <div className="grid gap-3 rounded-2xl border border-dashed border-input p-4">
              <p className="text-sm font-semibold text-muted">Demonstração: entrar sem e-mail</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <form action={entrarComoDemo.bind(null, "rh", destino)}>
                  <button type="submit" className="pressable grid w-full gap-0.5 rounded-xl bg-surface p-3 text-left shadow-card hover:shadow-lift">
                    <span className="font-semibold">RH da empresa</span>
                    <span className="text-sm text-muted">Metalúrgica Boa Vista</span>
                  </button>
                </form>
                <form action={entrarComoDemo.bind(null, "keroseg", destino)}>
                  <button type="submit" className="pressable grid w-full gap-0.5 rounded-xl bg-surface p-3 text-left shadow-card hover:shadow-lift">
                    <span className="font-semibold">KeroSeg</span>
                    <span className="text-sm text-muted">Painel de todas as empresas</span>
                  </button>
                </form>
              </div>
            </div>
          ) : null}
        </div>
      </main>
    </div>
  );
}

function Marca() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="mt-1 size-5 shrink-0 text-brand-accent" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7" />
    </svg>
  );
}
