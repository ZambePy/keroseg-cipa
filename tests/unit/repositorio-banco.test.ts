import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { SEGREDO_CPF_DEV, uuidDe } from "@/lib/dados/seed-sql";
import { como, novoBanco } from "./apoio/banco";

/*
 * O repositório do banco (src/lib/dados/supabase.ts) de ponta a ponta, com a API REST do
 * Supabase imitada em cima do Postgres embutido: as funções do banco são as de verdade;
 * só o transporte (PostgREST) é imitado, no mínimo que o repositório usa.
 */

let db: PGlite;

async function restFalso(entrada: string | URL | Request, init: RequestInit = {}): Promise<Response> {
  const url = new URL(String(entrada));
  const caminho = url.pathname.replace("/rest/v1/", "");
  const json = (corpo: unknown, status = 200) => new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } });
  try {
    return await como(db, "service_role", null, async () => {
      if (caminho.startsWith("rpc/")) {
        const args = JSON.parse(String(init.body)) as Record<string, unknown>;
        const nomes = Object.keys(args);
        const r = await db.query<{ r: unknown }>(
          `select public.${caminho.slice(4)}(${nomes.map((n, i) => `${n} => $${i + 1}`).join(", ")}) as r`,
          nomes.map((n) => args[n]),
        );
        return json(r.rows[0]!.r);
      }
      const filtros: string[] = [];
      const valores: unknown[] = [];
      let ordem = "";
      let limite = "";
      for (const [chave, valor] of url.searchParams) {
        if (chave === "select") continue;
        else if (chave === "order") ordem = ` order by ${valor.replace(".desc", " desc")}`;
        else if (chave === "limit") limite = ` limit ${Number(valor)}`;
        else {
          valores.push(valor.replace(/^eq\./, ""));
          filtros.push(`t.${chave}::text = $${valores.length}`);
        }
      }
      const onde = filtros.length ? ` where ${filtros.join(" and ")}` : "";
      if ((init.method ?? "GET") === "PATCH") {
        const corpo = JSON.parse(String(init.body)) as Record<string, unknown>;
        const campos = Object.keys(corpo);
        await db.query(
          `update public.${caminho} t set ${campos.map((c, i) => `${c} = $${valores.length + i + 1}`).join(", ")}${onde}`,
          [...valores, ...campos.map((c) => corpo[c])],
        );
        return new Response(null, { status: 204 });
      }
      const embute = url.searchParams.get("select")?.includes("funcionario:funcionarios(*)");
      const sql = embute
        ? `select to_jsonb(t) || jsonb_build_object('funcionario', (select to_jsonb(f) from public.funcionarios f where f.id = t.funcionario_id)) as j from public.${caminho} t${onde}${ordem}${limite}`
        : `select to_jsonb(t) as j from public.${caminho} t${onde}${ordem}${limite}`;
      const r = await db.query<{ j: unknown }>(sql, valores);
      return json(r.rows.map((l) => l.j));
    });
  } catch (e) {
    return json({ message: e instanceof Error ? e.message : String(e) }, 400);
  }
}

describe("repositório do banco", { timeout: 60_000 }, () => {
  beforeAll(async () => {
    db = await novoBanco();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://banco.teste");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "chave-de-teste");
    vi.stubEnv("CPF_HMAC_SECRET", SEGREDO_CPF_DEV);
    vi.stubGlobal("fetch", restFalso);
  });
  afterAll(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("lê empresas, eleição pelo link e candidatos", async () => {
    const dados = await import("@/lib/dados");
    expect(dados.usaBanco()).toBe(true);
    expect(await dados.listarEmpresas()).toHaveLength(3);
    const el = await dados.eleicaoPorToken("boa-vista-2026");
    expect(el).toMatchObject({ id: uuidDe("el1"), empresaId: uuidDe("e1"), titulares: 2 });
    expect(dados.periodo(el!)).toBe("aberta");
    expect((await dados.buscarEmpresa(el!.empresaId))?.razaoSocial).toBe("Metalúrgica Boa Vista Ltda.");
    expect((await dados.eleicaoDaEmpresa(uuidDe("e2")))?.token).toBe("rio-claro-2026");
    const candidatos = await dados.candidatosDaEleicao(el!.id);
    expect(candidatos.map((c) => c.apelido)).toEqual(["Cacheta", "Cida", "Digão", "Nado"]);
    expect(candidatos[0]!.funcionario.nome).toBeTruthy();
    expect(candidatos[0]!.funcionario.admissao).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    // Entradas que não são UUID nem link válido não chegam ao banco.
    expect(await dados.buscarEmpresa("e1")).toBeUndefined();
    expect(await dados.eleicaoPorToken("x' or 1=1")).toBeUndefined();
  });

  it("o eleitor entra, vota uma vez e recebe o comprovante", async () => {
    const dados = await import("@/lib/dados");
    const [teste] = await dados.eleitoresDeTeste("boa-vista-2026");
    const antes = (await dados.andamento(uuidDe("el1")))!;

    const entrada = await dados.iniciarVotacao("boa-vista-2026", teste!.cpf, teste!.nascimento, "ip-teste");
    expect(entrada.ok).toBe(true);
    if (!entrada.ok) return;
    expect(entrada.dados.nome).toBe(teste!.nome);
    expect(entrada.dados.candidatos).toHaveLength(4);
    expect((await dados.sessaoValida(entrada.dados.sessaoId))?.funcionarioId).toBe(entrada.dados.funcionarioId);

    const voto = await dados.registrarVoto(entrada.dados.sessaoId, entrada.dados.candidatos[0]!.id);
    expect(voto).toEqual({ ok: true, dados: { comprovante: expect.stringMatching(/^CIPA-[0-9A-F]{8}$/) } });

    expect(await dados.sessaoValida(entrada.dados.sessaoId)).toBeUndefined();
    expect(await dados.registrarVoto(entrada.dados.sessaoId, null)).toEqual({ ok: false, erro: "sessao_invalida" });
    expect(await dados.iniciarVotacao("boa-vista-2026", teste!.cpf, teste!.nascimento, "ip-teste")).toEqual({ ok: false, erro: "ja_votou" });
    expect(await dados.iniciarVotacao("boa-vista-2026", teste!.cpf, "1900-01-01", "ip-teste")).toEqual({ ok: false, erro: "credenciais" });

    const depois = (await dados.andamento(uuidDe("el1")))!;
    expect(depois.votaram).toBe(antes.votaram + 1);
    expect(depois.linhas.find((l) => l.funcionarioId === entrada.dados.funcionarioId)?.votouEm).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("resultado só da eleição encerrada", async () => {
    const dados = await import("@/lib/dados");
    expect(await dados.resultado(uuidDe("el1"))).toBeUndefined();
    expect(await dados.resultado(uuidDe("el2"))).toBeUndefined();
    const r = (await dados.resultado(uuidDe("el3")))!;
    expect(r).toMatchObject({ totalVotos: 7, brancos: 1, participacaoPct: 88, titulares: 1 });
    expect(r.linhas[0]).toEqual({
      candidatoId: uuidDe("c6"), apelido: "Zé Roberto", nome: "José Roberto Tavares", setor: "Obra", votos: 3,
      papel: "titular", desempatePorTempo: false,
    });
    expect(r.linhas[2]!.papel).toBeNull();
  });

  it("o período muda antes de a votação abrir e trava depois", async () => {
    const dados = await import("@/lib/dados");
    const agendada = (await dados.eleicaoPorToken("rio-claro-2026"))!;
    const novoFim = new Date(Date.parse(agendada.fim) + 86_400_000).toISOString();
    expect(await dados.definirPeriodo(agendada.id, agendada.inicio, novoFim)).toEqual({ ok: true });
    expect(Date.parse((await dados.eleicaoPorToken("rio-claro-2026"))!.fim)).toBe(Date.parse(novoFim));

    const aberta = (await dados.eleicaoPorToken("boa-vista-2026"))!;
    expect(await dados.definirPeriodo(aberta.id, aberta.inicio, novoFim)).toEqual({
      ok: false, erro: "A votação já começou: o período não pode mais mudar.",
    });
    expect(await dados.definirPeriodo(agendada.id, novoFim, agendada.inicio)).toEqual({ ok: false, erro: "O fim precisa ser depois do início." });
  });
});
