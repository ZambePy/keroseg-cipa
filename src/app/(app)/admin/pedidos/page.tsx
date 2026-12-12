import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import { Bloco } from "@/components/shell/bloco";
import { CabecalhoPainel } from "@/components/shell/cabecalho-painel";
import { dataHoraLonga } from "@/lib/formatar";
import { lerSessaoPainel } from "@/lib/sessao";
import { ORIGENS } from "@/lib/site/pedido-formato";
import { listarPedidos } from "@/lib/site/pedidos";

export const metadata: Metadata = { title: "Pedidos do site" };
export const dynamic = "force-dynamic";

const so = (telefone: string) => telefone.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
const ATALHO = "pressable inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-primary hover:bg-primary-soft";

/** Pedidos que chegaram pelos formulários do site: orçamento, turma de treinamento e parceria. */
export default async function PaginaPedidos() {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "keroseg") redirect("/entrar");

  const pedidos = await listarPedidos();

  return (
    <div className="grid gap-6">
      <CabecalhoPainel
        titulo="Pedidos do site"
        subtitulo={pedidos.length === 0 ? "Orçamentos, turmas e parcerias pedidos pelo site." : `${pedidos.length} ${pedidos.length === 1 ? "pedido" : "pedidos"}, do mais novo para o mais antigo.`}
        pessoa={{ nome: sessao.nome, papel: "KeroSeg" }}
      />
      <Bloco className="entra p-0 sm:p-0">
        {pedidos.length === 0 ? (
          <div className="grid gap-1 p-6">
            <p className="font-semibold">Nenhum pedido ainda.</p>
            <p className="text-sm text-muted">Quando alguém preencher um formulário do site, o pedido aparece aqui, mesmo que a pessoa não envie a mensagem no WhatsApp.</p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {pedidos.map((p) => (
              <li key={p.id} className="grid gap-4 p-5 sm:px-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)_auto] lg:items-start lg:gap-8">
                <div className="grid gap-1">
                  <p className="font-semibold">{p.nome}</p>
                  <p className="text-sm text-muted">{ORIGENS[p.origem]}</p>
                  <p className="text-sm text-muted tabular">{dataHoraLonga(p.recebidoEm)}</p>
                </div>
                <dl className="grid gap-2 text-sm">
                  {p.campos
                    .filter((c) => c.valor)
                    .map((c) => (
                      <div key={c.rotulo} className="grid gap-0.5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-3">
                        <dt className="text-muted">{c.rotulo}</dt>
                        <dd className="whitespace-pre-line break-words">{c.valor}</dd>
                      </div>
                    ))}
                </dl>
                <div className="flex flex-wrap gap-1 lg:flex-col lg:items-end">
                  <a href={`tel:+55${so(p.telefone)}`} className={ATALHO}>
                    <Phone aria-hidden className="size-4" strokeWidth={2} />
                    <span className="tabular">{p.telefone}</span>
                  </a>
                  <a href={`https://wa.me/55${so(p.telefone)}`} target="_blank" rel="noopener noreferrer" className={ATALHO}>
                    <MessageCircle aria-hidden className="size-4" strokeWidth={2} />
                    Responder no WhatsApp
                  </a>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Bloco>
    </div>
  );
}
