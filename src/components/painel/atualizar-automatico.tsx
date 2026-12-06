"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * Recarrega os dados do servidor a cada 30 s enquanto a aba estiver visível.
 * Na Fase 3 pode virar Supabase Realtime; o componente fica igual por fora.
 */
export function AtualizarAutomatico({ intervaloMs = 30_000 }: { intervaloMs?: number }) {
  const router = useRouter();
  const [girando, setGirando] = useState(false);

  useEffect(() => {
    const atualizar = () => {
      if (document.visibilityState !== "visible") return;
      setGirando(true);
      router.refresh();
      setTimeout(() => setGirando(false), 600);
    };
    const id = setInterval(atualizar, intervaloMs);
    return () => clearInterval(id);
  }, [router, intervaloMs]);

  return (
    <p className="inline-flex items-center gap-1.5 text-xs text-muted" aria-live="off">
      <RefreshCw aria-hidden className={cn("size-3.5", girando && "motion-safe:animate-spin")} strokeWidth={1.75} />
      Atualiza sozinho a cada 30 s
    </p>
  );
}
