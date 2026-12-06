"use client";

import type { ChangeEvent, ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { mascararCnpj, mascararCpf } from "@/lib/documentos";
import { mascararData } from "@/lib/datas";

/*
 * Campo com máscara de digitação e teclado numérico no celular.
 * O tipo é uma string (não uma função) para poder ser usado a partir de Server Components.
 */

const MASCARAS = {
  cpf: { aplicar: mascararCpf, placeholder: "000.000.000-00", tamanho: 14 },
  data: { aplicar: mascararData, placeholder: "dd/mm/aaaa", tamanho: 10 },
  cnpj: { aplicar: mascararCnpj, placeholder: "00.000.000/0000-00", tamanho: 18 },
} as const;

export interface CampoMascaradoProps extends Omit<ComponentProps<typeof Input>, "type" | "inputMode"> {
  mascara: keyof typeof MASCARAS;
}

export function CampoMascarado({ mascara, onChange, placeholder, ...props }: CampoMascaradoProps) {
  const m = MASCARAS[mascara];

  function aoDigitar(e: ChangeEvent<HTMLInputElement>) {
    e.target.value = m.aplicar(e.target.value);
    onChange?.(e);
  }

  return (
    <Input
      type="text"
      inputMode="numeric"
      autoComplete="off"
      maxLength={m.tamanho}
      placeholder={placeholder ?? m.placeholder}
      onChange={aoDigitar}
      {...props}
    />
  );
}
