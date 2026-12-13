import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";
import { hashCpf } from "@/lib/cpf-hash";
import { OFFSET_CPF, cpfDeTeste } from "@/lib/dados/seed";
import { SEGREDO_CPF_DEV, gerarSeedSql, uuidDe } from "@/lib/dados/seed-sql";
import { KEROSEG, RAIZ, RH_BOA_VISTA, como, novoBanco } from "./apoio/banco";

/*
 * Regras do banco (Fase 1), testadas num Postgres embutido (PGlite): as mesmas migrations
 * que vão para o Supabase, mais uma imitação mínima do que o Supabase já traz pronto
 * (papéis anon / authenticated / service_role e o esquema auth).
 */

type Json = Record<string, unknown>;

async function chamar(db: PGlite, sql: string, params: unknown[] = []): Promise<Json> {
  const r = await db.query<{ r: Json }>(`select ${sql} as r`, params);
  return r.rows[0]!.r;
}

/** CPF (já em hash) e nascimento de um funcionário do seed: "e1f0" é o primeiro da Boa Vista. */
function eleitor(id: string, nascimento: string) {
  const empresa = id.replace(/f\d+$/, "");
  const indice = Number(id.replace(/^e\d+f/, "")) + (OFFSET_CPF[empresa] ?? 0);
  return { hash: hashCpf(cpfDeTeste(indice), SEGREDO_CPF_DEV), nascimento };
}

async function nascimentoDe(db: PGlite, id: string): Promise<string> {
  const r = await db.query<{ n: string }>(`select nascimento::text as n from public.funcionarios where id = $1`, [uuidDe(id)]);
  return r.rows[0]!.n;
}

const entrar = (db: PGlite, token: string, hash: string, nascimento: string, ip = "ip-1") =>
  como(db, "service_role", null, () => chamar(db, `public.iniciar_votacao($1, $2, $3::date, $4)`, [token, hash, nascimento, ip]));

const votar = (db: PGlite, sessao: unknown, candidato: string | null) =>
  como(db, "service_role", null, () => chamar(db, `public.registrar_voto($1::uuid, $2::uuid)`, [sessao, candidato]));

describe("banco da eleição", { timeout: 60_000 }, () => {
  it("o seed gerado é o que está em supabase/seed.sql", () => {
    const caminho = join(RAIZ, "supabase", "seed.sql");
    // `npm run db:seed-sql` regrava o arquivo; no teste normal, só confere.
    if (process.env.npm_lifecycle_event === "db:seed-sql") writeFileSync(caminho, gerarSeedSql());
    expect(readFileSync(caminho, "utf8")).toBe(gerarSeedSql());
  });

  it("o voto não tem nada que ligue a pessoa: só id, eleição e candidato", async () => {
    const db = await novoBanco();
    const colunas = await db.query<{ column_name: string }>(
      `select column_name from information_schema.columns where table_schema = 'public' and table_name = 'votos' order by 1`,
    );
    expect(colunas.rows.map((c) => c.column_name)).toEqual(["candidato_id", "eleicao_id", "id"]);
    const participacao = await db.query<{ data_type: string }>(
      `select data_type from information_schema.columns where table_schema = 'public' and table_name = 'participacao' and column_name = 'dia'`,
    );
    expect(participacao.rows[0]!.data_type).toBe("date");
  });

  it("ninguém lê votos nem participação direto, nem o RH, nem a KeroSeg", async () => {
    const db = await novoBanco();
    for (const tabela of ["votos", "participacao", "sessoes_voto", "tentativas_acesso"]) {
      await expect(como(db, "anon", null, () => db.query(`select * from public.${tabela}`)), `anon em ${tabela}`).rejects.toThrow(/permission denied/);
    }
    for (const tabela of ["votos", "participacao", "sessoes_voto", "tentativas_acesso"]) {
      for (const usuario of [RH_BOA_VISTA, KEROSEG]) {
        await expect(como(db, "authenticated", usuario, () => db.query(`select * from public.${tabela}`))).rejects.toThrow(/permission denied/);
      }
    }
    // Pedidos do site: sem política, quem não é o servidor não lê nem grava.
    await db.exec(`insert into public.pedidos_site (id, origem, nome, telefone) values (gen_random_uuid(), 'orcamento', 'Teste', '11999990000')`);
    const pedidos = await como(db, "anon", null, () => db.query(`select * from public.pedidos_site`));
    expect(pedidos.rows).toHaveLength(0);
    await expect(
      como(db, "anon", null, () => db.query(`insert into public.pedidos_site (id, origem, nome, telefone) values (gen_random_uuid(), 'orcamento', 'X', '1')`)),
    ).rejects.toThrow(/row-level security/);
    // Sem login, as tabelas de cadastro também não devolvem nada.
    const semLogin = await como(db, "anon", null, () => db.query(`select * from public.funcionarios`));
    expect(semLogin.rows).toHaveLength(0);
  });

  it("vota uma vez; a segunda entrada diz que já votou e a sessão não serve de novo", async () => {
    const db = await novoBanco();
    const e = eleitor("e1f0", await nascimentoDe(db, "e1f0"));
    const antes = await db.query<{ n: number }>(`select count(*)::int as n from public.votos where eleicao_id = $1`, [uuidDe("el1")]);

    const sessao = await entrar(db, "boa-vista-2026", e.hash, e.nascimento);
    expect(sessao.ok).toBe(true);
    expect(sessao.empresa).toBe("Metalúrgica Boa Vista Ltda.");
    expect((sessao.candidatos as unknown[]).length).toBe(4);

    const voto = await votar(db, sessao.sessao_id, uuidDe("c1"));
    expect(voto.ok).toBe(true);
    expect(voto.comprovante).toMatch(/^CIPA-[0-9A-F]{8}$/);

    expect(await votar(db, sessao.sessao_id, uuidDe("c1"))).toEqual({ ok: false, erro: "sessao_invalida" });
    expect(await entrar(db, "boa-vista-2026", e.hash, e.nascimento)).toEqual({ ok: false, erro: "ja_votou" });

    const depois = await db.query<{ n: number }>(`select count(*)::int as n from public.votos where eleicao_id = $1`, [uuidDe("el1")]);
    expect(depois.rows[0]!.n).toBe(antes.rows[0]!.n + 1);
    // O comprovante não fica guardado em lugar nenhum.
    const sessoes = await db.query(`select 1 from public.sessoes_voto`);
    expect(sessoes.rows).toHaveLength(0);
  });

  it("duas sessões da mesma pessoa: só o primeiro voto vale", async () => {
    const db = await novoBanco();
    const e = eleitor("e1f2", await nascimentoDe(db, "e1f2"));
    const s1 = await entrar(db, "boa-vista-2026", e.hash, e.nascimento);
    const s2 = await entrar(db, "boa-vista-2026", e.hash, e.nascimento);
    expect((await votar(db, s1.sessao_id, null)).ok).toBe(true);
    expect(await votar(db, s2.sessao_id, uuidDe("c0"))).toEqual({ ok: false, erro: "ja_votou" });
  });

  it("não aceita candidato de outra eleição", async () => {
    const db = await novoBanco();
    const e = eleitor("e1f5", await nascimentoDe(db, "e1f5"));
    const s = await entrar(db, "boa-vista-2026", e.hash, e.nascimento);
    expect(await votar(db, s.sessao_id, uuidDe("c6"))).toEqual({ ok: false, erro: "candidato_invalido" });
  });

  it("fora do período não entra: nem antes do início, nem depois do fim", async () => {
    const db = await novoBanco();
    const agendada = eleitor("e2f0", await nascimentoDe(db, "e2f0"));
    expect(await entrar(db, "rio-claro-2026", agendada.hash, agendada.nascimento)).toEqual({ ok: false, erro: "fora_do_periodo" });
    const encerrada = eleitor("e3f5", await nascimentoDe(db, "e3f5"));
    expect(await entrar(db, "vale-verde-2026", encerrada.hash, encerrada.nascimento)).toEqual({ ok: false, erro: "fora_do_periodo" });
    expect(await entrar(db, "link-que-nao-existe", agendada.hash, agendada.nascimento)).toEqual({ ok: false, erro: "link_invalido" });
  });

  it("se o prazo acaba com a cédula aberta, o voto não entra", async () => {
    const db = await novoBanco();
    const e = eleitor("e1f7", await nascimentoDe(db, "e1f7"));
    const s = await entrar(db, "boa-vista-2026", e.hash, e.nascimento);
    await db.exec(`
      set session_replication_role = replica;
      update public.eleicoes set inicio = now() - interval '2 days', fim = now() - interval '1 minute' where token = 'boa-vista-2026';
      set session_replication_role = default;
    `);
    expect(await votar(db, s.sessao_id, uuidDe("c0"))).toEqual({ ok: false, erro: "fora_do_periodo" });
  });

  it("data errada dá a mesma resposta de CPF que não existe, e cinco erros bloqueiam o CPF", async () => {
    const db = await novoBanco();
    const e = eleitor("e1f8", await nascimentoDe(db, "e1f8"));
    expect(await entrar(db, "boa-vista-2026", "cpf-que-nao-existe", "1990-01-01")).toEqual({ ok: false, erro: "credenciais" });
    for (let i = 0; i < 5; i++) {
      expect(await entrar(db, "boa-vista-2026", e.hash, "1900-01-01", `ip-${i}`)).toEqual({ ok: false, erro: "credenciais" });
    }
    // Agora nem com a data certa.
    expect(await entrar(db, "boa-vista-2026", e.hash, e.nascimento, "ip-9")).toEqual({ ok: false, erro: "bloqueado" });
  });

  it("o resultado não sai antes do fim, para ninguém", async () => {
    const db = await novoBanco();
    const fora = { ok: false, erro: "fora_do_periodo" };
    expect(await como(db, "service_role", null, () => chamar(db, `public.resultado_por_token('boa-vista-2026')`))).toEqual(fora);
    expect(await como(db, "authenticated", RH_BOA_VISTA, () => chamar(db, `public.resultado($1::uuid)`, [uuidDe("el1")]))).toEqual(fora);
    expect(await como(db, "authenticated", KEROSEG, () => chamar(db, `public.resultado($1::uuid)`, [uuidDe("el1")]))).toEqual(fora);
    expect(await como(db, "service_role", null, () => chamar(db, `public.resultado($1::uuid)`, [uuidDe("el1")]))).toEqual(fora);
  });

  it("depois do fim o resultado é público pelo link, com titular, suplente e os votos embaralhados", async () => {
    const db = await novoBanco();
    const idsAntes = await db.query<{ id: string }>(`select id from public.votos where eleicao_id = $1`, [uuidDe("el3")]);
    const r = await como(db, "service_role", null, () => chamar(db, `public.resultado_por_token('vale-verde-2026')`));
    expect(r).toMatchObject({ ok: true, total_votos: 7, brancos: 1, participacao_pct: 88, titulares: 1 });
    const linhas = r.linhas as Array<{ apelido: string; votos: number; papel: string | null; desempate_por_tempo: boolean }>;
    expect(linhas.map((l) => [l.apelido, l.votos, l.papel])).toEqual([
      ["Zé Roberto", 3, "titular"],
      ["Débora", 2, "suplente"],
      ["Ivan", 1, null],
    ]);
    const idsDepois = await db.query<{ id: string }>(`select id from public.votos where eleicao_id = $1`, [uuidDe("el3")]);
    expect(idsDepois.rows).toHaveLength(7);
    expect(idsDepois.rows.some((d) => idsAntes.rows.some((a) => a.id === d.id))).toBe(false);
    const el = await db.query<{ e: boolean }>(`select encerrada_embaralhada as e from public.eleicoes where id = $1`, [uuidDe("el3")]);
    expect(el.rows[0]!.e).toBe(true);
  });

  it("o número de suplentes é o do cadastro, e trava quando a votação começa", async () => {
    const db = await novoBanco();
    const papeis = async () => {
      const r = await como(db, "service_role", null, () => chamar(db, `public.resultado_por_token('vale-verde-2026')`));
      return (r.linhas as Array<{ apelido: string; papel: string | null }>).map((l) => [l.apelido, l.papel]);
    };
    const definir = (n: number) =>
      db.exec(`set session_replication_role = replica; update public.eleicoes set suplentes = ${n} where id = '${uuidDe("el3")}'; set session_replication_role = origin;`);

    await definir(0);
    expect(await papeis()).toEqual([["Zé Roberto", "titular"], ["Débora", null], ["Ivan", null]]);
    await definir(2);
    expect(await papeis()).toEqual([["Zé Roberto", "titular"], ["Débora", "suplente"], ["Ivan", "suplente"]]);

    // Sem desligar a trava, a eleição que já começou não aceita mudar os suplentes.
    await expect(db.exec(`update public.eleicoes set suplentes = 1 where id = '${uuidDe("el3")}'`)).rejects.toThrow(/já começou/);
  });

  it("empate é decidido por tempo de serviço: quem entrou antes fica na frente", async () => {
    const db = await novoBanco();
    // Débora (admitida em 2022) empata com Zé Roberto (2006) em 3 votos.
    await db.exec(`insert into public.votos (eleicao_id, candidato_id) values ('${uuidDe("el3")}', '${uuidDe("c7")}')`);
    const r = await como(db, "service_role", null, () => chamar(db, `public.resultado_por_token('vale-verde-2026')`));
    const linhas = r.linhas as Array<{ apelido: string; votos: number; papel: string | null; desempate_por_tempo: boolean }>;
    expect(linhas.slice(0, 2)).toEqual([
      expect.objectContaining({ apelido: "Zé Roberto", votos: 3, papel: "titular", desempate_por_tempo: true }),
      expect.objectContaining({ apelido: "Débora", votos: 3, papel: "suplente", desempate_por_tempo: true }),
    ]);
  });

  it("de fora ninguém chama as funções do voto: só o servidor", async () => {
    const db = await novoBanco();
    const e = eleitor("e1f0", await nascimentoDe(db, "e1f0"));
    for (const papel of ["anon", "authenticated"] as const) {
      const quem = papel === "anon" ? null : RH_BOA_VISTA;
      await expect(
        como(db, papel, quem, () => chamar(db, `public.iniciar_votacao($1, $2, $3::date, $4)`, ["boa-vista-2026", e.hash, e.nascimento, "ip-9"])),
      ).rejects.toThrow(/permission denied/);
      await expect(como(db, papel, quem, () => chamar(db, `public.registrar_voto($1::uuid, null)`, [uuidDe("c1")]))).rejects.toThrow(/permission denied/);
      await expect(como(db, papel, quem, () => chamar(db, `public.sessao_valida($1::uuid)`, [uuidDe("c1")]))).rejects.toThrow(/permission denied/);
      await expect(como(db, papel, quem, () => chamar(db, `public.resultado_por_token('vale-verde-2026')`))).rejects.toThrow(/permission denied/);
    }
  });

  it("funcionário desativado não entra e sai da lista; quem já votou continua contando", async () => {
    const db = await novoBanco();
    const antes = await como(db, "service_role", null, () => chamar(db, `public.andamento($1::uuid)`, [uuidDe("el1")]));
    // e1f0 ainda não votou; e1f1 já votou.
    await db.query(`update public.funcionarios set ativo = false where id in ($1, $2)`, [uuidDe("e1f0"), uuidDe("e1f1")]);

    const e = eleitor("e1f0", await nascimentoDe(db, "e1f0"));
    expect(await entrar(db, "boa-vista-2026", e.hash, e.nascimento)).toEqual({ ok: false, erro: "credenciais" });

    const depois = await como(db, "service_role", null, () => chamar(db, `public.andamento($1::uuid)`, [uuidDe("el1")]));
    expect(depois.total).toBe((antes.total as number) - 1);
    expect(depois.votaram).toBe(antes.votaram);
  });

  it("o RH vê o andamento só da própria empresa, e nunca contagem de votos", async () => {
    const db = await novoBanco();
    const a = await como(db, "authenticated", RH_BOA_VISTA, () => chamar(db, `public.andamento($1::uuid)`, [uuidDe("el1")]));
    expect(a).toMatchObject({ votaram: 6, bloqueios_hoje: 0 });
    expect(Object.keys(a).sort()).toEqual(["bloqueios_hoje", "linhas", "por_setor", "total", "votaram"]);
    expect(Object.keys((a.linhas as Json[])[0]!).sort()).toEqual(["funcao", "funcionario_id", "nome", "setor", "votou_em"]);

    await expect(como(db, "authenticated", RH_BOA_VISTA, () => chamar(db, `public.andamento($1::uuid)`, [uuidDe("el3")]))).rejects.toThrow(/Sem permissão/);
    await expect(como(db, "authenticated", RH_BOA_VISTA, () => chamar(db, `public.resultado($1::uuid)`, [uuidDe("el3")]))).rejects.toThrow(/Sem permissão/);
    await expect(como(db, "anon", null, () => chamar(db, `public.andamento($1::uuid)`, [uuidDe("el1")]))).rejects.toThrow(/permission denied/);

    const empresas = await como(db, "authenticated", RH_BOA_VISTA, () => db.query<{ id: string }>(`select id from public.empresas`));
    expect(empresas.rows.map((e) => e.id)).toEqual([uuidDe("e1")]);
    const deFora = await como(db, "authenticated", RH_BOA_VISTA, () =>
      db.query(`select 1 from public.funcionarios where empresa_id <> $1`, [uuidDe("e1")]),
    );
    expect(deFora.rows).toHaveLength(0);
    // O RH não altera nada.
    const mexeu = await como(db, "authenticated", RH_BOA_VISTA, () => db.query(`update public.funcionarios set nome = 'X' returning id`));
    expect(mexeu.rows).toHaveLength(0);
  });

  it("a KeroSeg vê tudo, mas o período trava quando a votação começa", async () => {
    const db = await novoBanco();
    const empresas = await como(db, "authenticated", KEROSEG, () => db.query(`select id from public.empresas`));
    expect(empresas.rows).toHaveLength(3);

    await expect(
      como(db, "authenticated", KEROSEG, () => db.query(`update public.eleicoes set fim = fim + interval '1 day' where token = 'boa-vista-2026'`)),
    ).rejects.toThrow(/já começou/);
    await expect(
      como(db, "authenticated", KEROSEG, () => db.query(`delete from public.candidatos where eleicao_id = $1`, [uuidDe("el1")])),
    ).rejects.toThrow(/já começou/);

    const agendada = await como(db, "authenticated", KEROSEG, () =>
      db.query(`update public.eleicoes set fim = fim + interval '1 day' where token = 'rio-claro-2026' returning id`),
    );
    expect(agendada.rows).toHaveLength(1);
  });
});
