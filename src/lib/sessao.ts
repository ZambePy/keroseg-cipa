import "server-only";
import { createHash } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { usaBanco } from "@/lib/dados/modo";
import type { Papel } from "@/lib/dados/tipos";
import { clienteAdmin } from "@/lib/supabase/admin";
import { clienteServidor } from "@/lib/supabase/servidor";
import { urlImagem } from "@/lib/arquivos";

/*
 * Quem está logado no painel (RH ou KeroSeg) e a sessão do eleitor.
 * Com o banco ligado, o login é o do Supabase Auth e o papel vem da tabela perfis.
 * Sem o banco, vale o cookie de papel da demonstração.
 * A sessão do eleitor é um cookie httpOnly com o ID de uso único, com escopo no caminho da eleição.
 */

export const COOKIE_PAPEL = "keroseg-demo-papel";
const COOKIE_VOTO = "keroseg-sessao-voto";

export interface SessaoPainel {
  papel: Papel;
  empresaId: string | null;
  nome: string;
  email: string;
  /** Id do usuário no Supabase Auth; nulo na demonstração. Vai para a auditoria. */
  userId: string | null;
  /** Foto do perfil, quando a pessoa enviou uma. */
  fotoUrl?: string | null;
}

const DEMO: Record<Papel, SessaoPainel> = {
  keroseg: { papel: "keroseg", empresaId: null, nome: "Tales Almeida", email: "tales@keroseg.com.br", userId: null },
  rh: { papel: "rh", empresaId: "e1", nome: "Maria Aparecida Santos", email: "rh@boavista.ind.br", userId: null },
};

/** Uma leitura por pedido: o layout e a página chamam, o Supabase é consultado uma vez. */
export const lerSessaoPainel = cache(async (): Promise<SessaoPainel | null> => {
  if (usaBanco()) return sessaoDoBanco();
  const jar = await cookies();
  const papel = jar.get(COOKIE_PAPEL)?.value;
  return papel === "keroseg" || papel === "rh" ? DEMO[papel] : null;
});

/** Login real: confere a sessão no Supabase Auth e busca o papel em perfis. Sem perfil, não entra. */
async function sessaoDoBanco(): Promise<SessaoPainel | null> {
  const supa = await clienteServidor();
  const { data } = await supa.auth.getUser();
  const usuario = data.user;
  if (!usuario) return null;
  const { data: perfil } = await clienteAdmin().from("perfis").select("papel, empresa_id, nome, foto_path").eq("user_id", usuario.id).maybeSingle();
  if (!perfil || (perfil.papel !== "keroseg" && perfil.papel !== "rh")) return null;
  const email = usuario.email ?? "";
  return { papel: perfil.papel, empresaId: perfil.empresa_id, nome: perfil.nome?.trim() || email.split("@")[0] || "Usuário", email, userId: usuario.id, fotoUrl: urlImagem(perfil.foto_path) };
}

export async function entrarDemo(papel: Papel): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE_PAPEL, papel, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" });
}

export async function sairDemo(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE_PAPEL);
}

export function nomeCookieVoto(token: string): string {
  return `${COOKIE_VOTO}-${token}`;
}

export async function guardarSessaoVoto(token: string, sessaoId: string, expiraEm: string): Promise<void> {
  const jar = await cookies();
  jar.set(nomeCookieVoto(token), sessaoId, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: `/v/${token}`,
    expires: new Date(expiraEm),
  });
}

export async function lerSessaoVoto(token: string): Promise<string | null> {
  const jar = await cookies();
  return jar.get(nomeCookieVoto(token))?.value ?? null;
}

export async function limparSessaoVoto(token: string): Promise<void> {
  const jar = await cookies();
  jar.set(nomeCookieVoto(token), "", { path: `/v/${token}`, maxAge: 0 });
}

/** Hash do IP para o limite de tentativas; nunca guarda o IP em texto. */
export async function ipHash(): Promise<string> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  return createHash("sha256").update(ip).digest("hex").slice(0, 32);
}
