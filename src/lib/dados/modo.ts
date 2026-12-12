/*
 * De onde vêm os dados. Com as três variáveis do Supabase no ambiente, o app usa o banco;
 * sem elas, usa os dados de demonstração em memória (mock.ts).
 */
export function usaBanco(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.CPF_HMAC_SECRET);
}
