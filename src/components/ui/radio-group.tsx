"use client";

import type { ComponentProps } from "react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

/*
 * Grupo de opções (Radix): setas do teclado, um item focável por vez, papel radiogroup.
 * A cédula usa este grupo com itens em forma de cartão (components/opcao-voto.tsx).
 */
export function RadioGroup({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn("grid gap-3", className)} {...props} />;
}

export function RadioGroupItem({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return <RadioGroupPrimitive.Item data-slot="radio-group-item" className={cn(className)} {...props} />;
}

export const RadioGroupIndicator = RadioGroupPrimitive.Indicator;
