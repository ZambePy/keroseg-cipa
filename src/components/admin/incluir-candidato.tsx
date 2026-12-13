"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import type { EstadoCandidato } from "@/app/(app)/admin/empresas/[id]/actions";
import { primeiroNome } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Escolhe um funcionário ativo e o nome que aparece na cédula. Só antes de a votação abrir. */
export function IncluirCandidato({
  acao,
  funcionarios,
}: {
  acao: (anterior: EstadoCandidato, dados: FormData) => Promise<EstadoCandidato>;
  funcionarios: Array<{ id: string; nome: string; setor: string }>;
}) {
  const [estado, enviar, pendente] = useActionState(acao, {});

  useEffect(() => {
    if (estado.salvo) toast.success("Candidato incluído.");
  }, [estado.salvo]);

  if (funcionarios.length === 0) return <p className="text-sm text-muted">Todos os funcionários ativos já são candidatos.</p>;

  // A chave zera os campos depois de cada inclusão.
  return <Campos key={estado.salvo ?? 0} enviar={enviar} pendente={pendente} erros={estado.erros ?? {}} funcionarios={funcionarios} />;
}

function Campos({
  enviar,
  pendente,
  erros,
  funcionarios,
}: {
  enviar: (dados: FormData) => void;
  pendente: boolean;
  erros: NonNullable<EstadoCandidato["erros"]>;
  funcionarios: Array<{ id: string; nome: string; setor: string }>;
}) {
  const [escolhido, setEscolhido] = useState("");
  const [apelido, setApelido] = useState("");

  return (
    <form action={enviar} noValidate className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
      <Field>
        <Label htmlFor="cand-funcionario">Funcionário</Label>
        <select
          id="cand-funcionario"
          name="funcionarioId"
          value={escolhido}
          onChange={(e) => {
            setEscolhido(e.target.value);
            const f = funcionarios.find((x) => x.id === e.target.value);
            setApelido(f ? primeiroNome(f.nome) : "");
          }}
          aria-invalid={erros.funcionarioId ? true : undefined}
          aria-describedby="cand-funcionario-erro"
          className="h-11 w-full min-w-0 rounded-lg border border-input bg-surface px-3 text-base text-foreground transition-[border-color] duration-150 ease-out hover:border-muted focus-visible:border-primary focus-visible:outline-3 focus-visible:outline-primary/35 aria-invalid:border-danger"
        >
          <option value="">Escolha…</option>
          {funcionarios.map((f) => (
            <option key={f.id} value={f.id}>
              {f.nome} ({f.setor})
            </option>
          ))}
        </select>
        <FieldError id="cand-funcionario-erro">{erros.funcionarioId}</FieldError>
      </Field>
      <Field>
        <Label htmlFor="cand-apelido">Nome na cédula</Label>
        <Input id="cand-apelido" name="apelido" value={apelido} onChange={(e) => setApelido(e.target.value)} maxLength={40} autoComplete="off" aria-invalid={erros.apelido ? true : undefined} aria-describedby="cand-apelido-erro" className="h-11" />
        <FieldError id="cand-apelido-erro">{erros.apelido}</FieldError>
      </Field>
      <Button type="submit" size="md" carregando={pendente} className="sm:mt-7">
        Incluir
      </Button>
      {erros.geral ? <FieldError className="sm:col-span-3">{erros.geral}</FieldError> : null}
    </form>
  );
}
