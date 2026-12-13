import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./tipos-banco";

/*
 * Cliente com a chave de serviço: passa por cima da RLS. Só no servidor, só para o que
 * o usuário logado não pode fazer sozinho (ler o próprio perfil no login, convidar o RH).
 * Nunca importar em componente de cliente.
 */
export function clienteAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !chave) throw new Error("Faltam NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no ambiente.");
  return createClient<Database>(url, chave, { auth: { persistSession: false, autoRefreshToken: false } });
}
