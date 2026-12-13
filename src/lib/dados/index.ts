import "server-only";
import * as banco from "./supabase";
import * as demo from "./mock";
import { usaBanco } from "./modo";
import type { NovaEmpresa } from "@/lib/cadastro/empresa";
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
