import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Bloco de carregamento. Pulsa devagar; sem brilho correndo. */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden
      className={cn("animate-pulse rounded-lg bg-surface-sunken", className)}
      {...props}
    />
  );
}
