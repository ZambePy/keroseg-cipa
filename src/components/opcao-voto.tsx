"use client";

import { Check } from "lucide-react";
import { RadioGroupIndicator, RadioGroupItem } from "@/components/ui/radio-group";
import { cn, iniciais } from "@/lib/utils";

/*
 * Cartão de uma opção da cédula. Avatar de iniciais, apelido em destaque (24 px),
 * nome completo e setor em 14 px. Selecionado: borda e fundo azul claro + check.
 * Alvo de toque bem maior que 48 px. Deve ficar dentro de um <RadioGroup>.
 */

export type OpcaoVotoProps = (
  | { tipo: "candidato"; valor: string; apelido: string; nome: string; setor: string }
  | { tipo: "branco"; valor: string }
) & {
  /** Versão menor, para o celular de demonstração da página inicial. */
  compacto?: boolean;
};

export function OpcaoVoto(props: OpcaoVotoProps) {
  const branco = props.tipo === "branco";
  const compacto = props.compacto ?? false;
  const titulo = branco ? "Votar em branco" : props.apelido;

  return (
    <RadioGroupItem
      value={props.valor}
      aria-label={branco ? "Votar em branco" : `${props.apelido}, ${props.nome}, ${props.setor}`}
      className={cn(
        "pressable group relative flex w-full items-center rounded-2xl border-2 bg-surface text-left",
        compacto ? "min-h-[62px] gap-3 p-3" : "min-h-20 gap-4 p-4",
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
          "grid shrink-0 place-items-center rounded-full font-display font-bold",
          compacto ? "size-9 text-xs" : "size-12 text-base",
          branco
            ? "border-2 border-dashed border-input text-muted"
            : "bg-brand text-brand-foreground group-data-[state=checked]:bg-primary group-data-[state=checked]:text-primary-foreground",
        )}
      >
        {branco ? "–" : iniciais(props.nome)}
      </span>

      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className={cn("font-display font-semibold leading-tight", branco ? (compacto ? "text-sm" : "text-lg") : compacto ? "text-base" : "text-2xl")}>
          {titulo}
        </span>
        {branco ? (
          <span className={cn("text-muted", compacto ? "text-xs" : "text-sm")}>Não escolher nenhum candidato</span>
        ) : (
          <>
            <span className={cn("truncate text-foreground", compacto ? "text-xs" : "text-sm")}>{props.nome}</span>
            {compacto ? null : <span className="text-sm text-muted">{props.setor}</span>}
          </>
        )}
      </span>

      {/* Marcador: círculo vazio; quando escolhido, círculo cheio com check que aparece em 160 ms. */}
      <span
        aria-hidden
        className={cn(
          "grid shrink-0 place-items-center rounded-full border-2 border-input group-data-[state=checked]:border-primary group-data-[state=checked]:bg-primary",
          compacto ? "size-6" : "size-7",
        )}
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
