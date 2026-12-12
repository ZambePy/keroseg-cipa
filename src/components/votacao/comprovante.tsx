"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

/*
 * Comprovante de votação em forma de canhoto de papel: branco sobre o fundo escuro,
 * linha de destaque com os dois recortes e o carimbo "VOTOU", que bate uma vez quando
 * o canhoto aparece. É o momento marcante da votação, e acontece uma vez por pessoa.
 * Mostra só que a pessoa votou: nunca em quem, nem a hora (regra do voto secreto).
 * Animação em CSS puro, para pesar pouco no celular de quem vota.
 */
export interface ComprovanteProps {
  nome: string;
  codigo: string;
  /** Tocar no código copia. Desligado na demonstração da página /cipa. */
  copiavel?: boolean;
  /** Versão menor, para o celular de demonstração. */
  compacto?: boolean;
  className?: string;
}

export function Comprovante({ nome, codigo, copiavel = false, compacto = false, className }: ComprovanteProps) {
  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo);
      toast.success("Comprovante copiado.");
    } catch {
      toast.error("Não foi possível copiar. Anote o código.");
    }
  }

  const classeCodigo = cn("font-display font-extrabold tracking-[0.08em] tabular text-[#0b1f3f]", compacto ? "text-lg" : "text-2xl");

  return (
    <div className={cn("relative w-full max-w-sm rounded-2xl bg-white text-left text-[#0b1f3f] shadow-lift", className)}>
      <div className={cn("grid gap-1", compacto ? "p-4 pb-5" : "p-6 pb-7")}>
        <p className={cn("font-semibold text-[#4b5b78]", compacto ? "text-[11px]" : "text-sm")}>Comprovante de votação</p>
        <p className={cn("max-w-[14ch] font-display font-extrabold leading-tight", compacto ? "text-base" : "text-2xl")}>{nome}</p>
        <span
          aria-hidden
          className={cn(
            "absolute -rotate-[9deg] rounded-md border-[3px] border-[#2e7d1f] font-display font-extrabold uppercase tracking-[0.12em] text-[#2e7d1f]",
            "motion-safe:animate-[carimbo_380ms_var(--ease-out)_420ms_both]",
            compacto ? "top-4 right-3 px-2 py-0.5 text-sm" : "top-6 right-5 px-3 py-1 text-xl",
          )}
        >
          Votou
        </span>
      </div>

      {/* Linha de destaque do canhoto, com um recorte de cada lado. */}
      <div aria-hidden className="relative">
        <span className="absolute top-1/2 -left-2.5 size-5 -translate-y-1/2 rounded-full bg-background" />
        <span className="absolute top-1/2 -right-2.5 size-5 -translate-y-1/2 rounded-full bg-background" />
        <div className="mx-5 border-t-2 border-dashed border-[#0b1f3f]/25" />
      </div>

      <div className={cn("grid gap-1", compacto ? "p-4 pt-4" : "p-6 pt-5")}>
        <p className={cn("font-semibold text-[#4b5b78]", compacto ? "text-[11px]" : "text-sm")}>Código</p>
        {copiavel ? (
          <button
            type="button"
            onClick={copiar}
            aria-label={`Comprovante ${codigo}. Copiar`}
            className="pressable -mx-2 flex min-h-12 items-center justify-between gap-3 rounded-lg px-2 hover:bg-[#0b1f3f]/6 focus-visible:outline-[#014289]"
          >
            <span className={classeCodigo}>{codigo}</span>
            <Copy aria-hidden className="size-5 shrink-0 text-[#4b5b78]" strokeWidth={1.75} />
          </button>
        ) : (
          <p className={classeCodigo}>{codigo}</p>
        )}
      </div>
    </div>
  );
}
