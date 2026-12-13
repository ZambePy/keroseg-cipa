"use server";

import { revalidatePath } from "next/cache";
import { assinarCertificado, entrar, enviarProva, registrarPresenca, type ErroTreino } from "@/lib/treinamentos";
import { guardarSessaoTreino, lerSessaoTreino, limparSessaoTreino } from "@/lib/treinamentos/sessao";
import { esquemaEntradaEleitor } from "@/lib/validacao";

export interface EstadoEntradaTreino {
  erros?: { cpf?: string; nascimento?: string; geral?: ErroTreino };
}

export async function entrarNoTreinamento(token: string, _anterior: EstadoEntradaTreino, dados: FormData): Promise<EstadoEntradaTreino> {
  const parse = esquemaEntradaEleitor.safeParse({ cpf: String(dados.get("cpf") ?? ""), nascimento: String(dados.get("nascimento") ?? "") });
  if (!parse.success) {
    const campos = parse.error.flatten().fieldErrors;
    return { erros: { cpf: campos.cpf?.[0], nascimento: campos.nascimento?.[0] } };
  }
  const r = entrar(token, parse.data.cpf, parse.data.nascimento);
  if (!r.ok) return { erros: { geral: r.erro } };
  await guardarSessaoTreino(token, r.dados.sessaoId, r.dados.expiraEm);
  revalidatePath(`/t/${token}`);
  return {};
}

export interface EstadoPasso {
  erro?: ErroTreino;
}

export async function marcarPresenca(token: string): Promise<EstadoPasso> {
  const sessao = await lerSessaoTreino(token);
  const r = sessao ? registrarPresenca(sessao) : ({ ok: false, erro: "sessao_invalida" } as const);
  revalidatePath(`/t/${token}`);
  return r.ok ? {} : { erro: r.erro };
}

export async function enviarAvaliacao(token: string, _anterior: EstadoPasso, dados: FormData): Promise<EstadoPasso> {
  const sessao = await lerSessaoTreino(token);
  if (!sessao) return { erro: "sessao_invalida" };
  const respostas: number[] = [];
  for (let i = 0; i < 50 && dados.has(`q${i}`); i++) respostas.push(Number(dados.get(`q${i}`)));
  const r = enviarProva(sessao, respostas);
  revalidatePath(`/t/${token}`);
  return r.ok ? {} : { erro: r.erro };
}

export async function assinar(token: string): Promise<EstadoPasso> {
  const sessao = await lerSessaoTreino(token);
  const r = sessao ? assinarCertificado(sessao) : ({ ok: false, erro: "sessao_invalida" } as const);
  revalidatePath(`/t/${token}`);
  return r.ok ? {} : { erro: r.erro };
}

export async function sairDoTreinamento(token: string): Promise<void> {
  await limparSessaoTreino(token);
  revalidatePath(`/t/${token}`);
}
