"use client";

import { Printer, Send } from "lucide-react";
import { m } from "motion/react";
import { Button } from "@/components/ui/button";
import { SAIDA_SUAVE } from "@/components/site/movimento";
import { BotaoCopiar } from "./botao-copiar";

/** Mensagens prontas para o grupo da empresa: copiar ou abrir direto no WhatsApp. */
export function MensagensProntas({ mensagens }: { mensagens: Array<{ titulo: string; quando: string; texto: string }> }) {
  return (
    <ul className="grid gap-3 lg:grid-cols-3">
      {mensagens.map((msg, i) => (
        <m.li
          key={msg.titulo}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: SAIDA_SUAVE, delay: 0.1 + i * 0.06 }}
          className="flex flex-col rounded-2xl bg-surface/90 p-5 shadow-card dark:ring-1 dark:ring-border"
        >
          <h3 className="font-display text-lg font-bold">{msg.titulo}</h3>
          <p className="text-sm text-muted">{msg.quando}</p>
          {/* Balão de conversa: é assim que a mensagem chega no grupo. */}
          <p className="mt-4 rounded-2xl rounded-tl-sm bg-surface-sunken p-4 text-base break-words whitespace-pre-line">{msg.texto}</p>
          <div className="mt-auto flex flex-wrap gap-2 pt-4">
            <BotaoCopiar texto={msg.texto} rotulo="Copiar" aviso="Mensagem copiada." size="sm" />
            <Button asChild variant="secondary" size="sm">
              <a href={`https://wa.me/?text=${encodeURIComponent(msg.texto)}`} target="_blank" rel="noopener noreferrer">
                <Send aria-hidden strokeWidth={1.75} /> Abrir no WhatsApp
              </a>
            </Button>
          </div>
        </m.li>
      ))}
    </ul>
  );
}

export function BotaoImprimir() {
  return (
    <Button type="button" variant="secondary" onClick={() => window.print()}>
      <Printer aria-hidden strokeWidth={1.75} /> Imprimir cartaz
    </Button>
  );
}
