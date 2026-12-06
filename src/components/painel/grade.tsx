import { Children, cloneElement, isValidElement, type ComponentProps, type CSSProperties, type ReactElement } from "react";
import { cn } from "@/lib/utils";

/*
 * Grid "bento" de 12 colunas com a entrada orquestrada: cada filho direto
 * recebe a classe `entra` e um --i em sequência, e entra com um atraso curto.
 * Uma entrada por tela, nunca por rolagem.
 */
export function Grade({ className, children, ...props }: ComponentProps<"div">) {
  let i = 0;
  return (
    <div className={cn("grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-6 xl:grid-cols-12", className)} {...props}>
      {Children.map(children, (filho) => {
        if (!isValidElement(filho)) return filho;
        const el = filho as ReactElement<{ className?: string; style?: CSSProperties }>;
        const indice = i++;
        return cloneElement(el, {
          className: cn(el.props.className, "entra"),
          style: { ...el.props.style, "--i": indice } as CSSProperties,
        });
      })}
    </div>
  );
}

export const SPAN = {
  terco: "md:col-span-3 xl:col-span-4",
  metade: "md:col-span-3 xl:col-span-6",
  doisTercos: "md:col-span-6 xl:col-span-8",
  cheio: "md:col-span-6 xl:col-span-12",
} as const;
