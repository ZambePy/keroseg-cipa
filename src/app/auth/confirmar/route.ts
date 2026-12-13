import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { usaBanco } from "@/lib/dados/modo";
import { destinoSeguro } from "@/lib/destino";
import { clienteAdmin } from "@/lib/supabase/admin";
import { clienteServidor } from "@/lib/supabase/servidor";

const TIPOS: EmailOtpType[] = ["magiclink", "email", "invite", "signup", "recovery"];

/*
 * Chegada do link do e-mail (login ou convite do RH). Troca o código pela sessão,
 * confere se a conta tem perfil e manda para a área certa. Aceita os dois formatos
 * do Supabase: ?code= (padrão) e ?token_hash=&type= (modelo de e-mail próprio).
 */
export async function GET(req: NextRequest) {
  const para = (caminho: string) => NextResponse.redirect(new URL(caminho, req.nextUrl.origin));
  if (!usaBanco()) return para("/entrar");

  const sp = req.nextUrl.searchParams;
  const codigo = sp.get("code");
  const hash = sp.get("token_hash");
  const tipo = sp.get("type") as EmailOtpType | null;
  const supa = await clienteServidor();

  const { error } = codigo
    ? await supa.auth.exchangeCodeForSession(codigo)
    : hash && tipo && TIPOS.includes(tipo)
      ? await supa.auth.verifyOtp({ type: tipo, token_hash: hash })
      : { error: new Error("link sem código") };
  if (error) return para("/entrar?erro=link");

  const { data } = await supa.auth.getUser();
  const perfil = data.user
    ? (await clienteAdmin().from("perfis").select("papel").eq("user_id", data.user.id).maybeSingle()).data
    : null;
  if (!perfil || (perfil.papel !== "keroseg" && perfil.papel !== "rh")) {
    await supa.auth.signOut();
    return para("/entrar?erro=sem-acesso");
  }
  return para(destinoSeguro(sp.get("voltar"), perfil.papel));
}
