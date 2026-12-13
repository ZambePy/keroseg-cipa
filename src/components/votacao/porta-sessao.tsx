"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

/*
 * A cédula só abre para quem acabou de entrar nesta mesma tela.
 * Se o link for reaberto ou a página recarregada com uma sessão ainda válida no aparelho
 * (alguém entrou, parou na cédula e largou o celular), a pessoa entra de novo com CPF e data
 * de nascimento. Sem isso, o próximo a pegar o celular votaria no lugar de quem entrou antes.
 * A marca de "entrou aqui" vive só na memória da página: some ao recarregar ou abrir de novo.
 */
const entraram = new Set<string>();
const ouvintes = new Set<() => void>();

/** A tela de entrada marca ao enviar o formulário e desmarca se o servidor recusar. */
export function marcarEntrada(token: string, entrou: boolean): void {
  if (entrou) entraram.add(token);
  else entraram.delete(token);
  ouvintes.forEach((avisar) => avisar());
}

function assinar(avisar: () => void): () => void {
  ouvintes.add(avisar);
  return () => ouvintes.delete(avisar);
}

export function PortaSessao({ token, acaoSair, children }: { token: string; acaoSair: () => Promise<void>; children: ReactNode }) {
  const entrouAqui = useSyncExternalStore(
    assinar,
    () => entraram.has(token),
    () => false,
  );
  if (entrouAqui) return children;

  return (
    <section className="entra grid gap-5 rounded-2xl bg-surface p-5 shadow-card dark:ring-1 dark:ring-border">
      <span aria-hidden className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary">
        <ShieldCheck className="size-6" strokeWidth={1.75} />
      </span>
      <div className="grid gap-1">
        <h1 className="font-display text-2xl font-bold">Entre de novo para votar.</h1>
        <p className="text-base text-muted">
          Esta tela ficou aberta sem o voto ser concluído. Para ninguém votar no lugar de outra pessoa, confirme seu CPF e sua data de nascimento.
        </p>
      </div>
      <form action={acaoSair}>
        <Button type="submit" size="lg" block>
          Entrar de novo
        </Button>
      </form>
    </section>
  );
}
