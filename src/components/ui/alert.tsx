import type { ComponentProps, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

/* Aviso em linha. Faixa de cor à esquerda, ícone e texto; nada de caixa colorida inteira. */
export const alertVariants = cva(
  "relative grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-lg border-l-4 px-4 py-3.5 text-base",
  {
    variants: {
      variant: {
        info: "border-l-primary bg-primary-soft text-foreground [&>svg]:text-primary",
        success: "border-l-success-mark bg-success-soft text-foreground [&>svg]:text-success",
        warning: "border-l-warning bg-warning-soft text-foreground [&>svg]:text-warning-text",
        danger: "border-l-danger bg-danger-soft text-foreground [&>svg]:text-danger",
      },
    },
    defaultVariants: { variant: "info" },
  },
);

const ICONES = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleAlert,
} as const;

export interface AlertProps extends Omit<ComponentProps<"div">, "title">, VariantProps<typeof alertVariants> {
  title?: ReactNode;
}

export function Alert({ className, variant = "info", title, children, ...props }: AlertProps) {
  const Icone = ICONES[variant ?? "info"];
  return (
    <div
      data-slot="alert"
      role={variant === "danger" || variant === "warning" ? "alert" : "status"}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      <Icone aria-hidden className="mt-0.5 size-5" strokeWidth={1.75} />
      <div className="grid gap-0.5">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className="text-muted [&_strong]:text-foreground">{children}</div> : null}
      </div>
    </div>
  );
}
