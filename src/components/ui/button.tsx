import type { ComponentProps } from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * Botão da KeroSeg (base shadcn, customizado).
 * - primary: ação principal (azul KeroSeg)
 * - confirm: confirmar voto (verde dos títulos)
 * - secondary: ação secundária em superfície
 * - ghost: ação discreta ("Cancelar", "Sair")
 * - danger: ação destrutiva
 * Tamanhos: md 44 px (painéis), lg 48 px (votação), xl 56 px (botão fixo da cédula).
 */
export const buttonVariants = cva(
  [
    "pressable inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg",
    "font-semibold select-none",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  ],
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover",
        confirm: "bg-success text-success-foreground shadow-sm hover:bg-success-hover",
        secondary:
          "border border-border bg-surface text-foreground shadow-sm hover:border-input hover:bg-surface-sunken",
        ghost: "text-primary hover:bg-primary-soft",
        danger: "bg-danger text-danger-foreground shadow-sm hover:opacity-90",
      },
      size: {
        sm: "h-9 px-3 text-sm",
        md: "h-11 px-4 text-base",
        lg: "h-12 px-5 text-base",
        xl: "h-14 px-6 text-lg",
        icon: "size-11",
      },
      block: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: { variant: "primary", size: "md", block: false },
  },
);

export interface ButtonProps extends ComponentProps<"button">, VariantProps<typeof buttonVariants> {
  /** Renderiza o filho (ex.: <Link>) com o visual do botão. */
  asChild?: boolean;
  /** Mostra o indicador de carregamento e bloqueia novos cliques. */
  carregando?: boolean;
}

export function Button({
  className,
  variant,
  size,
  block,
  asChild = false,
  carregando = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size, block }), className);

  if (asChild) {
    return (
      <Slot.Root data-slot="button" className={classes} {...props}>
        {children}
      </Slot.Root>
    );
  }

  return (
    <button
      data-slot="button"
      className={classes}
      disabled={disabled || carregando}
      aria-busy={carregando || undefined}
      {...props}
    >
      {carregando ? <LoaderCircle aria-hidden className="animate-spin" strokeWidth={2} /> : null}
      {children}
    </button>
  );
}
