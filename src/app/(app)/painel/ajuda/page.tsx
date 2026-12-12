import type { Metadata } from "next";
import { ChevronDown, MessageCircle } from "lucide-react";
import { DUVIDAS_RH } from "@/lib/painel-conteudo";
import { contextoRh } from "@/lib/painel-rh";
import { linkWhatsapp } from "@/lib/site/contato";
import { CabecalhoPainel } from "@/components/shell/cabecalho-painel";
import { Revela } from "@/components/site/movimento";

export const metadata: Metadata = { title: "Ajuda" };

/** Dúvidas de quem conduz a eleição na empresa e o caminho direto para a KeroSeg. */
export default async function PaginaAjuda() {
  const { sessao, empresa } = await contextoRh();

  return (
    <div className="grid gap-4">
      <CabecalhoPainel className="mb-2" titulo="Ajuda" subtitulo="As dúvidas mais comuns de quem conduz a eleição." pessoa={{ nome: sessao.nome, papel: "RH" }} />

      <div className="grid items-start gap-4 xl:grid-cols-12">
        <Revela className="xl:col-span-8">
          <ul className="rounded-2xl bg-surface/90 px-5 shadow-card sm:px-7 dark:ring-1 dark:ring-border">
            {DUVIDAS_RH.map((d) => (
              <li key={d.p} className="border-b border-border last:border-b-0">
                <details className="group">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-semibold [&::-webkit-details-marker]:hidden">
                    {d.p}
                    <ChevronDown aria-hidden className="size-5 shrink-0 text-muted transition-transform duration-200 ease-out group-open:rotate-180" strokeWidth={1.75} />
                  </summary>
                  <p className="max-w-[68ch] pb-5 text-base text-muted">{d.r}</p>
                </details>
              </li>
            ))}
          </ul>
        </Revela>

        <Revela atraso={0.08} className="xl:col-span-4">
          <section className="grid gap-3 rounded-2xl bg-kero-azul p-5 text-white shadow-card sm:p-7">
            <h2 className="font-display text-2xl leading-tight font-extrabold">Não achou a resposta?</h2>
            <p className="text-base text-white/85">A KeroSeg conduz a eleição com você: cadastro, prazo, ata e treinamento da CIPA.</p>
            <a
              href={linkWhatsapp(`Olá, KeroSeg! Sou da ${empresa?.razaoSocial ?? "empresa"} e preciso de ajuda com a eleição da CIPA.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="pressable mt-2 inline-flex h-11 w-fit items-center gap-2 rounded-lg bg-white px-4 text-base font-semibold text-[#0b1f3f] hover:bg-white/90"
            >
              <MessageCircle aria-hidden className="size-5" strokeWidth={1.75} /> Falar no WhatsApp
            </a>
          </section>
        </Revela>
      </div>
    </div>
  );
}
