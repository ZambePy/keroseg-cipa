import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Campo de texto. Altura 48 px (alvo de toque da votação), corpo 16 px (não dá zoom no iOS). */
export function Input({ className, type = "text", ...props }: ComponentProps<"input">) {
  return (
    <input
      data-slot="input"
      type={type}
      className={cn(
        "h-12 w-full min-w-0 rounded-lg border border-input bg-surface px-3.5 text-base text-foreground",
        "tabular placeholder:text-muted/70",
        "transition-[border-color,box-shadow] duration-150 ease-out",
        "hover:border-muted",
        "focus-visible:border-primary focus-visible:shadow-[0_0_0_3px_var(--primary-soft)] focus-visible:outline-none",
        "aria-invalid:border-danger aria-invalid:focus-visible:shadow-[0_0_0_3px_var(--danger-soft)]",
        "disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}
