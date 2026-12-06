"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

/** Botão "Copiar link" sobre fundo azul; vira "Copiado" por 2 s. */
export function CopiarLink({ url }: { url: string }) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      toast.success("Link copiado.", { description: "Cole no grupo da empresa." });
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      toast.error("Não foi possível copiar.");
    }
  }

  return (
    <button
      type="button"
      onClick={copiar}
      className={cn(
        "pressable inline-flex h-11 w-fit items-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-primary shadow-sm hover:bg-white/90",
      )}
    >
      {copiado ? <Check aria-hidden className="size-4 text-success" strokeWidth={2.5} /> : <Copy aria-hidden className="size-4" strokeWidth={1.75} />}
      {copiado ? "Copiado" : "Copiar link"}
    </button>
  );
}
