import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./tipos-banco";

/*
 * Cliente do Supabase com a sessão de quem está logado (RH ou KeroSeg), guardada em cookies.
 * Usa a chave pública: o que ele alcança é decidido pela RLS do banco.
 * Só serve para o login. Os dados da eleição passam por src/lib/dados.
 */
export async function clienteServidor() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !chave) throw new Error("Faltam NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no ambiente.");
  const jar = await cookies();
  return createServerClient<Database>(url, chave, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (lista) => {
        try {
          for (const { name, value, options } of lista) jar.set(name, value, options);
        } catch {
          // Em página (Server Component) não dá para gravar cookie; quem renova a sessão é o proxy.
        }
      },
    },
  });
}
