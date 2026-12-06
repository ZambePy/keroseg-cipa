"use client";

import { Check } from "lucide-react";
import { RadioGroupIndicator, RadioGroupItem } from "@/components/ui/radio-group";
import { cn, iniciais } from "@/lib/utils";

/*
 * Cartão de uma opção da cédula. Avatar de iniciais, apelido em destaque (24 px),
 * nome completo e setor em 14 px. Selecionado: borda e fundo azul claro + check.
 * Alvo de toque bem maior que 48 px. Deve ficar dentro de um <RadioGroup>.
 */

export type OpcaoVotoProps =
  | { tipo: "candidato"; valor: string; apelido: string; nome: string; setor: string }
  | { tipo: "branco"; valor: string };

export function OpcaoVoto(props: OpcaoVotoProps) {
  const branco = props.tipo === "branco";
  const titulo = branco ? "Votar em branco" : props.apelido;

  return (
    <RadioGroupItem
      value={props.valor}
      aria-label={branco ? "Votar em branco" : `${props.apelido}, ${props.nome}, ${props.setor}`}
      className={cn(
        "pressable group relative flex min-h-20 w-full items-center gap-4 rounded-2xl border-2 bg-surface p-4 text-left",
        "border-border shadow-card",
        "hover:border-input",
        "data-[state=checked]:border-primary data-[state=checked]:bg-primary-soft",
        "focus-visible:outline-offset-4",
        branco && "border-dashed shadow-none",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "grid size-12 shrink-0 place-items-center rounded-full font-display text-base font-bold",
          branco
            ? "border-2 border-dashed border-input text-muted"
            : "bg-brand text-brand-foreground group-data-[state=checked]:bg-primary group-data-[state=checked]:text-primary-foreground",
        )}
      >
        {branco ? "–" : iniciais(props.nome)}
      </span>

      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className={cn("font-display font-semibold leading-tight", branco ? "text-lg" : "text-2xl")}>
          {titulo}
        </span>
        {branco ? (
          <span className="text-sm text-muted">Não escolher nenhum candidato</span>
        ) : (
          <>
            <span className="truncate text-sm text-foreground">{props.nome}</span>
            <span className="text-sm text-muted">{props.setor}</span>
          </>
        )}
      </span>

      {/* Marcador: círculo vazio; quando escolhido, círculo cheio com check que aparece em 160 ms. */}
      <span
        aria-hidden
        className="grid size-7 shrink-0 place-items-center rounded-full border-2 border-input group-data-[state=checked]:border-primary group-data-[state=checked]:bg-primary"
      >
        <RadioGroupIndicator forceMount className="grid place-items-center">
          <Check
            strokeWidth={3}
            className={cn(
              "size-4 text-primary-foreground transition-[opacity,transform] duration-150 ease-out",
              "scale-50 opacity-0 group-data-[state=checked]:scale-100 group-data-[state=checked]:opacity-100",
            )}
          />
        </RadioGroupIndicator>
      </span>
    </RadioGroupItem>
  );
}
