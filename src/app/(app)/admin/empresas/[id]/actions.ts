"use server";

import { revalidatePath } from "next/cache";
import { definirPeriodo, eleicaoDaEmpresa, periodo } from "@/lib/dados";
import { deInputLocal } from "@/lib/formatar";
import { lerSessaoPainel } from "@/lib/sessao";
import { esquemaPeriodo } from "@/lib/validacao";

export interface EstadoPeriodo {
  erros?: { inicio?: string; fim?: string; geral?: string };
  salvo?: boolean;
}

/** Só a KeroSeg define o período. Trava depois que a votação começa. */
export async function salvarPeriodo(empresaId: string, _anterior: EstadoPeriodo, dados: FormData): Promise<EstadoPeriodo> {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "keroseg") return { erros: { geral: "Sem permissão." } };

  const el = await eleicaoDaEmpresa(empresaId);
  if (!el) return { erros: { geral: "Eleição não encontrada." } };
  if (periodo(el) !== "agendada") return { erros: { geral: "A votação já começou: o período não pode mais mudar." } };

  const parse = esquemaPeriodo.safeParse({ inicio: String(dados.get("inicio") ?? ""), fim: String(dados.get("fim") ?? "") });
  if (!parse.success) {
    const campos = parse.error.flatten().fieldErrors;
    return { erros: { inicio: campos.inicio?.[0], fim: campos.fim?.[0] } };
  }
  const r = await definirPeriodo(el.id, deInputLocal(parse.data.inicio), deInputLocal(parse.data.fim));
  if (!r.ok) return { erros: { geral: r.erro } };
  revalidatePath(`/admin/empresas/${empresaId}`);
  revalidatePath("/admin");
  return { salvo: true };
}
