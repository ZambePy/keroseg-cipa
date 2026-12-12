"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button, type ButtonProps } from "@/components/ui/button";

/** Copia um texto e confirma no próprio botão por 2 s. */
export function BotaoCopiar({ texto, rotulo, aviso, ...props }: { texto: string; rotulo: string; aviso: string } & Omit<ButtonProps, "children" | "onClick">) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      toast.success(aviso);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      toast.error("Não foi possível copiar.");
    }
  }

  return (
    <Button type="button" onClick={copiar} {...props}>
      {copiado ? <Check aria-hidden strokeWidth={2.5} /> : <Copy aria-hidden strokeWidth={1.75} />}
      {copiado ? "Copiado" : rotulo}
    </Button>
  );
}
