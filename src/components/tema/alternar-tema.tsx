"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { CHAVE_TEMA } from "./script-tema";

type Escolha = "claro" | "escuro" | "sistema";

const OPCOES = [
  { valor: "claro", rotulo: "Claro", Icone: Sun },
  { valor: "escuro", rotulo: "Escuro", Icone: Moon },
  { valor: "sistema", rotulo: "Sistema", Icone: Monitor },
] as const satisfies ReadonlyArray<{ valor: Escolha; rotulo: string; Icone: typeof Sun }>;

const EVENTO = "keroseg-tema-mudou";

function lerEscolha(): Escolha {
  try {
    const t = localStorage.getItem(CHAVE_TEMA);
    return t === "claro" || t === "escuro" ? t : "sistema";
  } catch {
    return "sistema";
  }
}

function assinar(aoMudar: () => void): () => void {
  window.addEventListener("storage", aoMudar);
  window.addEventListener(EVENTO, aoMudar);
  return () => {
    window.removeEventListener("storage", aoMudar);
    window.removeEventListener(EVENTO, aoMudar);
  };
}

function aplicar(escolha: Escolha): void {
  const escuro =
    escolha === "escuro" ||
    (escolha === "sistema" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = escuro ? "dark" : "light";
}

function escolher(nova: Escolha): void {
  try {
    if (nova === "sistema") localStorage.removeItem(CHAVE_TEMA);
    else localStorage.setItem(CHAVE_TEMA, nova);
  } catch {
    /* navegação privada: aplica só nesta visita */
  }
  aplicar(nova);
  window.dispatchEvent(new Event(EVENTO));
}

/** Seletor de tema (claro, escuro, sistema). Hoje só aparece na página /design. */
export function AlternarTema({ className }: { className?: string }) {
  // null no servidor: nenhum botão marcado até o navegador ler a escolha salva.
  const escolha = useSyncExternalStore<Escolha | null>(assinar, lerEscolha, () => null);

  // Seguindo o sistema, acompanha a troca de tema do aparelho sem recarregar.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const aoMudarSistema = () => {
      if (lerEscolha() === "sistema") aplicar("sistema");
    };
    mq.addEventListener("change", aoMudarSistema);
    return () => mq.removeEventListener("change", aoMudarSistema);
  }, []);

  return (
    <div
      role="radiogroup"
      aria-label="Tema"
      className={cn("inline-flex rounded-lg border border-border bg-surface p-1", className)}
    >
      {OPCOES.map(({ valor, rotulo, Icone }) => {
        const ativo = escolha === valor;
        return (
          <button
            key={valor}
            type="button"
            role="radio"
            aria-checked={ativo}
            onClick={() => escolher(valor)}
            className={cn(
              "pressable inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-muted sm:px-3",
              "hover:text-foreground",
              ativo && "bg-primary-soft text-foreground",
            )}
          >
            <Icone aria-hidden className="size-4" strokeWidth={1.75} />
            <span className="sr-only sm:not-sr-only">{rotulo}</span>
          </button>
        );
      })}
    </div>
  );
}
