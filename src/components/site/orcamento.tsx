"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldHint } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { linkWhatsapp } from "@/lib/site/contato";
import { FAIXAS } from "@/lib/site/diagnostico";
import { registrarPedido } from "@/app/(publico)/acoes";
import { EVENTO_DIAGNOSTICO, type DetalheDiagnostico } from "./diagnostico";
import { Revela } from "./movimento";


const ROTULO = "text-sm font-semibold text-foreground";
const CAMPO =
  "w-full min-w-0 rounded-lg border border-input bg-surface px-3.5 text-base text-foreground placeholder:text-muted transition-[border-color] duration-150 ease-out hover:border-muted focus-visible:border-primary focus-visible:outline-3 focus-visible:outline-offset-0 focus-visible:outline-primary/35";

/*
 * Pedido de orçamento. Ainda não há envio por e-mail no servidor: o formulário monta a
 * mensagem e abre o WhatsApp da KeroSeg com ela pronta, que é o canal de contato real.
 */
export function Orcamento() {
  const [erros, setErros] = useState<{ nome?: string; empresa?: string; telefone?: string }>({});
  const [registrado, setRegistrado] = useState(false);
  const formulario = useRef<HTMLFormElement>(null);

  // O diagnóstico da página preenche o tamanho da empresa e a mensagem.
  useEffect(() => {
    const recebe = (e: Event) => {
      const { funcionarios, mensagem } = (e as CustomEvent<DetalheDiagnostico>).detail;
      const campos = formulario.current?.elements;
      const lista = campos?.namedItem("funcionarios");
      const texto = campos?.namedItem("mensagem");
      if (lista instanceof HTMLSelectElement) lista.value = funcionarios;
      if (texto instanceof HTMLTextAreaElement) texto.value = mensagem;
    };
    window.addEventListener(EVENTO_DIAGNOSTICO, recebe);
    return () => window.removeEventListener(EVENTO_DIAGNOSTICO, recebe);
  }, []);

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    const valor = (campo: string) => String(dados.get(campo) ?? "").trim();
    const nome = valor("nome");
    const empresa = valor("empresa");
    const telefone = valor("telefone");

    const novos: typeof erros = {};
    if (!nome) novos.nome = "Diga o seu nome.";
    if (!empresa) novos.empresa = "Diga o nome da empresa.";
    if (telefone.replace(/\D/g, "").length < 10) novos.telefone = "Digite o telefone com DDD.";
    setErros(novos);
    if (Object.keys(novos).length > 0) return;

    const linhas = [
      "Olá, KeroSeg! Quero um orçamento.",
      `Nome: ${nome}`,
      `Empresa: ${empresa}`,
      `Telefone: ${telefone}`,
      `Funcionários: ${valor("funcionarios")}`,
      valor("mensagem") ? `O que preciso: ${valor("mensagem")}` : "",
    ].filter(Boolean);
    // O WhatsApp abre na hora (o navegador bloqueia janelas abertas depois de uma espera);
    // o pedido é guardado no servidor em paralelo, para o contato não se perder.
    window.open(linkWhatsapp(linhas.join("\n")), "_blank", "noopener,noreferrer");
    registrarPedido(
      {
        origem: "orcamento",
        nome,
        telefone,
        campos: [
          { rotulo: "Empresa", valor: empresa },
          { rotulo: "Funcionários", valor: valor("funcionarios") },
          { rotulo: "O que preciso", valor: valor("mensagem") },
        ],
      },
      valor("site"),
    )
      .then((r) => setRegistrado(r.ok))
      .catch(() => setRegistrado(false));
  }

  return (
    <section id="orcamento" aria-label="Pedir orçamento" className="scroll-mt-20">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:py-28">
        <Revela aoRolar className="grid gap-7">
          <div className="grid gap-4">
            <h2 className="font-display text-[2.4rem] font-extrabold uppercase leading-[1.04] tracking-[-0.02em] sm:text-5xl">
              <span className="block">Vamos</span>
              <span className="block text-success dark:text-success-mark">conversar?</span>
            </h2>
            <span aria-hidden className="block h-1 w-14 rounded-full bg-success-mark" />
          </div>
          <p className="max-w-[44ch] text-lg text-muted">Conte o básico da sua empresa. A KeroSeg responde com o que precisa ser feito e quanto custa.</p>
          <ul className="grid gap-3 text-base font-semibold text-foreground">
            <li>
              <a href="tel:+5511925029640" className="inline-flex min-h-11 items-center gap-3 underline-offset-4 hover:underline">
                <Phone aria-hidden className="size-5 text-success-mark" strokeWidth={2} />
                (11) 92502-9640
              </a>
            </li>
            <li>
              <a href="mailto:comercial@keroseg.com.br" className="inline-flex min-h-11 items-center gap-3 underline-offset-4 hover:underline">
                <Mail aria-hidden className="size-5 text-success-mark" strokeWidth={2} />
                comercial@keroseg.com.br
              </a>
            </li>
          </ul>
        </Revela>

        <Revela aoRolar atraso={0.08}>
          <form ref={formulario} onSubmit={enviar} noValidate className="grid gap-5 rounded-3xl bg-surface p-6 shadow-lift sm:p-8">
            {/* Isca para robôs: fica fora da tela e do teclado; pessoa nenhuma preenche. */}
            <input type="text" name="site" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field>
                <label htmlFor="orc-nome" className={ROTULO}>
                  Seu nome
                </label>
                <Input id="orc-nome" name="nome" autoComplete="name" aria-invalid={erros.nome ? true : undefined} aria-describedby="orc-nome-erro" />
                <FieldError id="orc-nome-erro">{erros.nome}</FieldError>
              </Field>
              <Field>
                <label htmlFor="orc-empresa" className={ROTULO}>
                  Empresa
                </label>
                <Input id="orc-empresa" name="empresa" autoComplete="organization" aria-invalid={erros.empresa ? true : undefined} aria-describedby="orc-empresa-erro" />
                <FieldError id="orc-empresa-erro">{erros.empresa}</FieldError>
              </Field>
              <Field>
                <label htmlFor="orc-telefone" className={ROTULO}>
                  Telefone com DDD
                </label>
                <Input
                  id="orc-telefone"
                  name="telefone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  aria-invalid={erros.telefone ? true : undefined}
                  aria-describedby="orc-telefone-erro"
                />
                <FieldError id="orc-telefone-erro">{erros.telefone}</FieldError>
              </Field>
              <Field>
                <label htmlFor="orc-funcionarios" className={ROTULO}>
                  Funcionários
                </label>
                <select id="orc-funcionarios" name="funcionarios" defaultValue={FAIXAS[0]} className={`${CAMPO} h-12`}>
                  {FAIXAS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field>
              <label htmlFor="orc-mensagem" className={ROTULO}>
                O que você precisa (opcional)
              </label>
              <textarea id="orc-mensagem" name="mensagem" rows={4} className={`${CAMPO} py-3`} />
            </Field>
            <div className="grid gap-3">
              <Button type="submit" size="xl" variant="confirm" block>
                <MessageCircle aria-hidden strokeWidth={2} />
                Enviar pelo WhatsApp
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
        </Revela>
      </div>
    </section>
  );
}
