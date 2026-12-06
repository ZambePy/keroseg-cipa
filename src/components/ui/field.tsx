import type { ComponentProps } from "react";
import { CircleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * Estrutura de campo de formulário: rótulo, campo, dica e erro.
 * O erro fica numa região aria-live para ser anunciado ao leitor de tela.
 * Na Fase 2 os formulários usam React Hook Form + Zod em cima destes blocos.
 */

export function Field({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="field" className={cn("grid gap-2", className)} {...props} />;
}

export function FieldHint({ className, ...props }: ComponentProps<"p">) {
  return <p data-slot="field-hint" className={cn("text-sm text-muted", className)} {...props} />;
}

export function FieldError({ className, children, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="field-error"
      aria-live="polite"
      className={cn(
        "flex min-h-5 items-start gap-1.5 text-sm font-medium text-danger empty:hidden",
        className,
      )}
      {...props}
    >
      {children ? (
        <>
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
          <span>{children}</span>
        </>
      ) : null}
    </p>
  );
}
