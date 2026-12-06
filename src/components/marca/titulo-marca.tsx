import { cn } from "@/lib/utils";

/*
 * Título no padrão da apresentação: primeira linha azul-marinho, segunda verde,
 * caixa alta, extra-negrito, barrinha verde embaixo.
 * Uso: títulos de seção dos painéis e página inicial. NÃO usar na cédula.
 * Só para títulos curtos (até ~3 palavras por linha).
 */
export interface TituloMarcaProps {
  linha1: string;
  linha2: string;
  nivel?: "h1" | "h2";
  tamanho?: "md" | "lg";
  alinhamento?: "esquerda" | "centro";
  className?: string;
}

export function TituloMarca({
  linha1,
  linha2,
  nivel = "h2",
  tamanho = "md",
  alinhamento = "esquerda",
  className,
}: TituloMarcaProps) {
  const Tag = nivel;
  return (
    <div className={cn("grid gap-3", alinhamento === "centro" && "justify-items-center text-center", className)}>
      <Tag
        className={cn(
          "font-display font-extrabold uppercase tracking-[-0.01em] text-foreground",
          tamanho === "lg" ? "text-3xl sm:text-5xl" : "text-2xl sm:text-3xl",
        )}
      >
        <span className="block">{linha1}</span>
        <span className="block text-success dark:text-success-mark">{linha2}</span>
      </Tag>
      <span aria-hidden className="block h-1 w-14 rounded-full bg-success-mark" />
    </div>
  );
}
