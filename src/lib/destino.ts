import type { Papel } from "@/lib/dados/tipos";

/** Para onde ir depois do login. Só caminhos internos da área do próprio papel; nunca outro site. */
export function destinoSeguro(voltar: string | null | undefined, papel: Papel): string {
  const area = papel === "keroseg" ? "/admin" : "/painel";
  if (!voltar || !voltar.startsWith("/") || voltar.startsWith("//") || voltar.includes("\\")) return area;
  return voltar === area || voltar.startsWith(`${area}/`) ? voltar : area;
}
