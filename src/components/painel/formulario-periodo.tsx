"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import type { EstadoPeriodo } from "@/app/(app)/admin/empresas/[id]/actions";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldHint } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Início e fim da votação (horário de Brasília). Bloqueado quando a votação já começou. */
export function FormularioPeriodo({
  acao,
  inicio,
  fim,
  travado,
}: {
  acao: (anterior: EstadoPeriodo, dados: FormData) => Promise<EstadoPeriodo>;
  inicio: string;
  fim: string;
  travado: boolean;
}) {
  const [estado, enviar, pendente] = useActionState(acao, {});
  const erros = estado.erros ?? {};

  useEffect(() => {
    if (estado.salvo) toast.success("Período salvo.");
  }, [estado]);

  return (
    <form action={enviar} noValidate className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <Label htmlFor="inicio">Início</Label>
          <Input id="inicio" name="inicio" type="datetime-local" defaultValue={inicio} disabled={travado} aria-invalid={erros.inicio ? true : undefined} aria-describedby="inicio-erro" className="h-11" />
          <FieldError id="inicio-erro">{erros.inicio}</FieldError>
        </Field>
        <Field>
          <Label htmlFor="fim">Fim</Label>
          <Input id="fim" name="fim" type="datetime-local" defaultValue={fim} disabled={travado} aria-invalid={erros.fim ? true : undefined} aria-describedby="fim-erro" className="h-11" />
          <FieldError id="fim-erro">{erros.fim}</FieldError>
        </Field>
      </div>
      {erros.geral ? <FieldError>{erros.geral}</FieldError> : null}
      {travado ? (
        <FieldHint>A votação já começou, então o período está travado.</FieldHint>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <FieldHint>Horário de Brasília. Depois que começar, não muda mais.</FieldHint>
          <Button type="submit" size="sm" carregando={pendente}>
            Salvar período
          </Button>
        </div>
      )}
    </form>
  );
}
