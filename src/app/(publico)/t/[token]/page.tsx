import type { Metadata } from "next";
import { buscarEmpresa } from "@/lib/dados";
import { MODO_DEMO } from "@/lib/demo";
import { dataHoraCurta } from "@/lib/formatar";
import { buscarCurso, participante, participantesDeTeste, turmaPorToken } from "@/lib/treinamentos";
import { lerSessaoTreino } from "@/lib/treinamentos/sessao";
import { FASE } from "@/lib/treinamentos/textos";
import { iniciais } from "@/lib/utils";
import { Logo } from "@/components/marca/logo";
import { RodapeKeroseg } from "@/components/marca/rodape-keroseg";
import { MovimentoSite } from "@/components/site/movimento";
import { EntradaParticipante } from "@/components/treinamento/entrada-participante";
import { Jornada } from "@/components/treinamento/jornada";
import { Badge } from "@/components/ui/badge";
import { LinkInvalido } from "@/components/votacao/link-invalido";
import { assinar, entrarNoTreinamento, enviarAvaliacao, marcarPresenca, sairDoTreinamento } from "./actions";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/t/[token]">): Promise<Metadata> {
  const { token } = await params;
  const turma = turmaPorToken(token);
  const curso = turma ? buscarCurso(turma.cursoId) : undefined;
  return { title: curso ? `Treinamento ${curso.norma} ${curso.nome}` : "Treinamento" };
}

/** O link (e o QR code) da turma: presença, avaliação e certificado no celular do funcionário. */
export default async function PaginaTreinamento({ params }: PageProps<"/t/[token]">) {
  const { token } = await params;
  const turma = turmaPorToken(token);
  const curso = turma ? buscarCurso(turma.cursoId) : undefined;
  const empresa = turma ? await buscarEmpresa(turma.empresaId) : undefined;
  if (!turma || !curso || !empresa) return <LinkInvalido />;

  const sessao = await lerSessaoTreino(token);
  const p = sessao ? participante(sessao) : undefined;

  return (
    <MovimentoSite>
      <div className="flex min-h-dvh flex-col">
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pt-4 pb-8 sm:max-w-lg sm:pt-8">
          <header className="grid gap-4">
            <div className="flex items-center justify-between">
              <Logo altura={26} prioridade />
              <Badge variant={FASE[turma.fase].tom}>{FASE[turma.fase].rotulo}</Badge>
            </div>
            <div className="grid gap-3 rounded-2xl bg-surface p-4 shadow-card dark:ring-1 dark:ring-border">
              <div className="flex items-center gap-3">
                <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand font-display text-sm font-bold text-brand-foreground">
                  {iniciais(empresa.razaoSocial)}
                </span>
                <div className="grid min-w-0 leading-tight">
                  <p className="truncate text-base font-bold">{empresa.razaoSocial}</p>
                  <p className="text-sm text-muted">Treinamento · {dataHoraCurta(turma.inicio)}</p>
                </div>
              </div>
              <p className="font-display text-xl leading-tight font-extrabold">
                <span className="text-success dark:text-success-mark">{curso.norma}</span> {curso.nome}
              </p>
              <p className="text-sm text-muted">
                {curso.cargaHoras} horas · {turma.instrutor.nome}
              </p>
            </div>
          </header>

          <div className="mt-6 flex-1">
            {p ? (
              <Jornada
                p={p}
                acaoPresenca={marcarPresenca.bind(null, token)}
                acaoProva={enviarAvaliacao.bind(null, token)}
                acaoAssinar={assinar.bind(null, token)}
                acaoSair={sairDoTreinamento.bind(null, token)}
              />
            ) : (
              <EntradaParticipante acao={entrarNoTreinamento.bind(null, token)} deTeste={MODO_DEMO ? participantesDeTeste(token) : []} />
            )}
          </div>

          <RodapeKeroseg className="mt-10" />
        </div>
      </div>
    </MovimentoSite>
  );
}
