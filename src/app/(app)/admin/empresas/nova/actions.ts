"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { esquemaEmpresa, type CampoEmpresa } from "@/lib/cadastro/empresa";
import { criarEmpresa } from "@/lib/dados";
import { lerSessaoPainel } from "@/lib/sessao";

export interface EstadoEmpresa {
  erros?: Partial<Record<CampoEmpresa | "geral", string>>;
  /** O que a pessoa digitou, para o formulário não esvaziar quando há erro. */
  valores?: Partial<Record<CampoEmpresa, string>>;
}

const CAMPOS: CampoEmpresa[] = ["razaoSocial", "nomeFantasia", "cnpj", "cidade", "uf", "emailRh"];

/** Só a KeroSeg cadastra empresa. */
export async function cadastrarEmpresa(_anterior: EstadoEmpresa, dados: FormData): Promise<EstadoEmpresa> {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "keroseg") return { erros: { geral: "Sem permissão." } };

  const valores = Object.fromEntries(CAMPOS.map((c) => [c, String(dados.get(c) ?? "")])) as Record<CampoEmpresa, string>;
  const parse = esquemaEmpresa.safeParse(valores);
  if (!parse.success) {
    const campos = parse.error.flatten().fieldErrors;
    return { valores, erros: Object.fromEntries(CAMPOS.map((c) => [c, campos[c]?.[0]]).filter(([, e]) => e)) };
  }

  const r = await criarEmpresa(parse.data, sessao.userId);
  if (!r.ok) {
    return r.erro === "cnpj_duplicado"
      ? { valores, erros: { cnpj: "Já existe uma empresa com esse CNPJ." } }
      : { valores, erros: { geral: "Na demonstração o cadastro não é guardado. Ligue o banco para cadastrar." } };
  }
  revalidatePath("/admin");
  redirect(`/admin/empresas/${r.id}`);
}
