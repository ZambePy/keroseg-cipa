import "server-only";
import { createHash } from "node:crypto";
import { cookies, headers } from "next/headers";
import { uuidDe } from "@/lib/dados/ids";
import { usaBanco } from "@/lib/dados/modo";
import type { Papel } from "@/lib/dados/tipos";

/*
 * Sessões da demonstração. Na Fase 3 o papel passa a vir do Supabase Auth
 * (tabela perfis), e o cookie de papel deixa de existir.
 * A sessão do eleitor já segue o desenho final: cookie httpOnly com o ID
 * de uso único, com escopo no caminho da eleição.
 */

export const COOKIE_PAPEL = "keroseg-demo-papel";
const COOKIE_VOTO = "keroseg-sessao-voto";

export interface SessaoPainel {
  papel: Papel;
  empresaId: string | null;
  nome: string;
  email: string;
}

const DEMO: Record<Papel, SessaoPainel> = {
  keroseg: { papel: "keroseg", empresaId: null, nome: "Tales Almeida", email: "tales@keroseg.com.br" },
  rh: { papel: "rh", empresaId: "e1", nome: "Maria Aparecida Santos", email: "rh@boavista.ind.br" },
};

export async function lerSessaoPainel(): Promise<SessaoPainel | null> {
  const jar = await cookies();
  const papel = jar.get(COOKIE_PAPEL)?.value;
  if (papel !== "keroseg" && papel !== "rh") return null;
  const sessao = DEMO[papel];
  // No banco, a empresa de demonstração tem o UUID gerado pelo seed. Some na Fase 3, com o login real.
  return usaBanco() && sessao.empresaId ? { ...sessao, empresaId: uuidDe(sessao.empresaId) } : sessao;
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
