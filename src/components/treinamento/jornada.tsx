"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { AnimatePresence, m } from "motion/react";
import { ArrowRight, Award, Check, ClipboardCheck, Clock, ScanLine } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AtualizarAutomatico } from "@/components/painel/atualizar-automatico";
import { SAIDA_SUAVE } from "@/components/site/movimento";
import { dataCurta, dataHoraLonga } from "@/lib/formatar";
import { ERRO_TREINO } from "@/lib/treinamentos/textos";
import { NOTA_MINIMA, type Participante } from "@/lib/treinamentos/tipos";
import { cn, primeiroNome } from "@/lib/utils";
import type { EstadoPasso } from "@/app/(publico)/t/[token]/actions";

/*
 * O caminho do participante numa tela só: presença, avaliação e certificado.
 * Quem decide o que está liberado é o instrutor (fase da turma); a tela só mostra o passo da vez.
 */
export interface JornadaProps {
  p: Participante;
  acaoPresenca: () => Promise<EstadoPasso>;
  acaoProva: (anterior: EstadoPasso, dados: FormData) => Promise<EstadoPasso>;
  acaoAssinar: () => Promise<EstadoPasso>;
  acaoSair: () => Promise<void>;
}

const PASSOS = [
  { rotulo: "Presença", Icone: ScanLine },
  { rotulo: "Avaliação", Icone: ClipboardCheck },
  { rotulo: "Certificado", Icone: Award },
] as const;

const hora = (iso: string) => new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(new Date(iso));

export function Jornada({ p, acaoPresenca, acaoProva, acaoAssinar, acaoSair }: JornadaProps) {
  const feitos = [Boolean(p.presenteEm), Boolean(p.avaliacao?.aprovado), Boolean(p.certificado)];
  const atual = feitos.indexOf(false);
  const fase = p.turma.fase;

  const passo = !p.presenteEm
    ? fase === "agendada"
      ? "agendada"
      : fase === "presenca"
        ? "presenca"
        : "sem-presenca"
    : !p.avaliacao
      ? fase === "avaliacao"
        ? "prova"
        : fase === "encerrada"
          ? "sem-prova"
          : "espera"
      : !p.avaliacao.aprovado
        ? "reprovado"
        : p.certificado
          ? "certificado"
          : "assinar";

  return (
    <div className="grid gap-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-lg font-bold">Olá, {primeiroNome(p.nome)}.</p>
        <form action={acaoSair}>
          <Button type="submit" variant="ghost" size="sm">
            Sair
          </Button>
        </form>
      </div>

      <ol className="grid grid-cols-3 gap-2" aria-label="Etapas do treinamento">
        {PASSOS.map(({ rotulo, Icone }, i) => {
          const feito = feitos[i];
          return (
            <li
              key={rotulo}
              aria-current={i === atual ? "step" : undefined}
              className={cn(
                "grid justify-items-center gap-1.5 rounded-2xl p-3 text-center text-sm font-semibold transition-colors duration-200",
                feito ? "bg-success-soft text-success" : i === atual ? "bg-surface text-foreground shadow-card ring-2 ring-primary" : "bg-surface-sunken text-muted",
              )}
            >
              <span className={cn("grid size-9 place-items-center rounded-full", feito ? "bg-success-mark text-white" : "bg-background/60")}>
                {feito ? (
                  <m.span initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: "spring", duration: 0.35, bounce: 0.4 }}>
                    <Check aria-hidden className="size-5" strokeWidth={3} />
                  </m.span>
                ) : (
                  <Icone aria-hidden className="size-5" strokeWidth={1.75} />
                )}
              </span>
              {rotulo}
            </li>
          );
        })}
      </ol>

      <AnimatePresence mode="wait" initial={false}>
        <m.div key={passo} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease: SAIDA_SUAVE }}>
          {passo === "agendada" ? (
            <Cartao titulo="O treinamento ainda não começou." texto={`Começa ${dataHoraLonga(p.turma.inicio)}. Volte a este link na hora: a presença é registrada aqui.`} Icone={Clock} />
          ) : null}
          {passo === "presenca" ? <Presenca acao={acaoPresenca} local={p.turma.local} /> : null}
          {passo === "sem-presenca" ? (
            <Alert variant="warning" title="A sua presença não foi registrada.">
              A lista já foi fechada. Fale com o instrutor para ele conferir.
            </Alert>
          ) : null}
          {passo === "espera" ? (
            <div className="grid gap-3">
              <Cartao
                tom="sucesso"
                titulo="Presença registrada."
                texto={`Às ${hora(p.presenteEm!)}, em ${p.turma.local}. A avaliação aparece aqui quando o instrutor liberar, no fim do treinamento.`}
                Icone={Check}
              />
              <AtualizarAutomatico intervaloMs={15_000} />
            </div>
          ) : null}
          {passo === "sem-prova" ? (
            <Alert variant="warning" title="A turma foi encerrada sem a sua avaliação.">
              Fale com o instrutor para combinar como concluir.
            </Alert>
          ) : null}
          {passo === "prova" ? <Prova questoes={p.questoes} acao={acaoProva} /> : null}
          {passo === "reprovado" ? (
            <div className="grid gap-3">
              <Nota nota={p.avaliacao!.nota} acertos={p.avaliacao!.acertos} total={p.avaliacao!.total} aprovado={false} />
              <Alert variant="warning" title={`A nota mínima é ${NOTA_MINIMA}.`}>
                Fale com o instrutor para rever o conteúdo e combinar uma nova avaliação.
              </Alert>
            </div>
          ) : null}
          {passo === "assinar" ? (
            <div className="grid gap-3">
              <Nota nota={p.avaliacao!.nota} acertos={p.avaliacao!.acertos} total={p.avaliacao!.total} aprovado />
              <Assinar acao={acaoAssinar} curso={`${p.curso.norma} ${p.curso.nome}`} horas={p.curso.cargaHoras} />
            </div>
          ) : null}
          {passo === "certificado" ? (
            <div className="grid gap-4 rounded-2xl bg-brand p-6 text-brand-foreground shadow-card">
              <Award aria-hidden className="size-9 text-brand-accent" strokeWidth={1.5} />
              <div className="grid gap-1">
                <h2 className="font-display text-2xl leading-tight font-extrabold">Pronto, o seu certificado saiu.</h2>
                <p className="text-base text-brand-foreground/85">
                  {p.curso.norma} {p.curso.nome}, {p.curso.cargaHoras} horas. Vale até {dataCurta(p.certificado!.validoAte)}.
                </p>
              </div>
              <Link
                href={`/certificado/${p.certificado!.codigo}`}
                className="pressable inline-flex h-12 w-fit items-center gap-2 rounded-lg bg-white px-5 text-base font-semibold text-[#0b1f3f] hover:bg-white/90"
              >
                Ver o certificado <ArrowRight aria-hidden className="size-5" strokeWidth={2} />
              </Link>
              <p className="text-sm text-brand-foreground/70">Código {p.certificado!.codigo}. A sua empresa também recebe uma cópia.</p>
            </div>
          ) : null}
        </m.div>
      </AnimatePresence>
    </div>
  );
}

function Cartao({ titulo, texto, Icone, tom }: { titulo: string; texto: string; Icone: typeof Check; tom?: "sucesso" }) {
  return (
    <div className="grid gap-3 rounded-2xl bg-surface p-6 shadow-card dark:ring-1 dark:ring-border">
      <span className={cn("grid size-11 place-items-center rounded-full", tom === "sucesso" ? "bg-success-mark text-white" : "bg-surface-sunken text-muted")}>
        <Icone aria-hidden className="size-6" strokeWidth={tom === "sucesso" ? 3 : 1.75} />
      </span>
      <h2 className="font-display text-xl font-bold">{titulo}</h2>
      <p className="text-base text-muted">{texto}</p>
    </div>
  );
}

function Erro({ estado }: { estado: EstadoPasso }) {
  return estado.erro ? (
    <p role="alert" className="text-sm font-semibold text-danger">
      {ERRO_TREINO[estado.erro]}
    </p>
  ) : null;
}

function Presenca({ acao, local }: { acao: () => Promise<EstadoPasso>; local: string }) {
  const [estado, setEstado] = useState<EstadoPasso>({});
  const [pendente, iniciar] = useTransition();
  return (
    <div className="grid gap-4 rounded-2xl bg-surface p-6 shadow-card dark:ring-1 dark:ring-border">
      <div className="grid gap-1">
        <h2 className="font-display text-xl font-bold">Você está na sala?</h2>
        <p className="text-base text-muted">{local}. Toque no botão para entrar na lista de presença.</p>
      </div>
      <Button type="button" variant="confirm" size="xl" block carregando={pendente} onClick={() => iniciar(async () => setEstado(await acao()))}>
        {pendente ? "Registrando…" : "Registrar presença"}
      </Button>
      <Erro estado={estado} />
    </div>
  );
}

function Prova({ questoes, acao }: { questoes: Participante["questoes"]; acao: JornadaProps["acaoProva"] }) {
  const [estado, enviar, pendente] = useActionState(acao, {});
  const [marcadas, setMarcadas] = useState<Record<number, number>>({});
  const respondidas = Object.keys(marcadas).length;
  const falta = questoes.length - respondidas;

  return (
    <form action={enviar} className="grid gap-4">
      <div className="grid gap-1">
        <h2 className="font-display text-xl font-bold">Avaliação</h2>
        <p className="text-base text-muted">
          {questoes.length} perguntas, uma resposta certa em cada. Nota mínima {NOTA_MINIMA}. Você faz uma vez só.
        </p>
      </div>

      {questoes.map((q, i) => (
        <fieldset key={q.pergunta} className="grid gap-2 rounded-2xl bg-surface p-5 shadow-card dark:ring-1 dark:ring-border">
          <legend className="float-left mb-2 w-full text-base font-bold">
            <span className="text-muted tabular">{i + 1}. </span>
            {q.pergunta}
          </legend>
          {q.opcoes.map((o, j) => (
            <label
              key={o}
              className={cn(
                "pressable flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-base transition-colors duration-150",
                marcadas[i] === j ? "bg-primary-soft ring-2 ring-primary" : "bg-surface-sunken hover:bg-primary-soft",
              )}
            >
              <input type="radio" name={`q${i}`} value={j} required checked={marcadas[i] === j} onChange={() => setMarcadas((m0) => ({ ...m0, [i]: j }))} className="size-5 shrink-0 accent-[var(--primary)]" />
              {o}
            </label>
          ))}
        </fieldset>
      ))}

      <div className="sticky bottom-3 grid gap-2 rounded-2xl bg-surface p-3 shadow-dialog dark:ring-1 dark:ring-border">
        <Button type="submit" variant="confirm" size="xl" block disabled={falta > 0} carregando={pendente}>
          {pendente ? "Enviando…" : falta > 0 ? `Faltam ${falta} ${falta === 1 ? "resposta" : "respostas"}` : "Enviar avaliação"}
        </Button>
        <Erro estado={estado} />
      </div>
    </form>
  );
}

function Nota({ nota, acertos, total, aprovado }: { nota: number; acertos: number; total: number; aprovado: boolean }) {
  return (
    <div className="flex items-end justify-between gap-4 rounded-2xl bg-surface p-6 shadow-card dark:ring-1 dark:ring-border">
      <div className="grid gap-1">
        <p className="text-sm font-semibold text-muted">Sua nota</p>
        <p className="font-display text-6xl leading-none font-extrabold tabular">{nota.toLocaleString("pt-BR")}</p>
      </div>
      <div className="grid justify-items-end gap-1 text-right">
        <span className={cn("rounded-full px-3 py-1 text-sm font-bold", aprovado ? "bg-success-soft text-success" : "bg-warning-soft text-warning-text")}>{aprovado ? "Aprovado" : "Abaixo da mínima"}</span>
        <p className="text-sm text-muted tabular">
          {acertos} de {total} certas
        </p>
      </div>
    </div>
  );
}

function Assinar({ acao, curso, horas }: { acao: () => Promise<EstadoPasso>; curso: string; horas: number }) {
  const [estado, setEstado] = useState<EstadoPasso>({});
  const [aceito, setAceito] = useState(false);
  const [pendente, iniciar] = useTransition();
  return (
    <div className="grid gap-4 rounded-2xl bg-surface p-6 shadow-card dark:ring-1 dark:ring-border">
      <h2 className="font-display text-xl font-bold">Assine para receber o certificado</h2>
      <label className="flex cursor-pointer items-start gap-3 text-base">
        <input type="checkbox" checked={aceito} onChange={(e) => setAceito(e.target.checked)} className="mt-1 size-5 shrink-0 accent-[var(--success)]" />
        <span>
          Declaro que participei do treinamento {curso}, de {horas} horas, e que recebi as orientações do instrutor.
        </span>
      </label>
      <Button type="button" variant="confirm" size="xl" block disabled={!aceito} carregando={pendente} onClick={() => iniciar(async () => setEstado(await acao()))}>
        {pendente ? "Emitindo…" : "Assinar e receber"}
      </Button>
      <Erro estado={estado} />
    </div>
  );
}
