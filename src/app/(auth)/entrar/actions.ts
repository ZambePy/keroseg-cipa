"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { usaBanco } from "@/lib/dados/modo";
import type { Papel } from "@/lib/dados/tipos";
import { destinoSeguro } from "@/lib/destino";
import { entrarDemo, sairDemo } from "@/lib/sessao";
import { clienteServidor } from "@/lib/supabase/servidor";
import { esquemaEmail } from "@/lib/validacao";

export interface EstadoLogin {
  enviado?: string;
  /** Na demonstração nenhum e-mail sai; a tela avisa. */
  demo?: boolean;
  erro?: string;
}

/** Endereço público do app, para o link do e-mail voltar ao lugar certo. Em desenvolvimento vale o do próprio pedido. */
async function enderecoDoApp(): Promise<string> {
  const fixo = process.env.NEXT_PUBLIC_APP_URL;
  if (fixo && !fixo.includes("localhost")) return fixo.replace(/\/+$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  return `${h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")}://${host}`;
}

/**
 * Link mágico por e-mail. Só entra quem já tem conta (criada ou convidada pela KeroSeg):
 * ninguém se cadastra sozinho. A resposta é a mesma para e-mail que existe e que não existe.
 */
export async function pedirLinkMagico(voltar: string | null, _anterior: EstadoLogin, dados: FormData): Promise<EstadoLogin> {
  const parse = esquemaEmail.safeParse({ email: String(dados.get("email") ?? "") });
  if (!parse.success) return { erro: parse.error.issues[0]?.message ?? "Confira o e-mail." };
  if (!usaBanco()) return { enviado: parse.data.email, demo: true };

  const destino = new URL("/auth/confirmar", await enderecoDoApp());
  if (voltar) destino.searchParams.set("voltar", voltar);
  const supa = await clienteServidor();
  const { error } = await supa.auth.signInWithOtp({
    email: parse.data.email,
    options: { shouldCreateUser: false, emailRedirectTo: destino.toString() },
  });
  // E-mail sem conta: o Supabase recusa, e a tela responde igual, para não revelar quem tem acesso.
  if (!error || error.code === "otp_disabled" || error.code === "user_not_found") return { enviado: parse.data.email };
  if (error.status === 429) return { erro: "Muitos pedidos seguidos. Espere alguns minutos e tente de novo." };
  console.error("[login] o Supabase não enviou o link:", error.status ?? "sem resposta", error.code ?? "", error.message);
  return { erro: `Não foi possível enviar o e-mail agora (${error.code ?? error.status ?? "sem resposta do servidor"}). Tente de novo em instantes.` };
}

export async function entrarComoDemo(papel: Papel, voltar: string | null): Promise<void> {
  if (usaBanco()) redirect("/entrar");
  await entrarDemo(papel);
  redirect(destinoSeguro(voltar, papel));
}

export async function sair(): Promise<void> {
  if (usaBanco()) {
    const supa = await clienteServidor();
    await supa.auth.signOut();
  } else {
    await sairDemo();
  }
  redirect("/entrar");
}
