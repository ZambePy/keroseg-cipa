import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { gerarSeedSql, uuidDe } from "@/lib/dados/seed-sql";

/*
 * Postgres embutido (PGlite) com as mesmas migrations que vão para o Supabase, mais uma
 * imitação mínima do que o Supabase já traz pronto (papéis e o esquema auth) e o seed.
 */

export const RAIZ = process.cwd();
const MIGRATIONS = join(RAIZ, "supabase", "migrations");

const IMITA_SUPABASE = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create function auth.role() returns text language sql stable as $$
    select nullif(current_setting('request.jwt.claim.role', true), '') $$;
  grant usage on schema public, auth to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
  alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
`;

export const RH_BOA_VISTA = "11111111-1111-4111-8111-111111111111";
export const KEROSEG = "22222222-2222-4222-8222-222222222222";

export type Papel = "anon" | "authenticated" | "service_role";

export async function novoBanco(): Promise<PGlite> {
  const db = new PGlite();
  await db.exec(IMITA_SUPABASE);
  for (const arquivo of readdirSync(MIGRATIONS).sort()) {
    await db.exec(readFileSync(join(MIGRATIONS, arquivo), "utf8"));
  }
  await db.exec(gerarSeedSql());
  await db.exec(`
    insert into auth.users (id) values ('${RH_BOA_VISTA}'), ('${KEROSEG}');
    insert into public.perfis (user_id, papel, empresa_id) values
      ('${RH_BOA_VISTA}', 'rh', '${uuidDe("e1")}'),
      ('${KEROSEG}', 'keroseg', null);
  `);
  return db;
}

/** Roda a consulta com o papel de quem está chamando, como o Supabase faz. */
export async function como<T>(db: PGlite, papel: Papel, usuario: string | null, fn: () => Promise<T>): Promise<T> {
  await db.exec(`
    select set_config('request.jwt.claim.role', '${papel}', false);
    select set_config('request.jwt.claim.sub', '${usuario ?? ""}', false);
    set role ${papel};
  `);
  try {
    return await fn();
  } finally {
    await db.exec(`reset role; select set_config('request.jwt.claim.role', '', false); select set_config('request.jwt.claim.sub', '', false);`);
  }
}
