import type { Metadata } from "next";
import { candidatosDaEleicao } from "@/lib/dados";
import { contextoRh } from "@/lib/painel-rh";
import { iniciais } from "@/lib/utils";
import { CabecalhoPainel } from "@/components/shell/cabecalho-painel";
import { Revela } from "@/components/site/movimento";
import { EstadoErro, EstadoVazio } from "@/components/estados";

export const metadata: Metadata = { title: "Candidatos" };

/*
 * Quem está concorrendo, como aparece na cédula. Só leitura: quem cadastra é a KeroSeg.
 * Não existe contagem de votos nesta página, nem depois do fim (isso é a página Resultado).
 */
export default async function PaginaCandidatos() {
  const { sessao, empresa, eleicao, estado } = await contextoRh();
  if (!empresa || !eleicao) {
    return <EstadoErro titulo="Nenhuma eleição cadastrada." descricao="A KeroSeg ainda não configurou a eleição da sua empresa." />;
  }
  const candidatos = (await candidatosDaEleicao(eleicao.id)).sort((a, b) => a.apelido.localeCompare(b.apelido, "pt-BR"));

  return (
    <div className="grid gap-4">
      <CabecalhoPainel
        className="mb-2"
        titulo="Candidatos"
        subtitulo={`${candidatos.length} ${candidatos.length === 1 ? "pessoa concorre" : "pessoas concorrem"} a ${eleicao.titulares} ${eleicao.titulares === 1 ? "vaga de titular" : "vagas de titular"}, com o mesmo número de suplentes.`}
        pessoa={{ nome: sessao.nome, papel: "RH" }}
      />

      {candidatos.length === 0 ? (
        <EstadoVazio titulo="Nenhum candidato cadastrado." descricao="Envie a lista de inscritos para a KeroSeg cadastrar na plataforma." />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {candidatos.map((c, i) => (
            <li key={c.id}>
              <Revela atraso={i * 0.05} className="h-full">
                <article className="grid h-full justify-items-center gap-1 rounded-2xl bg-surface/90 p-6 text-center shadow-card dark:ring-1 dark:ring-border">
                  <span aria-hidden className="mb-3 grid size-16 place-items-center rounded-full bg-primary font-display text-xl font-extrabold text-primary-foreground">
                    {iniciais(c.funcionario.nome)}
                  </span>
                  <h2 className="font-display text-2xl font-extrabold">{c.apelido}</h2>
                  <p className="text-base">{c.funcionario.nome}</p>
                  <p className="text-sm text-muted">
                    {c.funcionario.setor} · {c.funcionario.funcao}
                  </p>
                </article>
              </Revela>
            </li>
          ))}
        </ul>
      )}

      <p className="max-w-[70ch] text-sm text-muted">
        É assim que cada nome aparece na cédula, em ordem alfabética do apelido.{" "}
        {estado === "agendada"
          ? "Para incluir ou corrigir um candidato, fale com a KeroSeg antes de a votação abrir."
          : "A lista ficou travada quando a votação abriu."}
      </p>
    </div>
  );
}
