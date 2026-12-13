import { createHash, randomUUID } from "node:crypto";
import { digitos } from "@/lib/documentos";
import { cpfDeTeste, EMPRESAS, FUNCIONARIOS, OFFSET_CPF } from "@/lib/dados/seed";
import type { Funcionario } from "@/lib/dados/tipos";
import { CURSOS } from "./cursos";
import {
  JANELA_AVISO_DIAS,
  NOTA_MINIMA,
  type Avaliacao,
  type Certificado,
  type CertificadoCompleto,
  type Curso,
  type FaseTurma,
  type LinhaTurma,
  type LinhaVencimento,
  type OpTreino,
  type Participante,
  type Presenca,
  type ResumoTurma,
  type SituacaoValidade,
  type Turma,
} from "./tipos";

/*
 * Treinamentos em memória, para a demonstração. As regras ficam aqui, não nas telas:
 * só entra quem está inscrito, a presença só vale com a lista aberta, a prova só com
 * presença e uma vez, e o certificado só sai para quem foi aprovado e assinou.
 */

const SESSAO_MINUTOS = 8 * 60;
const LIMITE_CPF = 5;
const JANELA_MS = 15 * 60 * 1000;
const DIA_MS = 24 * 60 * 60 * 1000;

const INSTRUTOR = { nome: "Rogério Pacheco", qualificacao: "Técnico de Segurança do Trabalho (demonstração)" };
const RT = { nome: "Helena Duarte", qualificacao: "Engenheira de Segurança do Trabalho (demonstração)" };

interface Sessao {
  id: string;
  turmaId: string;
  funcionarioId: string;
  expiraEm: number;
}

interface Estado {
  turmas: Turma[];
  presencas: Presenca[];
  avaliacoes: Avaliacao[];
  certificados: Certificado[];
  sessoes: Map<string, Sessao>;
  falhas: Array<{ chave: string; quando: number }>;
}

function isoDia(offset: number, hora = "08:00"): string {
  const d = new Date(Date.now() + offset * DIA_MS);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${hora}:00-03:00`;
}

/** Soma meses a uma data ISO e devolve aaaa-mm-dd. */
export function somarMeses(iso: string, meses: number): string {
  const d = new Date(iso);
  d.setMonth(d.getMonth() + meses);
  return d.toISOString().slice(0, 10);
}

export function diasAte(validoAte: string, agora = Date.now()): number {
  return Math.ceil((new Date(`${validoAte}T23:59:59-03:00`).getTime() - agora) / DIA_MS);
}

export function situacaoDe(dias: number): SituacaoValidade {
  return dias < 0 ? "vencido" : dias <= JANELA_AVISO_DIAS ? "vence" : "em_dia";
}

function codigoFixo(turmaId: string, funcionarioId: string): string {
  return `KS-${createHash("sha256").update(`${turmaId}:${funcionarioId}`).digest("hex").slice(0, 8).toUpperCase()}`;
}

function criarEstado(): Estado {
  const turma = (id: string, empresaId: string, cursoId: string, offset: number, fase: FaseTurma, inscritos: string[], local: string): Turma => ({
    id,
    empresaId,
    cursoId,
    token: `${id}-${cursoId}`,
    inicio: isoDia(offset),
    local,
    instrutor: INSTRUTOR,
    responsavelTecnico: RT,
    inscritos,
    fase,
  });

  const turmas: Turma[] = [
    // Hoje, com a lista de presença aberta: é a turma para testar.
    { ...turma("t1", "e1", "nr35", 0, "presenca", ["e1f2", "e1f3", "e1f8", "e1f12", "e1f0", "e1f6", "e1f4", "e1f9"], "Sala de treinamento, Metalúrgica Boa Vista"), token: "boa-vista-nr35" },
    // Fecha o ciclo com a eleição: os eleitos da CIPA fazem a NR-5.
    { ...turma("t2", "e3", "nr5", 5, "agendada", ["e3f2", "e3f3", "e3f7"], "Canteiro central, Construtora Vale Verde"), token: "vale-verde-nr5" },
    // Turmas antigas, só para o painel de vencimentos.
    turma("h1", "e1", "nr35", -690, "encerrada", ["e1f2", "e1f3", "e1f8", "e1f12"], "Sala de treinamento, Metalúrgica Boa Vista"),
    turma("h2", "e1", "nr10", -700, "encerrada", ["e1f8", "e1f13"], "Sala de treinamento, Metalúrgica Boa Vista"),
    turma("h3", "e1", "brigada", -400, "encerrada", ["e1f6", "e1f4", "e1f10"], "Pátio, Metalúrgica Boa Vista"),
    turma("h4", "e1", "nr11", -150, "encerrada", ["e1f7", "e1f4"], "Galpão de logística, Metalúrgica Boa Vista"),
  ];

  const presencas: Presenca[] = [];
  const avaliacoes: Avaliacao[] = [];
  const certificados: Certificado[] = [];

  for (const t of turmas.filter((x) => x.id.startsWith("h"))) {
    const curso = CURSOS.find((c) => c.id === t.cursoId)!;
    for (const f of t.inscritos) {
      presencas.push({ turmaId: t.id, funcionarioId: f, quando: t.inicio });
      avaliacoes.push({ turmaId: t.id, funcionarioId: f, acertos: 5, total: 5, nota: 10, aprovado: true });
      certificados.push({ codigo: codigoFixo(t.id, f), turmaId: t.id, funcionarioId: f, emitidoEm: t.inicio, validoAte: somarMeses(t.inicio, curso.validadeMeses) });
    }
  }
  // Três pessoas já escanearam o QR code da sala hoje.
  for (const f of ["e1f2", "e1f3", "e1f8"]) presencas.push({ turmaId: "t1", funcionarioId: f, quando: isoDia(0, "08:02") });

  return { turmas, presencas, avaliacoes, certificados, sessoes: new Map(), falhas: [] };
}

const g = globalThis as unknown as { __keroseg_treinos?: Estado };
function estado(): Estado {
  g.__keroseg_treinos ??= criarEstado();
  return g.__keroseg_treinos;
}

/** Só para os testes: volta ao seed. */
export function reiniciar(): void {
  g.__keroseg_treinos = criarEstado();
}

const CPF_INDEX = new Map<string, string>(
  FUNCIONARIOS.map((f) => [digitos(cpfDeTeste(Number(f.id.replace(/^e\d+f/, "")) + (OFFSET_CPF[f.empresaId] ?? 0))), f.id]),
);

function funcionario(id: string): Funcionario | undefined {
  return FUNCIONARIOS.find((f) => f.id === id);
}

function semGabarito(c: Curso): Omit<Curso, "questoes"> {
  return { id: c.id, norma: c.norma, nome: c.nome, cargaHoras: c.cargaHoras, validadeMeses: c.validadeMeses, conteudo: c.conteudo };
}

export function buscarCurso(id: string): Curso | undefined {
  return CURSOS.find((c) => c.id === id);
}

export function listarTurmas(): Turma[] {
  return [...estado().turmas].sort((a, b) => b.inicio.localeCompare(a.inicio));
}

export function turmasDaEmpresa(empresaId: string): Turma[] {
  return listarTurmas().filter((t) => t.empresaId === empresaId);
}

export function buscarTurma(id: string): Turma | undefined {
  return estado().turmas.find((t) => t.id === id);
}

export function turmaPorToken(token: string): Turma | undefined {
  return estado().turmas.find((t) => t.token === token);
}

export function resumoTurma(turmaId: string): ResumoTurma {
  const s = estado();
  const t = buscarTurma(turmaId);
  const av = s.avaliacoes.filter((a) => a.turmaId === turmaId);
  return {
    inscritos: t?.inscritos.length ?? 0,
    presentes: s.presencas.filter((p) => p.turmaId === turmaId).length,
    avaliados: av.length,
    aprovados: av.filter((a) => a.aprovado).length,
    certificados: s.certificados.filter((c) => c.turmaId === turmaId).length,
  };
}

export function listaDaTurma(turmaId: string): LinhaTurma[] {
  const s = estado();
  const t = buscarTurma(turmaId);
  if (!t) return [];
  return t.inscritos
    .map((id) => funcionario(id))
    .filter((f): f is Funcionario => Boolean(f))
    .map((f) => {
      const av = s.avaliacoes.find((a) => a.turmaId === turmaId && a.funcionarioId === f.id);
      return {
        funcionarioId: f.id,
        nome: f.nome,
        setor: f.setor,
        funcao: f.funcao,
        presenteEm: s.presencas.find((p) => p.turmaId === turmaId && p.funcionarioId === f.id)?.quando ?? null,
        nota: av?.nota ?? null,
        aprovado: av?.aprovado ?? null,
        certificado: s.certificados.find((c) => c.turmaId === turmaId && c.funcionarioId === f.id)?.codigo ?? null,
      };
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

/** Só a KeroSeg (quem conduz a turma) muda a fase. */
export function mudarFase(turmaId: string, fase: FaseTurma): boolean {
  const t = buscarTurma(turmaId);
  if (!t) return false;
  t.fase = fase;
  return true;
}

export function entrar(token: string, cpf: string, nascimento: string): OpTreino<{ sessaoId: string; expiraEm: string }> {
  const s = estado();
  const t = turmaPorToken(token);
  if (!t) return { ok: false, erro: "link_invalido" };

  const chave = `${t.id}:${digitos(cpf)}`;
  const agora = Date.now();
  if (s.falhas.filter((f) => f.chave === chave && agora - f.quando < JANELA_MS).length >= LIMITE_CPF) return { ok: false, erro: "bloqueado" };

  const f = funcionario(CPF_INDEX.get(digitos(cpf)) ?? "");
  if (!f || f.empresaId !== t.empresaId || f.nascimento !== nascimento) {
    s.falhas.push({ chave, quando: agora });
    return { ok: false, erro: "credenciais" };
  }
  if (!t.inscritos.includes(f.id)) return { ok: false, erro: "nao_inscrito" };

  const sessao: Sessao = { id: randomUUID(), turmaId: t.id, funcionarioId: f.id, expiraEm: agora + SESSAO_MINUTOS * 60 * 1000 };
  s.sessoes.set(sessao.id, sessao);
  return { ok: true, dados: { sessaoId: sessao.id, expiraEm: new Date(sessao.expiraEm).toISOString() } };
}

function sessaoViva(sessaoId: string): Sessao | undefined {
  const x = estado().sessoes.get(sessaoId);
  return x && x.expiraEm > Date.now() ? x : undefined;
}

export function participante(sessaoId: string): Participante | undefined {
  const s = estado();
  const x = sessaoViva(sessaoId);
  if (!x) return undefined;
  const turma = buscarTurma(x.turmaId);
  const f = funcionario(x.funcionarioId);
  const curso = turma ? buscarCurso(turma.cursoId) : undefined;
  if (!turma || !f || !curso) return undefined;
  return {
    funcionarioId: f.id,
    nome: f.nome,
    empresa: EMPRESAS.find((e) => e.id === turma.empresaId)?.razaoSocial ?? "",
    turma,
    curso: semGabarito(curso),
    questoes: curso.questoes.map(({ pergunta, opcoes }) => ({ pergunta, opcoes })),
    presenteEm: s.presencas.find((p) => p.turmaId === turma.id && p.funcionarioId === f.id)?.quando ?? null,
    avaliacao: s.avaliacoes.find((a) => a.turmaId === turma.id && a.funcionarioId === f.id) ?? null,
    certificado: s.certificados.find((c) => c.turmaId === turma.id && c.funcionarioId === f.id) ?? null,
  };
}

export function registrarPresenca(sessaoId: string): OpTreino<{ quando: string }> {
  const s = estado();
  const x = sessaoViva(sessaoId);
  if (!x) return { ok: false, erro: "sessao_invalida" };
  const t = buscarTurma(x.turmaId)!;
  const ja = s.presencas.find((p) => p.turmaId === t.id && p.funcionarioId === x.funcionarioId);
  if (ja) return { ok: true, dados: { quando: ja.quando } };
  if (t.fase !== "presenca") return { ok: false, erro: "fora_da_fase" };
  const quando = new Date().toISOString();
  s.presencas.push({ turmaId: t.id, funcionarioId: x.funcionarioId, quando });
  return { ok: true, dados: { quando } };
}

export function enviarProva(sessaoId: string, respostas: number[]): OpTreino<Avaliacao> {
  const s = estado();
  const x = sessaoViva(sessaoId);
  if (!x) return { ok: false, erro: "sessao_invalida" };
  const t = buscarTurma(x.turmaId)!;
  const curso = buscarCurso(t.cursoId)!;
  if (t.fase !== "avaliacao") return { ok: false, erro: "fora_da_fase" };
  if (!s.presencas.some((p) => p.turmaId === t.id && p.funcionarioId === x.funcionarioId)) return { ok: false, erro: "sem_presenca" };
  if (s.avaliacoes.some((a) => a.turmaId === t.id && a.funcionarioId === x.funcionarioId)) return { ok: false, erro: "ja_fez" };

  const total = curso.questoes.length;
  const acertos = curso.questoes.filter((q, i) => respostas[i] === q.certa).length;
  const nota = Math.round((acertos / total) * 100) / 10;
  const av: Avaliacao = { turmaId: t.id, funcionarioId: x.funcionarioId, acertos, total, nota, aprovado: nota >= NOTA_MINIMA };
  s.avaliacoes.push(av);
  return { ok: true, dados: av };
}

/** O trabalhador assina o recebimento e o certificado é emitido. Só para quem foi aprovado. */
export function assinarCertificado(sessaoId: string): OpTreino<Certificado> {
  const s = estado();
  const x = sessaoViva(sessaoId);
  if (!x) return { ok: false, erro: "sessao_invalida" };
  const t = buscarTurma(x.turmaId)!;
  const curso = buscarCurso(t.cursoId)!;
  const ja = s.certificados.find((c) => c.turmaId === t.id && c.funcionarioId === x.funcionarioId);
  if (ja) return { ok: true, dados: ja };
  const av = s.avaliacoes.find((a) => a.turmaId === t.id && a.funcionarioId === x.funcionarioId);
  if (!av?.aprovado) return { ok: false, erro: "reprovado" };
  const emitidoEm = new Date().toISOString();
  const cert: Certificado = {
    codigo: `KS-${randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()}`,
    turmaId: t.id,
    funcionarioId: x.funcionarioId,
    emitidoEm,
    validoAte: somarMeses(emitidoEm, curso.validadeMeses),
  };
  s.certificados.push(cert);
  return { ok: true, dados: cert };
}

export function buscarCertificado(codigo: string): CertificadoCompleto | undefined {
  const s = estado();
  const cert = s.certificados.find((c) => c.codigo === codigo.toUpperCase());
  const turma = cert ? buscarTurma(cert.turmaId) : undefined;
  const curso = turma ? buscarCurso(turma.cursoId) : undefined;
  const f = cert ? funcionario(cert.funcionarioId) : undefined;
  const empresa = turma ? EMPRESAS.find((e) => e.id === turma.empresaId) : undefined;
  if (!cert || !turma || !curso || !f || !empresa) return undefined;
  return {
    certificado: cert,
    turma,
    curso: semGabarito(curso),
    empresa: { razaoSocial: empresa.razaoSocial, cnpj: empresa.cnpj },
    trabalhador: { nome: f.nome, cpfFinal: f.cpfFinal, funcao: f.funcao },
    nota: s.avaliacoes.find((a) => a.turmaId === turma.id && a.funcionarioId === f.id)?.nota ?? null,
  };
}

/** O certificado mais recente de cada pessoa em cada curso, do que vence primeiro ao que vence por último. */
export function vencimentos(empresaId: string): LinhaVencimento[] {
  const s = estado();
  const ultimo = new Map<string, { cert: Certificado; turma: Turma }>();
  for (const cert of s.certificados) {
    const turma = buscarTurma(cert.turmaId);
    if (!turma || turma.empresaId !== empresaId) continue;
    const chave = `${cert.funcionarioId}:${turma.cursoId}`;
    const atual = ultimo.get(chave);
    if (!atual || cert.validoAte > atual.cert.validoAte) ultimo.set(chave, { cert, turma });
  }
  return [...ultimo.values()]
    .map(({ cert, turma }) => {
      const f = funcionario(cert.funcionarioId)!;
      const curso = buscarCurso(turma.cursoId)!;
      const dias = diasAte(cert.validoAte);
      return { codigo: cert.codigo, funcionarioId: f.id, nome: f.nome, setor: f.setor, funcao: f.funcao, cursoId: curso.id, norma: curso.norma, curso: curso.nome, validoAte: cert.validoAte, dias, situacao: situacaoDe(dias) };
    })
    .sort((a, b) => a.dias - b.dias);
}

/** Demonstração: inscritos da turma, com CPF e nascimento para entrar. */
export function participantesDeTeste(token: string, limite = 4): Array<{ nome: string; cpf: string; nascimento: string; situacao: string }> {
  const s = estado();
  const t = turmaPorToken(token);
  if (!t) return [];
  return t.inscritos.slice(0, 8).map((id) => {
    const f = funcionario(id)!;
    const presente = s.presencas.some((p) => p.turmaId === t.id && p.funcionarioId === id);
    return { nome: f.nome, cpf: cpfDeTeste(Number(id.replace(/^e\d+f/, "")) + (OFFSET_CPF[f.empresaId] ?? 0)), nascimento: f.nascimento, situacao: presente ? "presença já registrada" : "sem presença" };
  }).sort((a, b) => b.situacao.localeCompare(a.situacao)).slice(0, limite);
}
