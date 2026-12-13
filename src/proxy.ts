import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/*
 * Protege a área logada: /painel é do RH, /admin é da KeroSeg.
 * Com o banco ligado, confere a sessão do Supabase (e a renova) e o papel em perfis.
 * Sem o banco (demonstração), confere só o cookie de papel.
 * A regra de "RH não vê outra empresa" fica no banco e em src/lib/painel-rh.ts, não aqui.
 */
const COOKIE_PAPEL = "keroseg-demo-papel";

type Papel = "rh" | "keroseg";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Link do e-mail que voltou para a página inicial (endereço de retorno fora da lista do
  // Supabase): leva o código para a rota que troca por sessão.
  if (pathname === "/") {
    if (!req.nextUrl.searchParams.has("code")) return NextResponse.next();
    const confirma = req.nextUrl.clone();
    confirma.pathname = "/auth/confirmar";
    return NextResponse.redirect(confirma);
  }

  const precisa: Papel | null = pathname.startsWith("/painel") ? "rh" : pathname.startsWith("/admin") ? "keroseg" : null;
  if (!precisa) return NextResponse.next();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const servico = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const usaBanco = Boolean(url && servico && process.env.CPF_HMAC_SECRET);

  let resposta = NextResponse.next({ request: req });
  let papel: Papel | null = null;

  if (usaBanco) {
    const supa = createServerClient(url!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "", {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (lista) => {
          for (const { name, value } of lista) req.cookies.set(name, value);
          resposta = NextResponse.next({ request: req });
          for (const { name, value, options } of lista) resposta.cookies.set(name, value, options);
        },
      },
    });
    const { data } = await supa.auth.getUser();
    if (data.user) papel = await papelDe(url!, servico!, data.user.id);
  } else {
    const cookie = req.cookies.get(COOKIE_PAPEL)?.value;
    papel = cookie === "rh" || cookie === "keroseg" ? cookie : null;
  }

  if (papel === precisa) return resposta;

  const destino = req.nextUrl.clone();
  if (papel) {
    destino.pathname = papel === "keroseg" ? "/admin" : "/painel";
    destino.search = "";
  } else {
    destino.pathname = "/entrar";
    destino.search = "";
    destino.searchParams.set("voltar", pathname);
  }
  const redireciona = NextResponse.redirect(destino);
  // Leva junto a sessão renovada, se o Supabase trocou os cookies neste pedido.
  for (const c of resposta.cookies.getAll()) redireciona.cookies.set(c);
  return redireciona;
}

async function papelDe(url: string, servico: string, userId: string): Promise<Papel | null> {
  const r = await fetch(`${url}/rest/v1/perfis?select=papel&user_id=eq.${encodeURIComponent(userId)}`, {
    headers: { apikey: servico, Authorization: `Bearer ${servico}` },
    cache: "no-store",
  });
  if (!r.ok) return null;
  const [linha] = (await r.json()) as Array<{ papel: string }>;
  return linha?.papel === "rh" || linha?.papel === "keroseg" ? linha.papel : null;
}

export const config = {
  matcher: ["/", "/painel/:path*", "/admin/:path*"],
};
