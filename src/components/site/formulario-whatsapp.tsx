"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldHint } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { registrarPedido } from "@/app/(publico)/acoes";
import { linkWhatsapp } from "@/lib/site/contato";
import type { Origem } from "@/lib/site/pedido-formato";
import { cn } from "@/lib/utils";

export interface CampoWhatsapp {
  nome: string;
  rotulo: string;
  tipo?: "texto" | "tel" | "lista" | "area";
  opcoes?: readonly string[];
  /** Mensagem de erro quando vazio. Sem ela, o campo é opcional. */
  obrigatorio?: string;
  autoComplete?: string;
  /** Ocupa a linha inteira no computador. */
  largo?: boolean;
}

const ROTULO = "text-sm font-semibold text-foreground";
const CAMPO =
  "w-full min-w-0 rounded-lg border border-input bg-surface px-3.5 text-base text-foreground transition-[border-color] duration-150 ease-out hover:border-muted focus-visible:border-primary focus-visible:outline-3 focus-visible:outline-offset-0 focus-visible:outline-primary/35";

/*
 * Formulário curto: monta a mensagem, abre o WhatsApp da KeroSeg e guarda o pedido no
 * servidor em paralelo. Precisa ter os campos "nome" e "telefone".
 */
export function FormularioWhatsapp({
  id,
  origem,
  abertura,
  campos,
  botao = "Enviar pelo WhatsApp",
}: {
  id: string;
  origem: Origem;
  abertura: string;
  campos: readonly CampoWhatsapp[];
  botao?: string;
}) {
  const [erros, setErros] = useState<Record<string, string>>({});
  const [registrado, setRegistrado] = useState(false);

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    const valor = (nome: string) => String(dados.get(nome) ?? "").trim();
    const novos: Record<string, string> = {};
    for (const c of campos) {
      const v = valor(c.nome);
      if (c.tipo === "tel" && c.obrigatorio && v.replace(/\D/g, "").length < 10) novos[c.nome] = "Digite o telefone com DDD.";
      else if (c.obrigatorio && !v) novos[c.nome] = c.obrigatorio;
    }
    setErros(novos);
    if (Object.keys(novos).length > 0) return;
    const linhas = [abertura, ...campos.filter((c) => valor(c.nome)).map((c) => `${c.rotulo}: ${valor(c.nome)}`)];
    window.open(linkWhatsapp(linhas.join("\n")), "_blank", "noopener,noreferrer");
    registrarPedido(
      {
        origem,
        nome: valor("nome"),
        telefone: valor("telefone"),
        campos: campos.filter((c) => c.nome !== "nome" && c.nome !== "telefone").map((c) => ({ rotulo: c.rotulo, valor: valor(c.nome) })),
      },
      valor("site"),
    )
      .then((r) => setRegistrado(r.ok))
      .catch(() => setRegistrado(false));
  }

  return (
    <form onSubmit={enviar} noValidate className="grid gap-5 rounded-3xl bg-surface p-6 shadow-lift sm:p-8">
      {/* Isca para robôs: fica fora da tela e do teclado; pessoa nenhuma preenche. */}
      <input type="text" name="site" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <div className="grid gap-5 sm:grid-cols-2">
        {campos.map((c) => {
          const campoId = `${id}-${c.nome}`;
          const erro = erros[c.nome];
          const comum = { id: campoId, name: c.nome, "aria-invalid": erro ? (true as const) : undefined, "aria-describedby": `${campoId}-erro` };
          return (
            <Field key={c.nome} className={cn((c.largo || c.tipo === "area") && "sm:col-span-2")}>
              <label htmlFor={campoId} className={ROTULO}>
                {c.rotulo}
                {c.obrigatorio ? null : <span className="font-normal text-muted"> (opcional)</span>}
              </label>
              {c.tipo === "lista" ? (
                <select {...comum} defaultValue={c.opcoes?.[0]} className={`${CAMPO} h-12`}>
                  {c.opcoes?.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              ) : c.tipo === "area" ? (
                <textarea {...comum} rows={3} className={`${CAMPO} py-3`} />
              ) : (
                <Input {...comum} type={c.tipo === "tel" ? "tel" : "text"} inputMode={c.tipo === "tel" ? "tel" : undefined} autoComplete={c.autoComplete} />
              )}
              <FieldError id={`${campoId}-erro`}>{erro}</FieldError>
            </Field>
          );
        })}
      </div>
      <div className="grid gap-3">
        <Button type="submit" size="xl" variant="confirm" block>
          <MessageCircle aria-hidden strokeWidth={2} />
          {botao}
        </Button>
        <p role="status" className="min-h-5 text-sm font-semibold text-success dark:text-success-mark">
          {registrado ? "Pedido registrado. A KeroSeg já tem o seu contato." : ""}
        </p>
        <FieldHint>Abre o WhatsApp da KeroSeg com a mensagem pronta. Os seus dados servem só para a KeroSeg responder a este pedido.{" "}
          <Link href="/privacidade" className="underline underline-offset-4 hover:text-foreground">
            Privacidade
          </Link>
        </FieldHint>
      </div>
    </form>
  );
}
