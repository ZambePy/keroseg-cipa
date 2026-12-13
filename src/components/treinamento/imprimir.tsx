"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function BotaoImprimirCertificado() {
  return (
    <Button type="button" onClick={() => window.print()}>
      <Printer aria-hidden strokeWidth={1.75} /> Imprimir ou salvar em PDF
    </Button>
  );
}
