import { cn, iniciais } from "@/lib/utils";

/*
 * A marca da empresa cliente: a logo dela, quando foi enviada, ou as iniciais no quadrado azul.
 * A logo fica sobre um quadrado branco porque vem de fora: pode ser escura, clara ou um JPG sem transparência.
 */
export function MarcaEmpresa({ nome, logoUrl, className }: { nome: string; logoUrl?: string | null; className?: string }) {
  if (logoUrl) {
    return (
      <span className={cn("grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-white", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- imagem pequena, já reduzida no envio, servida pelo Storage */}
        <img src={logoUrl} alt={`Logo de ${nome}`} width={88} height={88} decoding="async" className="size-full object-contain" />
      </span>
    );
  }
  return (
    <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center rounded-xl bg-brand font-display text-sm font-bold text-brand-foreground", className)}>
      {iniciais(nome)}
    </span>
  );
}
