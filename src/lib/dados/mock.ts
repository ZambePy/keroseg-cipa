import "server-only";
import { randomUUID } from "node:crypto";
import { cpfDeTeste, CANDIDATOS, ELEICOES, EMPRESAS, FUNCIONARIOS, JA_VOTARAM_EL1, JA_VOTARAM_EL3, OFFSET_CPF } from "./seed";
import type {
  Andamento,
  Candidato,
  Eleicao,
  Empresa,
  Funcionario,
  Participacao,
  Resultado,
  ResultadoOperacao,
  SessaoVoto,
  Voto,
} from "./tipos";
import { digitos } from "@/lib/documentos";

/*
 * Repositório de demonstração, em memória, só no servidor.
 * Segue as mesmas regras que o banco vai ter (docs/prompt-sistema-real.md):
 *   - participação e voto gravados juntos, em tabelas separadas, sem coluna em comum;
 *   - voto sem horário e inserido em posição aleatória;
 *   - período conferido no servidor, nunca no celular;
 *   - resultado só depois do fim; andamento sem contagem;
 *   - limite de tentativas por CPF (5 em 15 min) e por IP (20).
 * Os dados voltam ao seed quando o servidor reinicia.
 */

const SESSAO_MINUTOS = 15;
const LIMITE_CPF = 5;
const LIMITE_IP = 20;
const JANELA_MS = 15 * 60 * 1000;

interface Sessao {
  id: string;
  eleicaoId: string;
  funcionarioId: string;
  expiraEm: number;
  usada: boolean;
}

interface Tentativa {
  eleicaoId: string;
  cpfHash: string;
  ipHash: string;
  quando: number;
  sucesso: boolean;
}

interface Estado {
  empresas: Empresa[];
  funcionarios: Funcionario[];
  candidatos: Candidato[];
  eleicoes: Eleicao[];
  participacao: Participacao[];
  votos: Voto[];
  sessoes: Map<string, Sessao>;
  tentativas: Tentativa[];
  /** cpf -> funcionarioId, o que o banco faria com cpf_hash */
  cpfIndex: Map<string, string>;
}

function hoje(): string {
  return new Date().toISOString().slice(0, 10);
}

function inserirEmbaralhado(votos: Voto[], voto: Voto): void {
  const pos = Math.floor(Math.random() * (votos.length + 1));
  votos.splice(pos, 0, voto);
}

function criarEstado(): Estado {
  const votos: Voto[] = [];
  const participacao: Participacao[] = [];
  const registrar = (eleicaoId: string, lista: Array<[string, string | null]>, diasAtras: number) => {
    const d = new Date();
    d.setDate(d.getDate() - diasAtras);
    const dia = d.toISOString().slice(0, 10);
    for (const [funcionarioId, candidatoId] of lista) {
      participacao.push({ eleicaoId, funcionarioId, dia });
      inserirEmbaralhado(votos, { id: randomUUID(), eleicaoId, candidatoId });
    }
  };
  registrar("el1", JA_VOTARAM_EL1, 0);
  registrar("el3", JA_VOTARAM_EL3, 5);

  const cpfIndex = new Map<string, string>();
  for (const f of FUNCIONARIOS) {
    const i = Number(f.id.replace(/^e\d+f/, ""));
    cpfIndex.set(cpfDeTeste(i + (OFFSET_CPF[f.empresaId] ?? 0)), f.id);
  }

  return {
    empresas: [...EMPRESAS],
    funcionarios: [...FUNCIONARIOS],
    candidatos: [...CANDIDATOS],
    eleicoes: [...ELEICOES],
    participacao,
    votos,
    sessoes: new Map(),
    tentativas: [],
    cpfIndex,
  };
}

/* Sobrevive ao hot reload do Next em desenvolvimento. */
const g = globalThis as unknown as { __keroseg_mock?: Estado };
function estado(): Estado {
  if (!g.__keroseg_mock) g.__keroseg_mock = criarEstado();
  return g.__keroseg_mock;
}

function agora(): number {
  return Date.now();
}

export function periodo(e: Eleicao): "agendada" | "aberta" | "encerrada" {
  const t = agora();
  if (t < Date.parse(e.inicio)) return "agendada";
  if (t <= Date.parse(e.fim)) return "aberta";
  return "encerrada";
}

/* ---------- leitura ---------- */

export function listarEmpresas(): Empresa[] {
  return estado().empresas;
}

export function buscarEmpresa(id: string): Empresa | undefined {
  return estado().empresas.find((e) => e.id === id);
}

export function eleicaoDaEmpresa(empresaId: string): Eleicao | undefined {
  return estado().eleicoes.find((e) => e.empresaId === empresaId);
}

export function eleicaoPorToken(token: string): Eleicao | undefined {
  return estado().eleicoes.find((e) => e.token === token);
}

export function buscarEleicao(id: string): Eleicao | undefined {
  return estado().eleicoes.find((e) => e.id === id);
}

export function funcionariosDaEmpresa(empresaId: string): Funcionario[] {
  return estado().funcionarios.filter((f) => f.empresaId === empresaId);
}

export function candidatosDaEleicao(eleicaoId: string): Array<Candidato & { funcionario: Funcionario }> {
  const s = estado();
  return s.candidatos
    .filter((c) => c.eleicaoId === eleicaoId)
    .map((c) => ({ ...c, funcionario: s.funcionarios.find((f) => f.id === c.funcionarioId)! }));
}

function jaVotou(eleicaoId: string, funcionarioId: string): Participacao | undefined {
  return estado().participacao.find((p) => p.eleicaoId === eleicaoId && p.funcionarioId === funcionarioId);
}

/** Só para RH e KeroSeg. Nunca devolve contagem de votos. */
export function andamento(eleicaoId: string): Andamento | undefined {
  const s = estado();
  const el = s.eleicoes.find((e) => e.id === eleicaoId);
  if (!el) return undefined;
  const funcs = funcionariosDaEmpresa(el.empresaId);
  const linhas = funcs
    .map((f) => ({
      funcionarioId: f.id,
      nome: f.nome,
      setor: f.setor,
      funcao: f.funcao,
      votouEm: jaVotou(eleicaoId, f.id)?.dia ?? null,
    }))
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  const setores = [...new Set(funcs.map((f) => f.setor))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  const porSetor = setores.map((setor) => {
    const doSetor = linhas.filter((l) => l.setor === setor);
    return { setor, total: doSetor.length, votaram: doSetor.filter((l) => l.votouEm).length };
  });
  const inicioDia = new Date();
  inicioDia.setHours(0, 0, 0, 0);
  const bloqueiosHoje = s.tentativas.filter((t) => t.eleicaoId === eleicaoId && !t.sucesso && t.quando >= inicioDia.getTime()).length;
  return {
    total: funcs.length,
    votaram: linhas.filter((l) => l.votouEm).length,
    porSetor,
    linhas,
    bloqueiosHoje: Math.floor(bloqueiosHoje / LIMITE_CPF),
  };
}

/** Falha antes do fim: a regra fica aqui, não na tela. */
export function resultado(eleicaoId: string): Resultado | undefined {
  const s = estado();
  const el = s.eleicoes.find((e) => e.id === eleicaoId);
  if (!el || periodo(el) !== "encerrada") return undefined;
  const votos = s.votos.filter((v) => v.eleicaoId === eleicaoId);
  const total = funcionariosDaEmpresa(el.empresaId).length;
  const linhas = candidatosDaEleicao(eleicaoId)
    .map((c) => ({
      candidatoId: c.id,
      apelido: c.apelido,
      nome: c.funcionario.nome,
      setor: c.funcionario.setor,
      admissao: c.funcionario.admissao,
      votos: votos.filter((v) => v.candidatoId === c.id).length,
    }))
    .sort((a, b) => b.votos - a.votos || a.admissao.localeCompare(b.admissao));
  const comPapel = linhas.map((l, i, arr) => ({
    candidatoId: l.candidatoId,
    apelido: l.apelido,
    nome: l.nome,
    setor: l.setor,
    votos: l.votos,
    papel: i < el.titulares ? ("titular" as const) : i < el.titulares + (el.suplentes ?? el.titulares) ? ("suplente" as const) : null,
    desempatePorTempo: arr.some((o, j) => j !== i && o.votos === l.votos),
  }));
  return {
    totalVotos: votos.length,
    brancos: votos.filter((v) => v.candidatoId === null).length,
    participacaoPct: total ? Math.round((votos.length / total) * 100) : 0,
    titulares: el.titulares,
    linhas: comPapel,
  };
}

/* ---------- escrita: o único caminho ---------- */

function contarFalhas(s: Estado, filtro: (t: Tentativa) => boolean): number {
  const limite = agora() - JANELA_MS;
  return s.tentativas.filter((t) => !t.sucesso && t.quando >= limite && filtro(t)).length;
}

export function iniciarVotacao(token: string, cpf: string, nascimento: string, ipHash: string): ResultadoOperacao<SessaoVoto> {
  const s = estado();
  const el = s.eleicoes.find((e) => e.token === token);
  if (!el) return { ok: false, erro: "link_invalido" };
  const p = periodo(el);
  if (p !== "aberta") return { ok: false, erro: "fora_do_periodo" };

  const cpfHash = digitos(cpf); // no banco: HMAC-SHA256(cpf, CPF_HMAC_SECRET)
  if (contarFalhas(s, (t) => t.eleicaoId === el.id && t.cpfHash === cpfHash) >= LIMITE_CPF) return { ok: false, erro: "bloqueado" };
  if (contarFalhas(s, (t) => t.ipHash === ipHash) >= LIMITE_IP) return { ok: false, erro: "bloqueado" };

  const funcionarioId = s.cpfIndex.get(cpfHash);
  const f = funcionarioId ? s.funcionarios.find((x) => x.id === funcionarioId) : undefined;
  const confere = f && f.empresaId === el.empresaId && f.nascimento === nascimento;
  s.tentativas.push({ eleicaoId: el.id, cpfHash, ipHash, quando: agora(), sucesso: Boolean(confere) });
  if (!confere) return { ok: false, erro: "credenciais" };

  if (jaVotou(el.id, f.id)) return { ok: false, erro: "ja_votou" };

  const sessao: Sessao = {
    id: randomUUID(),
    eleicaoId: el.id,
    funcionarioId: f.id,
    expiraEm: agora() + SESSAO_MINUTOS * 60 * 1000,
    usada: false,
  };
  s.sessoes.set(sessao.id, sessao);
  const empresa = s.empresas.find((e) => e.id === el.empresaId)!;
  return {
    ok: true,
    dados: {
      sessaoId: sessao.id,
      funcionarioId: f.id,
      nome: f.nome,
      empresa: empresa.razaoSocial,
      candidatos: candidatosDaEleicao(el.id).map((c) => ({
        id: c.id,
        apelido: c.apelido,
        nome: c.funcionario.nome,
        setor: c.funcionario.setor,
      })),
      expiraEm: new Date(sessao.expiraEm).toISOString(),
    },
  };
}

export function sessaoValida(sessaoId: string): SessaoVoto | undefined {
  const s = estado();
  const sessao = s.sessoes.get(sessaoId);
  if (!sessao || sessao.usada || sessao.expiraEm < agora()) return undefined;
  const el = s.eleicoes.find((e) => e.id === sessao.eleicaoId)!;
  const f = s.funcionarios.find((x) => x.id === sessao.funcionarioId)!;
  const empresa = s.empresas.find((e) => e.id === el.empresaId)!;
  return {
    sessaoId: sessao.id,
    funcionarioId: f.id,
    nome: f.nome,
    empresa: empresa.razaoSocial,
    candidatos: candidatosDaEleicao(el.id).map((c) => ({ id: c.id, apelido: c.apelido, nome: c.funcionario.nome, setor: c.funcionario.setor })),
    expiraEm: new Date(sessao.expiraEm).toISOString(),
  };
}

/** Uma transação: valida tudo, grava participação + voto, consome a sessão. Devolve o comprovante. */
export function registrarVoto(sessaoId: string, candidatoId: string | null): ResultadoOperacao<{ comprovante: string }> {
  const s = estado();
  const sessao = s.sessoes.get(sessaoId);
  if (!sessao || sessao.usada || sessao.expiraEm < agora()) return { ok: false, erro: "sessao_invalida" };
  const el = s.eleicoes.find((e) => e.id === sessao.eleicaoId)!;
  if (periodo(el) !== "aberta") return { ok: false, erro: "fora_do_periodo" };
  if (candidatoId !== null && !s.candidatos.some((c) => c.id === candidatoId && c.eleicaoId === el.id)) {
    return { ok: false, erro: "candidato_invalido" };
  }
  if (jaVotou(el.id, sessao.funcionarioId)) return { ok: false, erro: "ja_votou" };

  s.participacao.push({ eleicaoId: el.id, funcionarioId: sessao.funcionarioId, dia: hoje() });
  inserirEmbaralhado(s.votos, { id: randomUUID(), eleicaoId: el.id, candidatoId });
  sessao.usada = true;
  s.sessoes.delete(sessaoId);

  // O comprovante não fica gravado junto ao voto.
  const comprovante = `CIPA-${randomUUID().slice(0, 8).toUpperCase()}`;
  return { ok: true, dados: { comprovante } };
}

/** Só a KeroSeg. Trava quando a votação já começou. */
export function definirPeriodo(eleicaoId: string, inicio: string, fim: string): { ok: true } | { ok: false; erro: string } {
  const s = estado();
  const el = s.eleicoes.find((e) => e.id === eleicaoId);
  if (!el) return { ok: false, erro: "Eleição não encontrada." };
  if (Date.parse(fim) <= Date.parse(inicio)) return { ok: false, erro: "O fim precisa ser depois do início." };
  el.inicio = inicio;
  el.fim = fim;
  return { ok: true };
}

/** Só para a demonstração: CPF e nascimento de quem ainda não votou. */
export function eleitoresDeTeste(token: string, limite = 3): Array<{ nome: string; cpf: string; nascimento: string }> {
  const s = estado();
  const el = s.eleicoes.find((e) => e.id === eleicaoPorToken(token)?.id);
  if (!el) return [];
  const offset = OFFSET_CPF[el.empresaId] ?? 0;
  return funcionariosDaEmpresa(el.empresaId)
    .filter((f) => !jaVotou(el.id, f.id))
    .slice(0, limite)
    .map((f) => ({
      nome: f.nome,
      cpf: cpfDeTeste(Number(f.id.replace(/^e\d+f/, "")) + offset),
      nascimento: f.nascimento,
    }));
}
