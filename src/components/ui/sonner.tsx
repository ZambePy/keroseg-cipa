"use client";

import type { CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

/* Sonner lê estas variáveis para as cores do aviso; apontamos para os tokens da marca. */
const CORES = {
  "--normal-bg": "var(--surface)",
  "--normal-text": "var(--foreground)",
  "--normal-border": "var(--border)",
  "--success-bg": "var(--surface)",
  "--success-text": "var(--foreground)",
  "--success-border": "var(--border)",
  "--error-bg": "var(--surface)",
  "--error-text": "var(--foreground)",
  "--error-border": "var(--border)",
  "--border-radius": "0.5rem",
} as CSSProperties; // variáveis CSS customizadas não existem no tipo CSSProperties

/** Avisos rápidos ("Link copiado"). Montado uma vez no layout raiz. */
export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="bottom-center"
      style={CORES}
      toastOptions={{
        classNames: {
          toast: "font-sans text-base shadow-dialog",
          description: "text-muted",
          success: "[&_[data-icon]]:text-success",
          error: "[&_[data-icon]]:text-danger",
        },
      }}
      {...props}
    />
  );
}
