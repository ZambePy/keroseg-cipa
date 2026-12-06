"use server";

import { redirect } from "next/navigation";
import type { Papel } from "@/lib/dados/tipos";
import { entrarDemo, sairDemo } from "@/lib/sessao";
import { esquemaEmail } from "@/lib/validacao";

export interface EstadoLogin {
  enviado?: string;
  erro?: string;
}

/**
 * Link mágico por e-mail. Na Fase 3 chama supabase.auth.signInWithOtp;
 * na demonstração só valida o e-mail e mostra a tela "confira seu e-mail".
 */
export async function pedirLinkMagico(_anterior: EstadoLogin, dados: FormData): Promise<EstadoLogin> {
  const parse = esquemaEmail.safeParse({ email: String(dados.get("email") ?? "") });
  if (!parse.success) return { erro: parse.error.issues[0]?.message ?? "Confira o e-mail." };
  return { enviado: parse.data.email };
}

/** Só caminhos internos; nunca redireciona para outro site. */
function destinoSeguro(voltar: string | null, papel: Papel): string {
  const padrao = papel === "keroseg" ? "/admin" : "/painel";
  if (!voltar || !voltar.startsWith("/") || voltar.startsWith("//")) return padrao;
  const permitido = papel === "keroseg" ? "/admin" : "/painel";
  return voltar.startsWith(permitido) ? voltar : padrao;
}

export async function entrarComoDemo(papel: Papel, voltar: string | null): Promise<void> {
  await entrarDemo(papel);
  redirect(destinoSeguro(voltar, papel));
}

export async function sair(): Promise<void> {
  await sairDemo();
  redirect("/entrar");
}
