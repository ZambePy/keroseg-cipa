import "server-only";
import { hashCpf } from "@/lib/cpf-hash";
import { CANDIDATOS, ELEICOES, FUNCIONARIOS, JA_VOTARAM_EL1, JA_VOTARAM_EL3, OFFSET_CPF, cpfDeTeste } from "./seed";
import { SEGREDO_CPF_DEV } from "./seed-sql";
import type { NovaEmpresa } from "@/lib/cadastro/empresa";
import type { Andamento, Candidato, Eleicao, Empresa, ErroVoto, Funcionario, Resultado, ResultadoOperacao, SessaoVoto } from "./tipos";

/*
 * Repositório do banco (Supabase), só no servidor. Fala com a API REST do Supabase usando
 * a chave de serviço, que nunca vai para o navegador. Tudo o que envolve voto passa pelas
 * funções do banco (supabase/migrations/20261212130000_fase1_banco.sql): é lá que ficam o
 * prazo, o voto único e a regra de só mostrar resultado depois do fim.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TOKEN = /^[A-Za-z0-9_-]{12,64}$/;

async function rest<T>(caminho: string, init: RequestInit = {}): Promise<T> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !chave) throw new Error("Supabase não configurado.");
  const resposta = await fetch(`${url}/rest/v1/${caminho}`, {
    ...init,
    cache: "no-store",
    headers: { apikey: chave, Authorization: `Bearer ${chave}`, "Content-Type": "application/json", ...init.headers },
  });
  if (!resposta.ok) throw new Error(`Banco respondeu ${resposta.status}: ${await resposta.text()}`);
  // Gravações com "return=minimal" respondem 201 sem corpo.
  const texto = await resposta.text();
  return (texto ? JSON.parse(texto) : undefined) as T;
}

function rpc<T>(funcao: string, argumentos: Record<string, unknown>): Promise<T> {
  return rest<T>(`rpc/${funcao}`, { method: "POST", body: JSON.stringify(argumentos) });
}

/* ---------- linhas do banco -> tipos do app ---------- */

interface LinhaEmpresa {
  id: string; razao_social: string; cnpj: string; criada_em: string;
  nome_fantasia: string | null; cidade: string | null; uf: string | null; email_rh: string | null;
}
interface LinhaEleicao { id: string; empresa_id: string; token: string; inicio: string; fim: string; titulares: number }
interface LinhaFuncionario {
  id: string; empresa_id: string; nome: string; cpf_final: string; nascimento: string; setor: string; funcao: string; admissao: string;
}
interface LinhaCandidato { id: string; eleicao_id: string; funcionario_id: string; apelido: string; funcionario: LinhaFuncionario }

const empresa = (l: LinhaEmpresa): Empresa => ({
  id: l.id, razaoSocial: l.razao_social, cnpj: l.cnpj, criadaEm: l.criada_em,
  nomeFantasia: l.nome_fantasia, cidade: l.cidade, uf: l.uf, emailRh: l.email_rh,
});
const eleicao = (l: LinhaEleicao): Eleicao => ({
  id: l.id, empresaId: l.empresa_id, token: l.token, inicio: l.inicio, fim: l.fim, titulares: l.titulares,
});
const funcionario = (l: LinhaFuncionario): Funcionario => ({
  id: l.id, empresaId: l.empresa_id, nome: l.nome, cpfFinal: l.cpf_final, nascimento: l.nascimento,
  setor: l.setor, funcao: l.funcao, admissao: l.admissao,
});

/* ---------- leitura ---------- */

export async function listarEmpresas(): Promise<Empresa[]> {
  return (await rest<LinhaEmpresa[]>("empresas?select=*&order=razao_social")).map(empresa);
}

export async function buscarEmpresa(id: string): Promise<Empresa | undefined> {
  if (!UUID.test(id)) return undefined;
  const [l] = await rest<LinhaEmpresa[]>(`empresas?select=*&id=eq.${id}`);
  return l ? empresa(l) : undefined;
}

/* ---------- cadastros (só a KeroSeg; quem chama confere o papel) ---------- */

/** Mudança administrativa. Nunca registra voto. */
async function auditar(autor: string | null, acao: string, detalhe: Record<string, unknown>): Promise<void> {
  await rest("auditoria", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ autor, acao, detalhe }) });
}

export async function criarEmpresa(dados: NovaEmpresa, autor: string | null): Promise<{ ok: true; id: string } | { ok: false; erro: "cnpj_duplicado" }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !chave) throw new Error("Supabase não configurado.");
  const resposta = await fetch(`${url}/rest/v1/empresas?select=id`, {
    method: "POST",
    cache: "no-store",
    headers: { apikey: chave, Authorization: `Bearer ${chave}`, "Content-Type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify({
      razao_social: dados.razaoSocial, nome_fantasia: dados.nomeFantasia, cnpj: dados.cnpj,
      cidade: dados.cidade, uf: dados.uf, email_rh: dados.emailRh,
    }),
  });
  if (resposta.status === 409) return { ok: false, erro: "cnpj_duplicado" };
  if (!resposta.ok) throw new Error(`Banco respondeu ${resposta.status}: ${await resposta.text()}`);
  const [linha] = (await resposta.json()) as Array<{ id: string }>;
  if (!linha) throw new Error("O banco não devolveu a empresa criada.");
  await auditar(autor, "empresa_criada", { empresa_id: linha.id, razao_social: dados.razaoSocial });
  return { ok: true, id: linha.id };
}

export async function eleicaoDaEmpresa(empresaId: string): Promise<Eleicao | undefined> {
  if (!UUID.test(empresaId)) return undefined;
  const [l] = await rest<LinhaEleicao[]>(`eleicoes?select=*&empresa_id=eq.${empresaId}&order=inicio.desc&limit=1`);
  return l ? eleicao(l) : undefined;
}

export async function eleicaoPorToken(token: string): Promise<Eleicao | undefined> {
  if (!TOKEN.test(token)) return undefined;
  const [l] = await rest<LinhaEleicao[]>(`eleicoes?select=*&token=eq.${token}`);
  return l ? eleicao(l) : undefined;
}

export async function candidatosDaEleicao(eleicaoId: string): Promise<Array<Candidato & { funcionario: Funcionario }>> {
  if (!UUID.test(eleicaoId)) return [];
  const linhas = await rest<LinhaCandidato[]>(`candidatos?select=*,funcionario:funcionarios(*)&eleicao_id=eq.${eleicaoId}&order=apelido`);
  return linhas.map((l) => ({
    id: l.id, eleicaoId: l.eleicao_id, funcionarioId: l.funcionario_id, apelido: l.apelido, funcionario: funcionario(l.funcionario),
  }));
}

interface AndamentoBanco {
  total: number;
  votaram: number;
  por_setor: Array<{ setor: string; total: number; votaram: number }>;
  linhas: Array<{ funcionario_id: string; nome: string; setor: string; funcao: string; votou_em: string | null }>;
  bloqueios_hoje: number;
}

/** Quem votou e quem falta. O banco nunca devolve contagem de votos aqui. */
export async function andamento(eleicaoId: string): Promise<Andamento | undefined> {
  if (!UUID.test(eleicaoId)) return undefined;
  const a = await rpc<AndamentoBanco | null>("andamento", { p_eleicao_id: eleicaoId });
  if (!a) return undefined;
  return {
    total: a.total,
    votaram: a.votaram,
    porSetor: a.por_setor,
    linhas: a.linhas.map((l) => ({ funcionarioId: l.funcionario_id, nome: l.nome, setor: l.setor, funcao: l.funcao, votouEm: l.votou_em })),
    bloqueiosHoje: a.bloqueios_hoje,
  };
}

type ResultadoBanco =
  | { ok: false; erro: ErroVoto }
  | {
      ok: true;
      total_votos: number;
      brancos: number;
      participacao_pct: number;
      titulares: number;
      linhas: Array<{
        candidato_id: string; apelido: string; nome: string; setor: string; votos: number;
        papel: "titular" | "suplente" | null; desempate_por_tempo: boolean;
      }>;
    };

/** Antes do fim o banco se recusa a contar: aqui volta `undefined`. */
export async function resultado(eleicaoId: string): Promise<Resultado | undefined> {
  if (!UUID.test(eleicaoId)) return undefined;
  const r = await rpc<ResultadoBanco>("resultado", { p_eleicao_id: eleicaoId });
  if (!r.ok) return undefined;
  return {
    totalVotos: r.total_votos,
    brancos: r.brancos,
    participacaoPct: r.participacao_pct,
    titulares: r.titulares,
    linhas: r.linhas.map((l) => ({
      candidatoId: l.candidato_id, apelido: l.apelido, nome: l.nome, setor: l.setor, votos: l.votos,
      papel: l.papel ?? null, desempatePorTempo: l.desempate_por_tempo,
    })),
  };
}

/* ---------- votação ---------- */

type SessaoBanco =
  | { ok: false; erro: ErroVoto }
  | {
      ok: true; sessao_id: string; funcionario_id: string; nome: string; empresa: string; expira_em: string;
      candidatos: SessaoVoto["candidatos"];
    };

function sessao(s: SessaoBanco): ResultadoOperacao<SessaoVoto> {
  if (!s.ok) return { ok: false, erro: s.erro };
  return {
    ok: true,
    dados: {
      sessaoId: s.sessao_id, funcionarioId: s.funcionario_id, nome: s.nome, empresa: s.empresa,
      candidatos: s.candidatos, expiraEm: s.expira_em,
    },
  };
}

export async function iniciarVotacao(token: string, cpf: string, nascimento: string, ipHash: string): Promise<ResultadoOperacao<SessaoVoto>> {
  if (!TOKEN.test(token)) return { ok: false, erro: "link_invalido" };
  const s = await rpc<SessaoBanco>("iniciar_votacao", {
    p_token: token,
    p_cpf_hash: hashCpf(cpf, process.env.CPF_HMAC_SECRET ?? ""),
    p_nascimento: nascimento,
    p_ip_hash: ipHash,
  });
  return sessao(s);
}

export async function sessaoValida(sessaoId: string): Promise<SessaoVoto | undefined> {
  if (!UUID.test(sessaoId)) return undefined;
  const r = sessao(await rpc<SessaoBanco>("sessao_valida", { p_sessao_id: sessaoId }));
  return r.ok ? r.dados : undefined;
}

export async function registrarVoto(sessaoId: string, candidatoId: string | null): Promise<ResultadoOperacao<{ comprovante: string }>> {
  if (!UUID.test(sessaoId)) return { ok: false, erro: "sessao_invalida" };
  if (candidatoId !== null && !UUID.test(candidatoId)) return { ok: false, erro: "candidato_invalido" };
  const r = await rpc<{ ok: true; comprovante: string } | { ok: false; erro: ErroVoto }>("registrar_voto", {
    p_sessao_id: sessaoId,
    p_candidato_id: candidatoId,
  });
  return r.ok ? { ok: true, dados: { comprovante: r.comprovante } } : { ok: false, erro: r.erro };
}

/* ---------- KeroSeg ---------- */

/** Só a KeroSeg. O banco trava a mudança quando a votação já começou. */
export async function definirPeriodo(eleicaoId: string, inicio: string, fim: string): Promise<{ ok: true } | { ok: false; erro: string }> {
  if (!UUID.test(eleicaoId)) return { ok: false, erro: "Eleição não encontrada." };
  if (Date.parse(fim) <= Date.parse(inicio)) return { ok: false, erro: "O fim precisa ser depois do início." };
  try {
    await rest(`eleicoes?id=eq.${eleicaoId}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ inicio, fim }) });
    return { ok: true };
  } catch (e) {
    const texto = e instanceof Error ? e.message : "";
    if (texto.includes("já começou")) return { ok: false, erro: "A votação já começou: o período não pode mais mudar." };
    return { ok: false, erro: "Não foi possível salvar o período. Tente de novo." };
  }
}

/**
 * Só no banco de desenvolvimento, carregado com o seed: CPFs de teste de quem não está na
 * lista inicial de quem já votou. Com o segredo de produção, devolve sempre lista vazia.
 */
export async function eleitoresDeTeste(token: string, limite = 3): Promise<Array<{ nome: string; cpf: string; nascimento: string }>> {
  if (process.env.CPF_HMAC_SECRET !== SEGREDO_CPF_DEV) return [];
  const el = ELEICOES.find((e) => e.token === token);
  if (!el) return [];
  const jaVotaram = new Set([...JA_VOTARAM_EL1, ...JA_VOTARAM_EL3].map(([f]) => f));
  const candidatos = new Set(CANDIDATOS.map((c) => c.funcionarioId));
  return FUNCIONARIOS.filter((f) => f.empresaId === el.empresaId && !jaVotaram.has(f.id) && !candidatos.has(f.id))
    .slice(0, limite)
    .map((f) => ({
      nome: f.nome,
      cpf: cpfDeTeste(Number(f.id.replace(/^e\d+f/, "")) + (OFFSET_CPF[f.empresaId] ?? 0)),
      nascimento: f.nascimento,
    }));
}
