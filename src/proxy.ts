import { NextResponse, type NextRequest } from "next/server";

/*
 * Protege a área logada. Na demonstração confere só o cookie de papel;
 * na Fase 3 passa a validar a sessão do Supabase (@supabase/ssr).
 * A regra de "RH não vê outra empresa" fica no banco (RLS), não aqui.
 */
const COOKIE_PAPEL = "keroseg-demo-papel";

export function proxy(req: NextRequest) {
  const papel = req.cookies.get(COOKIE_PAPEL)?.value;
  const { pathname } = req.nextUrl;

  const precisa = pathname.startsWith("/painel") ? "rh" : pathname.startsWith("/admin") ? "keroseg" : null;
  if (!precisa) return NextResponse.next();

  if (!papel) {
    const url = req.nextUrl.clone();
    url.pathname = "/entrar";
    url.searchParams.set("voltar", pathname);
    return NextResponse.redirect(url);
  }
  if (papel !== precisa) {
    const url = req.nextUrl.clone();
    url.pathname = papel === "keroseg" ? "/admin" : "/painel";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/painel/:path*", "/admin/:path*"],
};
