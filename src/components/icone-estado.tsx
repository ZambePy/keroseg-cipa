import type { LucideIcon } from "lucide-react";
import { Clock3, Trophy, Vote } from "lucide-react";
import { cn } from "@/lib/utils";
import type { StatusEleicao } from "@/lib/eleicao";

/*
 * Ícone de traço dentro de um círculo claro, como na apresentação da KeroSeg.
 * Relógio = agendada, urna = aberta, troféu = resultado.
 */

const POR_STATUS: Record<StatusEleicao, { Icone: LucideIcon; cor: string }> = {
  agendada: { Icone: Clock3, cor: "text-warning-text" },
  aberta: { Icone: Vote, cor: "text-primary" },
  encerrada: { Icone: Trophy, cor: "text-success" },
};

export interface IconeCirculoProps {
  Icone: LucideIcon;
  tamanho?: "md" | "lg";
  className?: string;
}

export function IconeCirculo({ Icone, tamanho = "md", className }: IconeCirculoProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-full bg-surface text-primary shadow-card dark:ring-1 dark:ring-border",
        tamanho === "lg" ? "size-16 [&_svg]:size-7" : "size-11 [&_svg]:size-5",
        className,
      )}
    >
      <Icone strokeWidth={1.75} />
    </span>
  );
}

export function IconeEstado({ status, tamanho, className }: { status: StatusEleicao; tamanho?: "md" | "lg"; className?: string }) {
  const { Icone, cor } = POR_STATUS[status];
  return <IconeCirculo Icone={Icone} tamanho={tamanho} className={cn(cor, className)} />;
}
