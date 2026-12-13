import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { contextoRh } from "@/lib/painel-rh";
import { linkWhatsapp } from "@/lib/site/contato";
import { buscarCurso, JANELA_AVISO_DIAS, resumoTurma, turmasDaEmpresa, vencimentos } from "@/lib/treinamentos";
import { CabecalhoPainel } from "@/components/shell/cabecalho-painel";
import { Revela } from "@/components/site/movimento";
import { CartaoTurma } from "@/components/treinamento/cartao-turma";
import { Vencimentos } from "@/components/treinamento/vencimentos";
import { EstadoErro } from "@/components/estados";

export const metadata: Metadata = { title: "Treinamentos" };
export const dynamic = "force-dynamic";

/** Painel de treinamentos do RH: o que vence, o que venceu e as turmas da empresa. */
export default async function PaginaTreinamentosRh() {
  const { sessao, empresa } = await contextoRh();
  if (!empresa) return <EstadoErro titulo="Empresa não encontrada." descricao="Fale com a KeroSeg." />;

  const linhas = vencimentos(empresa.id);
  const vencidos = linhas.filter((l) => l.situacao === "vencido");
  const vencem = linhas.filter((l) => l.situacao === "vence");
  const emDia = linhas.filter((l) => l.situacao === "em_dia");
  const turmas = turmasDaEmpresa(empresa.id).filter((t) => t.fase !== "encerrada");
  const antigas = turmasDaEmpresa(empresa.id).filter((t) => t.fase === "encerrada");

  const precisam = [...vencidos, ...vencem];
  const porCurso = new Map<string, number>();
  for (const l of precisam) porCurso.set(`${l.norma} ${l.curso}`, (porCurso.get(`${l.norma} ${l.curso}`) ?? 0) + 1);
  const pedido = `Olá, KeroSeg! Sou da ${empresa.razaoSocial} e preciso de reciclagem:\n${[...porCurso].map(([c, n]) => `- ${c}: ${n} ${n === 1 ? "pessoa" : "pessoas"}`).join("\n")}`;

  return (
    <div className="grid grid-cols-1 gap-4">
      <CabecalhoPainel className="mb-2" titulo="Treinamentos" subtitulo="Quem está em dia, quem está vencendo e as turmas da sua empresa." pessoa={{ nome: sessao.nome, papel: "RH" }} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Revela className="min-w-0 xl:col-span-7">
          <section className="flex h-full flex-col gap-5 rounded-2xl border-l-4 border-success-mark bg-brand p-6 text-brand-foreground shadow-card sm:p-7">
            <p className="text-sm font-semibold text-brand-foreground/75">Próximos {JANELA_AVISO_DIAS} dias</p>
            <p className="font-display text-4xl leading-[1.05] font-extrabold sm:text-5xl">
              {precisam.length === 0 ? (
                "Tudo em dia."
              ) : (
                <>
                  <span className="tabular">{precisam.length}</span> {precisam.length === 1 ? "treinamento precisa" : "treinamentos precisam"} de reciclagem.
                </>
              )}
            </p>
            <dl className="mt-auto grid grid-cols-3 gap-2 text-sm sm:gap-3">
              {[
                { r: "Vencidos", v: vencidos.length, c: "text-[#ff9d93]" },
                { r: `Vencem em ${JANELA_AVISO_DIAS} dias`, v: vencem.length, c: "text-[#fcc14d]" },
                { r: "Em dia", v: emDia.length, c: "text-brand-accent" },
              ].map((n) => (
                <div key={n.r} className="min-w-0 rounded-xl bg-white/8 p-3">
                  <dd className={`font-display text-3xl font-extrabold tabular ${n.c}`}>{n.v}</dd>
                  <dt className="text-brand-foreground/80">{n.r}</dt>
                </div>
              ))}
            </dl>
          </section>
        </Revela>

        <Revela atraso={0.06} className="min-w-0 xl:col-span-5">
          <section className="flex h-full flex-col gap-3 rounded-2xl bg-kero-azul p-6 text-white shadow-card sm:p-7">
            <p className="text-sm font-semibold text-white/75">O que fazer agora</p>
            {precisam.length ? (
              <>
                <h2 className="font-display text-2xl leading-tight font-extrabold">Peça a reciclagem antes de vencer.</h2>
                <ul className="grid gap-1 text-base text-white/90">
                  {[...porCurso].map(([c, n]) => (
                    <li key={c} className="flex justify-between gap-3">
                      <span>{c}</span>
                      <span className="shrink-0 font-semibold tabular">
                        {n} {n === 1 ? "pessoa" : "pessoas"}
                      </span>
                    </li>
                  ))}
                </ul>
                <a href={linkWhatsapp(pedido)} target="_blank" rel="noopener noreferrer" className="pressable mt-auto inline-flex h-12 w-fit items-center gap-2 rounded-lg bg-white px-5 text-base font-semibold text-[#0b1f3f] hover:bg-white/90">
                  <MessageCircle aria-hidden className="size-5" strokeWidth={1.75} /> Pedir turma de reciclagem
                </a>
              </>
            ) : (
              <>
                <h2 className="font-display text-2xl leading-tight font-extrabold">Nada vencendo.</h2>
                <p className="text-base text-white/85">Quando um treinamento chegar a {JANELA_AVISO_DIAS} dias do vencimento, ele aparece aqui.</p>
              </>
            )}
          </section>
        </Revela>
      </div>

      {turmas.length ? (
        <section className="grid gap-3">
          <h2 className="mt-2 font-display text-xl font-bold">Turmas em andamento</h2>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {turmas.map((t, i) => (
              <li key={t.id}>
                <Revela atraso={0.1 + i * 0.05} className="h-full">
                  <CartaoTurma turma={t} curso={buscarCurso(t.cursoId)!} resumo={resumoTurma(t.id)} href={`/painel/treinamentos/${t.id}`} />
                </Revela>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <Revela atraso={0.15}>
        <Vencimentos linhas={linhas} janela={JANELA_AVISO_DIAS} />
      </Revela>

      {antigas.length ? (
        <section className="grid gap-3">
          <h2 className="mt-2 font-display text-xl font-bold">Turmas concluídas</h2>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {antigas.map((t) => (
              <li key={t.id}>
                <CartaoTurma turma={t} curso={buscarCurso(t.cursoId)!} resumo={resumoTurma(t.id)} href={`/painel/treinamentos/${t.id}`} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
