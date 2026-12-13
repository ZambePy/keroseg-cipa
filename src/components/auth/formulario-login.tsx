"use client";

import { useActionState } from "react";
import { MailCheck } from "lucide-react";
import type { EstadoLogin } from "@/app/(auth)/entrar/actions";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldHint } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IconeCirculo } from "@/components/icone-estado";

/** E-mail → link mágico. Depois de enviar, troca pela confirmação. */
export function FormularioLogin({ acao }: { acao: (anterior: EstadoLogin, dados: FormData) => Promise<EstadoLogin> }) {
  const [estado, enviar, pendente] = useActionState(acao, {});

  if (estado.enviado) {
    return (
      <div className="entra grid justify-items-center gap-3 rounded-2xl bg-surface px-6 py-8 text-center shadow-card dark:ring-1 dark:ring-border" role="status">
        <IconeCirculo Icone={MailCheck} tamanho="lg" className="text-success" />
        <h2 className="text-xl font-bold">Confira seu e-mail</h2>
        <p className="text-base text-muted">
          Se <strong className="text-foreground">{estado.enviado}</strong> tem acesso, o link chega em instantes. Ele só funciona uma vez.
        </p>
        <p className="text-sm text-muted">
          {estado.demo
            ? "Na demonstração nenhum e-mail é enviado de verdade. Use os atalhos abaixo."
            : "Não chegou? Olhe a caixa de spam. Abra o link neste mesmo aparelho."}
        </p>
      </div>
    );
  }

  return (
    <form action={enviar} noValidate className="grid gap-5">
      <Field>
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" name="email" type="email" inputMode="email" autoComplete="email" placeholder="voce@empresa.com.br" aria-invalid={estado.erro ? true : undefined} aria-describedby="email-dica email-erro" />
        <FieldHint id="email-dica">Você recebe um link para entrar, sem senha.</FieldHint>
        <FieldError id="email-erro">{estado.erro}</FieldError>
      </Field>
      <Button type="submit" size="lg" block carregando={pendente}>
        {pendente ? "Enviando…" : "Receber link de acesso"}
      </Button>
    </form>
  );
}
