"use server";

import { revalidatePath } from "next/cache";
import { iniciarVotacao, registrarVoto, sessaoValida } from "@/lib/dados";
import type { ErroVoto } from "@/lib/dados/tipos";
import { guardarSessaoVoto, ipHash, lerSessaoVoto, limparSessaoVoto } from "@/lib/sessao";
import { esquemaEntradaEleitor, esquemaEscolha } from "@/lib/validacao";


export interface EstadoEntrada {
  erros?: { cpf?: string; nascimento?: string; geral?: ErroVoto };
}


export async function entrarParaVotar(token: string, _anterior: EstadoEntrada, dados: FormData): Promise<EstadoEntrada> {
  const parse = esquemaEntradaEleitor.safeParse({
    cpf: String(dados.get("cpf") ?? ""),
    nascimento: String(dados.get("nascimento") ?? ""),
  });
  if (!parse.success) {
    const campos = parse.error.flatten().fieldErrors;
    return { erros: { cpf: campos.cpf?.[0], nascimento: campos.nascimento?.[0] } };
  }
  const r = await iniciarVotacao(token, parse.data.cpf, parse.data.nascimento, await ipHash());
  if (!r.ok) return { erros: { geral: r.erro } };
  await guardarSessaoVoto(token, r.dados.sessaoId, r.dados.expiraEm);
  revalidatePath(`/v/${token}`);
  return {};
}

export type EstadoVoto = { comprovante?: string; erro?: ErroVoto };

export async function confirmarVoto(token: string, _anterior: EstadoVoto, dados: FormData): Promise<EstadoVoto> {
  const parse = esquemaEscolha.safeParse({ escolha: String(dados.get("escolha") ?? "") });
  if (!parse.success) return { erro: "candidato_invalido" };
  const sessaoId = await lerSessaoVoto(token);
  if (!sessaoId || !(await sessaoValida(sessaoId))) return { erro: "sessao_invalida" };
  const r = await registrarVoto(sessaoId, parse.data.escolha === "branco" ? null : parse.data.escolha);
  if (!r.ok) return { erro: r.erro };
  // Não mexe em cookie nem revalida aqui: qualquer um dos dois faria a página
  // re-renderizar e perder a tela "Voto registrado", que vive no estado do cliente.
  // A sessão já foi consumida no servidor; ao recarregar, a página volta para a entrada.
  return { comprovante: r.dados.comprovante };
}

export async function sairDaVotacao(token: string): Promise<void> {
  await limparSessaoVoto(token);
  revalidatePath(`/v/${token}`);
}
