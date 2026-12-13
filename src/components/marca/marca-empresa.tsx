import { cn, iniciais } from "@/lib/utils";

/*
 * A marca da empresa cliente: a logo dela, quando foi enviada, ou as iniciais no quadrado azul.
 * A logo fica sobre branco porque vem de fora: pode ser escura, clara ou um JPG sem transparência.
 * Ela mantém a proporção: uma logo larga ocupa mais largura, em vez de encolher dentro de um quadrado.
 */
export function MarcaEmpresa({ nome, logoUrl, grande, className }: { nome: string; logoUrl?: string | null; grande?: boolean; className?: string }) {
  if (logoUrl) {
    return (
      <span className={cn("flex shrink-0 items-center overflow-hidden rounded-xl bg-white", grande ? "h-14 max-w-44" : "h-11 max-w-32", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- imagem pequena, já reduzida no envio, servida pelo Storage */}
        <img src={logoUrl} alt={`Logo de ${nome}`} decoding="async" className="h-full w-auto max-w-full object-contain" />
      </span>
    );
  }
  return (
    <span aria-hidden className={cn("grid shrink-0 place-items-center rounded-xl bg-brand font-display text-sm font-bold text-brand-foreground", grande ? "size-14" : "size-11", className)}>
      {iniciais(nome)}
    </span>
  );
}
