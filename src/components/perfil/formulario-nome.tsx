"use client";

import { useActionState } from "react";
import type { EstadoNome } from "@/app/(app)/imagens-acoes";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Nome que aparece no painel. O e-mail não muda aqui: é ele que dá o acesso. */
export function FormularioNome({ acao, nome, email }: { acao: (anterior: EstadoNome, dados: FormData) => Promise<EstadoNome>; nome: string; email: string }) {
  const [estado, enviar, pendente] = useActionState(acao, {});
  const valor = estado.valor ?? nome;

  return (
    <form action={enviar} noValidate className="grid gap-5">
      <Field>
        <Label htmlFor="perfil-nome">Nome</Label>
        <Input key={valor} id="perfil-nome" name="nome" defaultValue={valor} autoComplete="name" aria-invalid={estado.erro ? true : undefined} aria-describedby="perfil-nome-erro" className="h-11" />
        <FieldError id="perfil-nome-erro">{estado.erro}</FieldError>
      </Field>
      <Field>
        <Label htmlFor="perfil-email">E-mail</Label>
        <Input id="perfil-email" value={email} readOnly aria-describedby="perfil-email-dica" className="h-11 text-muted" />
        <p id="perfil-email-dica" className="text-sm text-muted">É por ele que você entra. Para trocar, fale com a KeroSeg.</p>
      </Field>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pendente}>
          {pendente ? "Salvando…" : "Salvar nome"}
        </Button>
        <p role="status" className="text-sm font-semibold text-success">
          {estado.salvo && !pendente ? "Nome salvo." : ""}
        </p>
      </div>
    </form>
  );
}
