import { usaBanco } from "@/lib/dados/modo";

/**
 * Modo demonstração: os dados vêm do repositório em memória e as telas mostram
 * atalhos ("entrar como RH", eleitores de teste). Só desliga quando o banco está
 * ligado de verdade (as três variáveis do Supabase), a mesma regra de `usaBanco()`.
 */
export const MODO_DEMO = !usaBanco();
