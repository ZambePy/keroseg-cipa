/**
 * Modo demonstração: os dados vêm do repositório em memória e as telas mostram
 * atalhos ("entrar como RH", eleitores de teste). Desliga sozinho na Fase 1,
 * quando NEXT_PUBLIC_SUPABASE_URL estiver definida.
 */
export const MODO_DEMO = !process.env.NEXT_PUBLIC_SUPABASE_URL;
