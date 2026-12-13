import { execFileSync } from "node:child_process";
import { createHmac } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";

/*
 * Apoio dos testes de ponta a ponta contra o banco real (o Supabase do .env.local).
 * Cada teste cria as próprias empresas, com CNPJ próprio, e apaga tudo no fim:
 * não mexe nos dados de teste de `scripts/dados-de-teste.mjs` nem em empresa de verdade.
 * Nunca imprime chave nem segredo.
 */

function lerEnv(): Record<string, string> {
  const env: Record<string, string> = {};
  if (!existsSync(".env.local")) return env;
  for (const linha of readFileSync(".env.local", "utf8").replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const m = linha.match(/^\s*([A-Z_]+)\s*=\s*(.*)$/);
    if (m) env[m[1]!] = m[2]!.trim();
  }
  return env;
}

const env = lerEnv();
const URL_BANCO = env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const CHAVE = env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const SEGREDO = env.CPF_HMAC_SECRET ?? "";

/** O app usa o banco quando as três variáveis existem (mesma regra de `src/lib/dados/modo.ts`). */
export const bancoLigado = Boolean(URL_BANCO && CHAVE && SEGREDO);

async function pedir<T>(caminho: string, opcoes: RequestInit = {}): Promise<T> {
  const r = await fetch(URL_BANCO + caminho, {
    ...opcoes,
    headers: { apikey: CHAVE, Authorization: `Bearer ${CHAVE}`, "Content-Type": "application/json", ...opcoes.headers },
  });
  const texto = await r.text();
  if (!r.ok) throw new Error(`${opcoes.method ?? "GET"} ${caminho.split("?")[0]} respondeu ${r.status}: ${texto.slice(0, 200)}`);
  return (texto ? JSON.parse(texto) : undefined) as T;
}
export const rest = <T>(caminho: string, opcoes?: RequestInit) => pedir<T>(`/rest/v1/${caminho}`, opcoes);
const auth = <T>(caminho: string, opcoes?: RequestInit) => pedir<T>(`/auth/v1/${caminho}`, opcoes);
const gravar = (corpo: unknown): RequestInit => ({ method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify(corpo) });

export function cpfDe(base9: string): string {
  let soma = 0;
  for (let i = 0; i < 9; i++) soma += Number(base9[i]) * (10 - i);
  const d1 = ((soma * 10) % 11) % 10;
  soma = 0;
  for (let i = 0; i < 9; i++) soma += Number(base9[i]) * (11 - i);
  soma += d1 * 2;
  return `${base9}${d1}${((soma * 10) % 11) % 10}`;
}

export function cnpjDe(base12: string): string {
  const p1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const dv = (texto: string, pesos: number[]) => {
    const resto = texto.split("").reduce((a, n, i) => a + Number(n) * pesos[i]!, 0) % 11;
    return resto < 2 ? 0 : 11 - resto;
  };
  const d1 = dv(base12, p1);
  return `${base12}${d1}${dv(base12 + d1, [6, ...p1])}`;
}

export interface Pessoa {
  nome: string;
  cpf: string;
  /** dd/mm/aaaa, como o eleitor digita. */
  nascimento: string;
  setor: string;
  /** aaaa-mm-dd */
  admissao: string;
  candidato?: string;
}

const iso = (br: string) => br.split("/").reverse().join("-");
const daqui = (horas: number) => new Date(Date.now() + horas * 3600e3).toISOString();

/**
 * Cria empresa, funcionários, eleição e candidatos direto no banco.
 * Os candidatos só entram com a eleição agendada, então ela nasce no futuro e depois o período
 * é levado para onde o teste precisa (o gatilho deixa, porque a eleição ainda não tinha começado).
 */
export async function criarEleicao(opcoes: { cnpj: string; razao: string; pessoas: Pessoa[]; estado: "aberta" | "encerrada"; titulares: number; suplentes: number }) {
  const [empresa] = await rest<Array<{ id: string }>>("empresas?select=id", gravar({ razao_social: opcoes.razao, cnpj: opcoes.cnpj, cidade: "Osasco", uf: "SP" }));
  const funcionarios = await rest<Array<{ id: string; nome: string }>>(
    "funcionarios?select=id,nome",
    gravar(
      opcoes.pessoas.map((p) => ({
        empresa_id: empresa!.id, nome: p.nome, cpf_hash: createHmac("sha256", SEGREDO).update(p.cpf).digest("hex"),
        cpf_final: `***.${p.cpf.slice(6, 9)}-${p.cpf.slice(9)}`, nascimento: iso(p.nascimento), setor: p.setor, funcao: "Operador", admissao: p.admissao,
      })),
    ),
  );
  const idDe = (nome: string) => funcionarios.find((f) => f.nome === nome)!.id;
  const token = `e2e-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  const [eleicao] = await rest<Array<{ id: string }>>(
    "eleicoes?select=id",
    gravar({ empresa_id: empresa!.id, token, inicio: daqui(24), fim: daqui(48), titulares: opcoes.titulares, suplentes: opcoes.suplentes }),
  );
  const candidatos = await rest<Array<{ id: string; apelido: string }>>(
    "candidatos?select=id,apelido",
    gravar(opcoes.pessoas.filter((p) => p.candidato).map((p) => ({ eleicao_id: eleicao!.id, funcionario_id: idDe(p.nome), apelido: p.candidato }))),
  );
  const periodo = opcoes.estado === "aberta" ? { inicio: daqui(-1), fim: daqui(24) } : { inicio: daqui(-48), fim: daqui(-24) };
  await rest(`eleicoes?id=eq.${eleicao!.id}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify(periodo) });
  return { empresaId: empresa!.id, eleicaoId: eleicao!.id, token, idDe, candidatoId: (apelido: string) => candidatos.find((c) => c.apelido === apelido)!.id };
}

/** Votos já apurados de uma eleição encerrada: quem votou de um lado, os votos do outro, como o banco guarda. */
export async function gravarVotos(eleicaoId: string, eleitores: string[], votos: Array<string | null>) {
  const dia = new Date(Date.now() - 36 * 3600e3).toISOString().slice(0, 10);
  await rest("participacao", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(eleitores.map((funcionario_id) => ({ eleicao_id: eleicaoId, funcionario_id, dia }))) });
  await rest("votos", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(votos.map((candidato_id) => ({ eleicao_id: eleicaoId, candidato_id }))) });
}

/** Link de acesso de uso único para uma conta que já existe (a da KeroSeg, por exemplo). */
export async function linkDeAcesso(email: string): Promise<string> {
  const link = await auth<{ hashed_token: string }>("admin/generate_link", { method: "POST", body: JSON.stringify({ type: "magiclink", email }) });
  return `/auth/confirmar?token_hash=${link.hashed_token}&type=magiclink`;
}

/** E-mail de uma conta KeroSeg que já existe no banco. */
export async function emailKeroseg(): Promise<string> {
  const [perfil] = await rest<Array<{ user_id: string }>>("perfis?select=user_id&papel=eq.keroseg&limit=1");
  if (!perfil) throw new Error("Não há conta KeroSeg no banco. Crie uma com: node scripts/acesso.mjs <email>");
  return (await auth<{ email: string }>(`admin/users/${perfil.user_id}`)).email;
}

/** Cria a conta do RH pela mesma ferramenta que o desenvolvedor usa, e devolve o caminho do link. */
export function criarRh(email: string, cnpj: string): string {
  const saida = execFileSync("node", ["scripts/acesso.mjs", email, "rh", cnpj, "RH do teste"], { encoding: "utf8" });
  const link = saida.match(/\/auth\/confirmar\?token_hash=\S+/)?.[0];
  if (!link) throw new Error("scripts/acesso.mjs não devolveu o link de acesso.");
  return link;
}

/** Apaga tudo o que os testes criaram para estes CNPJs: empresa (e o que depende dela), auditoria e contas de RH. */
export async function limpar(cnpjs: string[]) {
  for (const cnpj of cnpjs) {
    for (const e of await rest<Array<{ id: string }>>(`empresas?select=id&cnpj=eq.${cnpj}`)) {
      for (const el of await rest<Array<{ id: string }>>(`eleicoes?select=id&empresa_id=eq.${e.id}`)) {
        await rest(`auditoria?detalhe->>eleicao_id=eq.${el.id}`, { method: "DELETE" });
      }
      await rest(`auditoria?detalhe->>empresa_id=eq.${e.id}`, { method: "DELETE" });
      for (const p of await rest<Array<{ user_id: string }>>(`perfis?select=user_id&empresa_id=eq.${e.id}`)) {
        await rest(`perfis?user_id=eq.${p.user_id}`, { method: "DELETE" });
        await auth(`admin/users/${p.user_id}`, { method: "DELETE" });
      }
      await rest(`empresas?id=eq.${e.id}`, { method: "DELETE" });
    }
  }
}
