import "server-only";
import * as banco from "./supabase";
import * as demo from "./mock";
import { usaBanco } from "./modo";
import type { NovaEmpresa } from "@/lib/cadastro/empresa";
import type { FuncionarioValido } from "@/lib/cadastro/funcionarios";
import type { ErroCadastroEleicao } from "./supabase";
import type { Andamento, Candidato, Eleicao, Empresa, Funcionario, Resultado, ResultadoOperacao, SessaoVoto } from "./tipos";

/*
 * A porta de entrada dos dados. As telas chamam só estas funções; elas usam o banco
 * (supabase.ts) quando ele está configurado e os dados de demonstração (mock.ts) quando não.
 * As regras são as mesmas dos dois lados.
 */

export { periodo } from "./mock";
export { usaBanco };

export async function listarEmpresas(): Promise<Empresa[]> {
  return usaBanco() ? banco.listarEmpresas() : demo.listarEmpresas();
}

export async function buscarEmpresa(id: string): Promise<Empresa | undefined> {
  return usaBanco() ? banco.buscarEmpresa(id) : demo.buscarEmpresa(id);
}

/** Só com o banco ligado: a demonstração não guarda cadastro. */
export async function criarEmpresa(dados: NovaEmpresa, autor: string | null): Promise<{ ok: true; id: string } | { ok: false; erro: "cnpj_duplicado" | "demonstracao" }> {
  return usaBanco() ? banco.criarEmpresa(dados, autor) : { ok: false, erro: "demonstracao" };
}

export async function definirLogoEmpresa(empresaId: string, caminho: string | null, autor: string | null): Promise<{ ok: true; anterior: string | null } | { ok: false; erro: "nao_encontrado" | "demonstracao" }> {
  return usaBanco() ? banco.definirLogoEmpresa(empresaId, caminho, autor) : { ok: false, erro: "demonstracao" };
}

export async function atualizarPerfil(userId: string | null, campos: { nome?: string; fotoCaminho?: string | null }): Promise<{ ok: true; fotoAnterior: string | null } | { ok: false; erro: "nao_encontrado" | "demonstracao" }> {
  return usaBanco() && userId ? banco.atualizarPerfil(userId, campos) : { ok: false, erro: "demonstracao" };
}

/* Cadastros da KeroSeg. Na demonstração nada é gravado: as funções avisam com "demonstracao". */

export type ErroCadastro = ErroCadastroEleicao | "demonstracao";
const SEM_BANCO = { ok: false, erro: "demonstracao" } as const;

export async function listarFuncionarios(empresaId: string): Promise<Funcionario[]> {
  return usaBanco() ? banco.listarFuncionarios(empresaId) : demo.funcionariosDaEmpresa(empresaId);
}

export async function cpfsJaCadastrados(empresaId: string, cpfs: string[]): Promise<Set<string>> {
  return usaBanco() ? banco.cpfsJaCadastrados(empresaId, cpfs) : new Set();
}

export async function incluirFuncionarios(
  empresaId: string, lista: FuncionarioValido[], autor: string | null, origem: "planilha" | "manual",
): Promise<{ ok: true; incluidos: number; jaExistiam: number } | { ok: false; erro: "demonstracao" }> {
  return usaBanco() ? { ok: true, ...(await banco.incluirFuncionarios(empresaId, lista, autor, origem)) } : SEM_BANCO;
}

export async function atualizarFuncionario(
  empresaId: string, id: string, dados: Omit<FuncionarioValido, "cpf">, autor: string | null,
): Promise<{ ok: true } | { ok: false; erro: ErroCadastro }> {
  if (!usaBanco()) return SEM_BANCO;
  return (await banco.atualizarFuncionario(empresaId, id, dados, autor)) ? { ok: true } : { ok: false, erro: "nao_encontrado" };
}

export async function definirFuncionarioAtivo(
  empresaId: string, id: string, ativo: boolean, autor: string | null,
): Promise<{ ok: true } | { ok: false; erro: ErroCadastro }> {
  if (!usaBanco()) return SEM_BANCO;
  return (await banco.definirFuncionarioAtivo(empresaId, id, ativo, autor)) ? { ok: true } : { ok: false, erro: "nao_encontrado" };
}

export async function criarEleicao(
  empresaId: string, dados: { inicio: string; fim: string; titulares: number; suplentes: number }, autor: string | null,
): Promise<{ ok: true; id: string } | { ok: false; erro: ErroCadastro }> {
  return usaBanco() ? banco.criarEleicao(empresaId, dados, autor) : SEM_BANCO;
}

export async function incluirCandidato(
  empresaId: string, eleicaoId: string, funcionarioId: string, apelido: string, autor: string | null,
): Promise<{ ok: true } | { ok: false; erro: ErroCadastro }> {
  return usaBanco() ? banco.incluirCandidato(empresaId, eleicaoId, funcionarioId, apelido, autor) : SEM_BANCO;
}

export async function removerCandidato(
  empresaId: string, eleicaoId: string, candidatoId: string, autor: string | null,
): Promise<{ ok: true } | { ok: false; erro: ErroCadastro }> {
  return usaBanco() ? banco.removerCandidato(empresaId, eleicaoId, candidatoId, autor) : SEM_BANCO;
}

export async function eleicaoDaEmpresa(empresaId: string): Promise<Eleicao | undefined> {
  return usaBanco() ? banco.eleicaoDaEmpresa(empresaId) : demo.eleicaoDaEmpresa(empresaId);
}

export async function eleicaoPorToken(token: string): Promise<Eleicao | undefined> {
  return usaBanco() ? banco.eleicaoPorToken(token) : demo.eleicaoPorToken(token);
}

export async function candidatosDaEleicao(eleicaoId: string): Promise<Array<Candidato & { funcionario: Funcionario }>> {
  return usaBanco() ? banco.candidatosDaEleicao(eleicaoId) : demo.candidatosDaEleicao(eleicaoId);
}

/** Só para RH e KeroSeg. Nunca devolve contagem de votos. */
export async function andamento(eleicaoId: string): Promise<Andamento | undefined> {
  return usaBanco() ? banco.andamento(eleicaoId) : demo.andamento(eleicaoId);
}

/** Antes do fim da votação, volta `undefined`: a regra fica nos dados, não na tela. */
export async function resultado(eleicaoId: string): Promise<Resultado | undefined> {
  return usaBanco() ? banco.resultado(eleicaoId) : demo.resultado(eleicaoId);
}

export async function iniciarVotacao(token: string, cpf: string, nascimento: string, ipHash: string): Promise<ResultadoOperacao<SessaoVoto>> {
  return usaBanco() ? banco.iniciarVotacao(token, cpf, nascimento, ipHash) : demo.iniciarVotacao(token, cpf, nascimento, ipHash);
}

export async function sessaoValida(sessaoId: string): Promise<SessaoVoto | undefined> {
  return usaBanco() ? banco.sessaoValida(sessaoId) : demo.sessaoValida(sessaoId);
}

export async function registrarVoto(sessaoId: string, candidatoId: string | null): Promise<ResultadoOperacao<{ comprovante: string }>> {
  return usaBanco() ? banco.registrarVoto(sessaoId, candidatoId) : demo.registrarVoto(sessaoId, candidatoId);
}

export async function definirPeriodo(eleicaoId: string, inicio: string, fim: string): Promise<{ ok: true } | { ok: false; erro: string }> {
  return usaBanco() ? banco.definirPeriodo(eleicaoId, inicio, fim) : demo.definirPeriodo(eleicaoId, inicio, fim);
}

export async function eleitoresDeTeste(token: string, limite = 3): Promise<Array<{ nome: string; cpf: string; nascimento: string }>> {
  return usaBanco() ? banco.eleitoresDeTeste(token, limite) : demo.eleitoresDeTeste(token, limite);
}
