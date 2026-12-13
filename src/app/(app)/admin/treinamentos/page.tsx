import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { listarEmpresas } from "@/lib/dados";
import { lerSessaoPainel } from "@/lib/sessao";
import { buscarCurso, listarTurmas, resumoTurma } from "@/lib/treinamentos";
import { CabecalhoPainel } from "@/components/shell/cabecalho-painel";
import { Revela } from "@/components/site/movimento";
import { CartaoTurma } from "@/components/treinamento/cartao-turma";

export const metadata: Metadata = { title: "Treinamentos" };
export const dynamic = "force-dynamic";

/** KeroSeg: todas as turmas, de todas as empresas. */
export default async function PaginaTreinamentosAdmin() {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "keroseg") redirect("/entrar");

  const empresas = new Map((await listarEmpresas()).map((e) => [e.id, e.razaoSocial]));
  const todas = listarTurmas();
  const grupos = [
    { titulo: "Em andamento e agendadas", turmas: todas.filter((t) => t.fase !== "encerrada").reverse() },
    { titulo: "Concluídas", turmas: todas.filter((t) => t.fase === "encerrada") },
  ];

  return (
    <div className="grid gap-4">
      <CabecalhoPainel className="mb-2" titulo="Treinamentos" subtitulo="Turmas, presença, avaliação e certificados." pessoa={{ nome: sessao.nome, papel: "KeroSeg" }} />
      {grupos.map((g) =>
        g.turmas.length ? (
          <section key={g.titulo} className="grid gap-3">
            <h2 className="font-display text-xl font-bold">{g.titulo}</h2>
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {g.turmas.map((t, i) => (
                <li key={t.id}>
                  <Revela atraso={i * 0.05} className="h-full">
                    <CartaoTurma turma={t} curso={buscarCurso(t.cursoId)!} resumo={resumoTurma(t.id)} href={`/admin/treinamentos/${t.id}`} empresa={empresas.get(t.empresaId)} />
                  </Revela>
                </li>
              ))}
            </ul>
          </section>
        ) : null,
      )}
    </div>
  );
}
