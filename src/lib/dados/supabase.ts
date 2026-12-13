import "server-only";
import { hashCpf } from "@/lib/cpf-hash";
import { CANDIDATOS, ELEICOES, FUNCIONARIOS, JA_VOTARAM_EL1, JA_VOTARAM_EL3, OFFSET_CPF, cpfDeTeste } from "./seed";
import { SEGREDO_CPF_DEV } from "./seed-sql";
import { randomBytes } from "node:crypto";
import type { NovaEmpresa } from "@/lib/cadastro/empresa";
import type { FuncionarioValido } from "@/lib/cadastro/funcionarios";
import { cpfFinal } from "@/lib/documentos";
import { urlImagem } from "@/lib/arquivos";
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
  nome_fantasia: string | null; cidade: string | null; uf: string | null; email_rh: string | null; logo_path?: string | null;
}
interface LinhaEleicao { id: string; empresa_id: string; token: string; inicio: string; fim: string; titulares: number; suplentes?: number }
interface LinhaFuncionario {
  id: string; empresa_id: string; nome: string; cpf_final: string; nascimento: string; setor: string; funcao: string; admissao: string; ativo?: boolean;
}
interface LinhaCandidato { id: string; eleicao_id: string; funcionario_id: string; apelido: string; funcionario: LinhaFuncionario }

const empresa = (l: LinhaEmpresa): Empresa => ({
  id: l.id, razaoSocial: l.razao_social, cnpj: l.cnpj, criadaEm: l.criada_em,
  nomeFantasia: l.nome_fantasia, cidade: l.cidade, uf: l.uf, emailRh: l.email_rh, logoUrl: urlImagem(l.logo_path),
});
const eleicao = (l: LinhaEleicao): Eleicao => ({
  id: l.id, empresaId: l.empresa_id, token: l.token, inicio: l.inicio, fim: l.fim, titulares: l.titulares, suplentes: l.suplentes,
});
const funcionario = (l: LinhaFuncionario): Funcionario => ({
  id: l.id, empresaId: l.empresa_id, nome: l.nome, cpfFinal: l.cpf_final, nascimento: l.nascimento,
  setor: l.setor, funcao: l.funcao, admissao: l.admissao, ativo: l.ativo ?? true,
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

/** Troca (ou tira, com null) a logo da empresa. Devolve o caminho antigo, para quem chamou apagar o arquivo. */
export async function definirLogoEmpresa(empresaId: string, caminho: string | null, autor: string | null): Promise<{ ok: true; anterior: string | null } | { ok: false; erro: "nao_encontrado" }> {
  if (!UUID.test(empresaId)) return { ok: false, erro: "nao_encontrado" };
  const [atual] = await rest<Array<{ logo_path: string | null }>>(`empresas?select=logo_path&id=eq.${empresaId}`);
  if (!atual) return { ok: false, erro: "nao_encontrado" };
  await rest(`empresas?id=eq.${empresaId}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ logo_path: caminho }) });
  await auditar(autor, caminho ? "empresa_logo_definida" : "empresa_logo_removida", { empresa_id: empresaId });
  return { ok: true, anterior: atual.logo_path };
}

/* ---------- perfil de quem usa o painel ---------- */

/** Muda o nome ou a foto do próprio perfil. Devolve o caminho da foto antiga. */
export async function atualizarPerfil(userId: string, campos: { nome?: string; fotoCaminho?: string | null }): Promise<{ ok: true; fotoAnterior: string | null } | { ok: false; erro: "nao_encontrado" }> {
  if (!UUID.test(userId)) return { ok: false, erro: "nao_encontrado" };
  const [atual] = await rest<Array<{ foto_path: string | null }>>(`perfis?select=foto_path&user_id=eq.${userId}`);
  if (!atual) return { ok: false, erro: "nao_encontrado" };
  const corpo: Record<string, unknown> = {};
  if (campos.nome !== undefined) corpo.nome = campos.nome;
  if (campos.fotoCaminho !== undefined) corpo.foto_path = campos.fotoCaminho;
  await rest(`perfis?user_id=eq.${userId}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify(corpo) });
  return { ok: true, fotoAnterior: atual.foto_path };
}

/* ---------- funcionários ---------- */

const COLUNAS_FUNCIONARIO = "id,empresa_id,nome,cpf_final,nascimento,setor,funcao,admissao,ativo";

function segredoCpf(): string {
  const s = process.env.CPF_HMAC_SECRET;
  if (!s) throw new Error("CPF_HMAC_SECRET não está definido.");
  return s;
}

export async function listarFuncionarios(empresaId: string): Promise<Funcionario[]> {
  if (!UUID.test(empresaId)) return [];
  return (await rest<LinhaFuncionario[]>(`funcionarios?select=${COLUNAS_FUNCIONARIO}&empresa_id=eq.${empresaId}&order=nome`)).map(funcionario);
}

/** Dos CPFs dados (só dígitos), quais já estão cadastrados nesta empresa. Compara pelo HMAC. */
export async function cpfsJaCadastrados(empresaId: string, cpfs: string[]): Promise<Set<string>> {
  if (!UUID.test(empresaId) || cpfs.length === 0) return new Set();
  const segredo = segredoCpf();
  const existentes = new Set((await rest<Array<{ cpf_hash: string }>>(`funcionarios?select=cpf_hash&empresa_id=eq.${empresaId}`)).map((l) => l.cpf_hash));
  return new Set(cpfs.filter((c) => existentes.has(hashCpf(c, segredo))));
}

/** Grava vários de uma vez. CPF que já existe na empresa é pulado, não duplicado. */
export async function incluirFuncionarios(
  empresaId: string, lista: FuncionarioValido[], autor: string | null, origem: "planilha" | "manual",
): Promise<{ incluidos: number; jaExistiam: number }> {
  if (!UUID.test(empresaId) || lista.length === 0) return { incluidos: 0, jaExistiam: 0 };
  const segredo = segredoCpf();
  const gravados = await rest<Array<{ id: string }>>("funcionarios?on_conflict=empresa_id,cpf_hash&select=id", {
    method: "POST",
    headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
    body: JSON.stringify(lista.map((f) => ({
      empresa_id: empresaId, nome: f.nome, cpf_hash: hashCpf(f.cpf, segredo), cpf_final: cpfFinal(f.cpf),
      nascimento: f.nascimento, setor: f.setor, funcao: f.funcao, admissao: f.admissao,
    }))),
  });
  const incluidos = gravados?.length ?? 0;
  if (incluidos > 0) await auditar(autor, "funcionarios_incluidos", { empresa_id: empresaId, quantidade: incluidos, origem });
  return { incluidos, jaExistiam: lista.length - incluidos };
}

/** O CPF não muda na edição: é ele que identifica a pessoa na votação. */
export async function atualizarFuncionario(empresaId: string, id: string, dados: Omit<FuncionarioValido, "cpf">, autor: string | null): Promise<boolean> {
  if (!UUID.test(empresaId) || !UUID.test(id)) return false;
  const linhas = await rest<Array<{ id: string }>>(`funcionarios?id=eq.${id}&empresa_id=eq.${empresaId}&select=id`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ nome: dados.nome, nascimento: dados.nascimento, setor: dados.setor, funcao: dados.funcao, admissao: dados.admissao }),
  });
  if (!linhas?.length) return false;
  await auditar(autor, "funcionario_editado", { empresa_id: empresaId, funcionario_id: id });
  return true;
}

export async function definirFuncionarioAtivo(empresaId: string, id: string, ativo: boolean, autor: string | null): Promise<boolean> {
  if (!UUID.test(empresaId) || !UUID.test(id)) return false;
  const linhas = await rest<Array<{ id: string }>>(`funcionarios?id=eq.${id}&empresa_id=eq.${empresaId}&select=id`, {
    method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ ativo }),
  });
  if (!linhas?.length) return false;
  await auditar(autor, ativo ? "funcionario_reativado" : "funcionario_desativado", { empresa_id: empresaId, funcionario_id: id });
  return true;
}

/* ---------- eleição e candidatos ---------- */

export type ErroCadastroEleicao = "ja_existe" | "travado" | "ja_candidato" | "funcionario_invalido" | "nao_encontrado";

/** Uma eleição por vez: só cria outra quando a anterior já terminou. O link nasce aqui e não muda. */
export async function criarEleicao(
  empresaId: string, dados: { inicio: string; fim: string; titulares: number; suplentes: number }, autor: string | null,
): Promise<{ ok: true; id: string } | { ok: false; erro: ErroCadastroEleicao }> {
  if (!UUID.test(empresaId)) return { ok: false, erro: "nao_encontrado" };
  const atual = await eleicaoDaEmpresa(empresaId);
  if (atual && Date.parse(atual.fim) > Date.now()) return { ok: false, erro: "ja_existe" };
  const token = `cipa-${randomBytes(12).toString("base64url")}`;
  const [linha] = await rest<Array<{ id: string }>>("eleicoes?select=id", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ empresa_id: empresaId, token, inicio: dados.inicio, fim: dados.fim, titulares: dados.titulares, suplentes: dados.suplentes }),
  });
  if (!linha) throw new Error("O banco não devolveu a eleição criada.");
  await auditar(autor, "eleicao_criada", { empresa_id: empresaId, eleicao_id: linha.id, inicio: dados.inicio, fim: dados.fim });
  return { ok: true, id: linha.id };
}

function erroDeCandidato(e: unknown): ErroCadastroEleicao | null {
  const texto = e instanceof Error ? e.message : "";
  if (texto.includes("já começou")) return "travado";
  if (texto.includes("respondeu 409")) return "ja_candidato";
  return null;
}

/** O banco recusa quando a votação já começou (gatilho trava_candidatos). */
export async function incluirCandidato(
  empresaId: string, eleicaoId: string, funcionarioId: string, apelido: string, autor: string | null,
): Promise<{ ok: true } | { ok: false; erro: ErroCadastroEleicao }> {
  if (!UUID.test(empresaId) || !UUID.test(eleicaoId) || !UUID.test(funcionarioId)) return { ok: false, erro: "nao_encontrado" };
  const [el] = await rest<Array<{ id: string }>>(`eleicoes?select=id&id=eq.${eleicaoId}&empresa_id=eq.${empresaId}`);
  if (!el) return { ok: false, erro: "nao_encontrado" };
  const [f] = await rest<Array<{ id: string }>>(`funcionarios?select=id&id=eq.${funcionarioId}&empresa_id=eq.${empresaId}&ativo=is.true`);
  if (!f) return { ok: false, erro: "funcionario_invalido" };
  try {
    await rest("candidatos", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ eleicao_id: eleicaoId, funcionario_id: funcionarioId, apelido }) });
  } catch (e) {
    const erro = erroDeCandidato(e);
    if (erro) return { ok: false, erro };
    throw e;
  }
  await auditar(autor, "candidato_incluido", { eleicao_id: eleicaoId, funcionario_id: funcionarioId });
  return { ok: true };
}

export async function removerCandidato(
  empresaId: string, eleicaoId: string, candidatoId: string, autor: string | null,
): Promise<{ ok: true } | { ok: false; erro: ErroCadastroEleicao }> {
  if (!UUID.test(empresaId) || !UUID.test(eleicaoId) || !UUID.test(candidatoId)) return { ok: false, erro: "nao_encontrado" };
  const [el] = await rest<Array<{ id: string }>>(`eleicoes?select=id&id=eq.${eleicaoId}&empresa_id=eq.${empresaId}`);
  if (!el) return { ok: false, erro: "nao_encontrado" };
  try {
    const linhas = await rest<Array<{ id: string }>>(`candidatos?id=eq.${candidatoId}&eleicao_id=eq.${eleicaoId}&select=id`, { method: "DELETE", headers: { Prefer: "return=representation" } });
    if (!linhas?.length) return { ok: false, erro: "nao_encontrado" };
  } catch (e) {
    const erro = erroDeCandidato(e);
    if (erro) return { ok: false, erro };
    throw e;
  }
  await auditar(autor, "candidato_removido", { eleicao_id: eleicaoId, candidato_id: candidatoId });
  return { ok: true };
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
