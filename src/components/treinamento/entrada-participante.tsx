"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { CampoMascarado } from "@/components/campo-mascarado";
import { mascararCpf } from "@/lib/documentos";
import { dataCurta } from "@/lib/formatar";
import { ERRO_TREINO } from "@/lib/treinamentos/textos";
import type { EstadoEntradaTreino } from "@/app/(publico)/t/[token]/actions";

/* Entrada do participante: o mesmo CPF + data de nascimento da votação. */
export function EntradaParticipante({
  acao,
  deTeste,
}: {
  acao: (anterior: EstadoEntradaTreino, dados: FormData) => Promise<EstadoEntradaTreino>;
  deTeste: Array<{ nome: string; cpf: string; nascimento: string; situacao: string }>;
}) {
  const [estado, enviar, pendente] = useActionState(acao, {});
  const erros = estado.erros ?? {};

  return (
    <div className="entra grid gap-5">
      <div className="grid gap-1">
        <h1 className="font-display text-2xl font-bold">Entre no treinamento</h1>
        <p className="text-base text-muted">É por aqui que você registra a presença, faz a avaliação e recebe o certificado.</p>
      </div>

      <form action={enviar} noValidate className="grid gap-5 rounded-2xl bg-surface p-5 shadow-card dark:ring-1 dark:ring-border">
        <Field>
          <Label htmlFor="cpf">CPF</Label>
          <CampoMascarado id="cpf" name="cpf" mascara="cpf" autoFocus aria-invalid={erros.cpf ? true : undefined} aria-describedby="cpf-erro" />
          <FieldError id="cpf-erro">{erros.cpf}</FieldError>
        </Field>
        <Field>
          <Label htmlFor="nascimento">Data de nascimento</Label>
          <CampoMascarado id="nascimento" name="nascimento" mascara="data" aria-invalid={erros.nascimento ? true : undefined} aria-describedby="nascimento-erro" />
          <FieldError id="nascimento-erro">{erros.nascimento}</FieldError>
        </Field>
        {erros.geral ? <FieldError className="-mt-1">{ERRO_TREINO[erros.geral]}</FieldError> : null}
        <Button type="submit" size="lg" block carregando={pendente}>
          {pendente ? "Conferindo…" : "Entrar"}
        </Button>
      </form>

      {deTeste.length ? (
        <details className="rounded-2xl border border-dashed border-input p-4 text-sm">
          <summary className="cursor-pointer font-semibold text-muted">Demonstração: entrar como um inscrito desta turma</summary>
          <ul className="mt-3 grid gap-2">
            {deTeste.map((e) => (
              <li key={e.cpf} className="grid gap-0.5 rounded-lg bg-surface-sunken p-3 tabular">
                <span className="font-semibold text-foreground">{e.nome}</span>
                <span className="text-muted">
                  CPF {mascararCpf(e.cpf)} · nascimento {dataCurta(e.nascimento)}
                </span>
                <span className="text-muted">{e.situacao}</span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}
