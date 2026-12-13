"use client";

import { useActionState, useEffect } from "react";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { CampoMascarado } from "@/components/campo-mascarado";
import { Alert } from "@/components/ui/alert";
import { dataCurta, dataHoraCurta } from "@/lib/formatar";
import { mascararCpf } from "@/lib/documentos";
import type { EstadoEntrada } from "@/app/(publico)/v/[token]/actions";
import { MENSAGEM_ERRO } from "@/lib/mensagens";
import { marcarEntrada } from "./porta-sessao";

/*
 * Passo 1: CPF + data de nascimento. Erro genérico quando não confere
 * (não diz qual dos dois está errado, nem se o CPF existe).
 */
export interface EntradaEleitorProps {
  acao: (anterior: EstadoEntrada, dados: FormData) => Promise<EstadoEntrada>;
  /** Link da eleição: marca que foi nesta tela que a pessoa entrou (ver PortaSessao). */
  token: string;
  fim: string;
  eleitoresDeTeste: Array<{ nome: string; cpf: string; nascimento: string }>;
}

export function EntradaEleitor({ acao, token, fim, eleitoresDeTeste }: EntradaEleitorProps) {
  const [estado, enviar, pendente] = useActionState(acao, {});
  const erros = estado.erros ?? {};
  const geral = erros.geral ? MENSAGEM_ERRO[erros.geral] : undefined;
  const jaVotou = erros.geral === "ja_votou";

  // O servidor recusou a entrada: esta tela não libera cédula nenhuma.
  useEffect(() => {
    if (estado.erros) marcarEntrada(token, false);
  }, [estado, token]);

  return (
    <div className="entra grid gap-5">
      <div className="grid gap-1">
        <h1 className="font-display text-2xl font-bold">Entre para votar</h1>
        <p className="text-base text-muted">A votação fica aberta até {dataHoraCurta(fim)}.</p>
      </div>

      {jaVotou ? (
        <Alert variant="success" title="Você já votou.">
          Cada pessoa vota uma vez só. O resultado aparece aqui depois de {dataHoraCurta(fim)}.
        </Alert>
      ) : (
        <form action={enviar} onSubmit={() => marcarEntrada(token, true)} noValidate className="grid gap-5 rounded-2xl bg-surface p-5 shadow-card dark:ring-1 dark:ring-border">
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
          {geral ? <FieldError className="-mt-1">{geral}</FieldError> : null}
          <Button type="submit" size="lg" block carregando={pendente}>
            {pendente ? "Conferindo…" : "Entrar"}
          </Button>
          <p className="flex items-start gap-2 text-sm text-muted">
            <Lock aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
            Seu voto é secreto. A empresa só fica sabendo que você votou, nunca em quem.
          </p>
        </form>
      )}

      {eleitoresDeTeste.length ? (
        <details className="rounded-2xl border border-dashed border-input p-4 text-sm">
          <summary className="cursor-pointer font-semibold text-muted">Demonstração: entrar como um funcionário que ainda não votou</summary>
          <ul className="mt-3 grid gap-2">
            {eleitoresDeTeste.map((e) => (
              <li key={e.cpf} className="grid gap-0.5 rounded-lg bg-surface-sunken p-3 tabular">
                <span className="font-semibold text-foreground">{e.nome}</span>
                <span className="text-muted">
                  CPF {mascararCpf(e.cpf)} · nascimento {dataCurta(e.nascimento)}
                </span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}
