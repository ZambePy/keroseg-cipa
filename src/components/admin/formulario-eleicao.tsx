"use client";

import { useActionState } from "react";
import type { EstadoEleicao } from "@/app/(app)/admin/empresas/[id]/actions";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldHint } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Criar a eleição: período (horário de Brasília) e vagas. O link de votação é gerado ao salvar. */
export function FormularioEleicao({ acao }: { acao: (anterior: EstadoEleicao, dados: FormData) => Promise<EstadoEleicao> }) {
  const [estado, enviar, pendente] = useActionState(acao, {});
  const erros = estado.erros ?? {};
  const v = estado.valores;

  return (
    <form action={enviar} noValidate className="grid gap-4" key={v ? JSON.stringify(v) : "inicial"}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <Label htmlFor="el-inicio">Início da votação</Label>
          <Input id="el-inicio" name="inicio" type="datetime-local" defaultValue={v?.inicio} aria-invalid={erros.inicio ? true : undefined} aria-describedby="el-inicio-erro" className="h-11" />
          <FieldError id="el-inicio-erro">{erros.inicio}</FieldError>
        </Field>
        <Field>
          <Label htmlFor="el-fim">Fim da votação</Label>
          <Input id="el-fim" name="fim" type="datetime-local" defaultValue={v?.fim} aria-invalid={erros.fim ? true : undefined} aria-describedby="el-fim-erro" className="h-11" />
          <FieldError id="el-fim-erro">{erros.fim}</FieldError>
        </Field>
        <Field>
          <Label htmlFor="el-titulares">Vagas de titular</Label>
          <Input id="el-titulares" name="titulares" type="number" inputMode="numeric" min={1} max={20} defaultValue={v?.titulares ?? "1"} aria-invalid={erros.titulares ? true : undefined} aria-describedby="el-titulares-erro" className="h-11" />
          <FieldError id="el-titulares-erro">{erros.titulares}</FieldError>
        </Field>
        <Field>
          <Label htmlFor="el-suplentes">Vagas de suplente</Label>
          <Input id="el-suplentes" name="suplentes" type="number" inputMode="numeric" min={0} max={20} defaultValue={v?.suplentes ?? "1"} aria-invalid={erros.suplentes ? true : undefined} aria-describedby="el-suplentes-erro" className="h-11" />
          <FieldError id="el-suplentes-erro">{erros.suplentes}</FieldError>
        </Field>
      </div>
      {erros.geral ? <FieldError>{erros.geral}</FieldError> : null}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FieldHint>Horário de Brasília. Depois de criar, inclua os candidatos antes de a votação abrir.</FieldHint>
        <Button type="submit" size="sm" carregando={pendente}>
          {pendente ? "Criando…" : "Criar eleição"}
        </Button>
      </div>
    </form>
  );
}
