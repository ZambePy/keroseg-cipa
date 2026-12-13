"use server";

import { revalidatePath } from "next/cache";
import {
  CAMPOS_FUNCIONARIO, conferirFuncionario, hojeEmBrasilia, lerPlanilha,
  type CampoFuncionario, type ErrosFuncionario, type LinhaComErro,
} from "@/lib/cadastro/funcionarios";
import { atualizarFuncionario, buscarEmpresa, cpfsJaCadastrados, definirFuncionarioAtivo, incluirFuncionarios } from "@/lib/dados";
import { lerSessaoPainel } from "@/lib/sessao";

/* Só a KeroSeg mexe no cadastro de funcionários. O CPF nunca volta para a tela. */

const TAMANHO_MAXIMO = 900_000;
const SEM_BANCO = "Na demonstração o cadastro não é guardado. Ligue o banco para cadastrar.";

async function autorizado(empresaId: string) {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "keroseg") return null;
  return (await buscarEmpresa(empresaId)) ? sessao : null;
}

function atualizar(empresaId: string) {
  revalidatePath(`/admin/empresas/${empresaId}`);
  revalidatePath(`/admin/empresas/${empresaId}/funcionarios`);
  revalidatePath("/admin");
}

export interface PreviaPlanilha {
  erroGeral?: string;
  total: number;
  /** Linhas certas que ainda não estão cadastradas: são as que serão gravadas. */
  novos: number;
  jaCadastrados: number;
  erros: LinhaComErro[];
  amostra: Array<{ linha: number; nome: string; setor: string; funcao: string }>;
}

async function conferir(empresaId: string, texto: string) {
  if (texto.length > TAMANHO_MAXIMO) return { erroGeral: "Arquivo grande demais. Divida a planilha em partes." };
  const leitura = lerPlanilha(texto, hojeEmBrasilia());
  if (leitura.erroGeral) return { erroGeral: leitura.erroGeral };
  const ja = await cpfsJaCadastrados(empresaId, leitura.validas.map((v) => v.cpf));
  return { erroGeral: null, leitura, novas: leitura.validas.filter((v) => !ja.has(v.cpf)), jaCadastrados: ja.size } as const;
}

/** Só confere: nada é gravado. */
export async function conferirPlanilha(empresaId: string, texto: string): Promise<PreviaPlanilha> {
  const vazio = { total: 0, novos: 0, jaCadastrados: 0, erros: [], amostra: [] };
  if (!(await autorizado(empresaId))) return { ...vazio, erroGeral: "Sem permissão." };
  const r = await conferir(empresaId, texto);
  if (r.erroGeral !== null) return { ...vazio, erroGeral: r.erroGeral };
  return {
    total: r.leitura.total,
    novos: r.novas.length,
    jaCadastrados: r.jaCadastrados,
    erros: r.leitura.erros.slice(0, 200),
    amostra: r.novas.slice(0, 5).map((v) => ({ linha: v.linha, nome: v.nome, setor: v.setor, funcao: v.funcao })),
  };
}

/** Confere de novo no servidor e grava só as linhas certas e novas. */
export async function gravarPlanilha(empresaId: string, texto: string): Promise<{ ok: true; incluidos: number } | { ok: false; erro: string }> {
  const sessao = await autorizado(empresaId);
  if (!sessao) return { ok: false, erro: "Sem permissão." };
  const r = await conferir(empresaId, texto);
  if (r.erroGeral !== null) return { ok: false, erro: r.erroGeral };
  if (r.novas.length === 0) return { ok: false, erro: "Não há funcionário novo para gravar." };
  const gravado = await incluirFuncionarios(empresaId, r.novas.map((v) => ({ nome: v.nome, cpf: v.cpf, nascimento: v.nascimento, setor: v.setor, funcao: v.funcao, admissao: v.admissao })), sessao.userId, "planilha");
  if (!gravado.ok) return { ok: false, erro: SEM_BANCO };
  atualizar(empresaId);
  return { ok: true, incluidos: gravado.incluidos };
}

export interface EstadoFuncionario {
  erros?: ErrosFuncionario & { geral?: string };
  valores?: Partial<Record<CampoFuncionario, string>>;
  salvo?: number;
}

const lerCampos = (dados: FormData) =>
  Object.fromEntries(CAMPOS_FUNCIONARIO.map((c) => [c, String(dados.get(c) ?? "")])) as Record<CampoFuncionario, string>;

export async function incluirFuncionario(empresaId: string, _anterior: EstadoFuncionario, dados: FormData): Promise<EstadoFuncionario> {
  const sessao = await autorizado(empresaId);
  if (!sessao) return { erros: { geral: "Sem permissão." } };
  const valores = lerCampos(dados);
  const r = conferirFuncionario(valores, hojeEmBrasilia());
  if (!r.ok) return { valores, erros: r.erros };
  const gravado = await incluirFuncionarios(empresaId, [r.dados], sessao.userId, "manual");
  if (!gravado.ok) return { valores, erros: { geral: SEM_BANCO } };
  if (gravado.incluidos === 0) return { valores, erros: { cpf: "Já existe um funcionário com esse CPF nesta empresa." } };
  atualizar(empresaId);
  return { salvo: Date.now() };
}

export async function editarFuncionario(empresaId: string, id: string, _anterior: EstadoFuncionario, dados: FormData): Promise<EstadoFuncionario> {
  const sessao = await autorizado(empresaId);
  if (!sessao) return { erros: { geral: "Sem permissão." } };
  const valores = lerCampos(dados);
  const r = conferirFuncionario(valores, hojeEmBrasilia(), { exigeCpf: false });
  if (!r.ok) return { valores, erros: r.erros };
  const { nome, nascimento, setor, funcao, admissao } = r.dados;
  const gravado = await atualizarFuncionario(empresaId, id, { nome, nascimento, setor, funcao, admissao }, sessao.userId);
  if (!gravado.ok) return { valores, erros: { geral: gravado.erro === "demonstracao" ? SEM_BANCO : "Funcionário não encontrado." } };
  atualizar(empresaId);
  return { salvo: Date.now() };
}

/** Desativar tira a pessoa da votação e da lista de quem falta, sem apagar o histórico. */
export async function alternarAtivo(empresaId: string, id: string, ativo: boolean): Promise<void> {
  const sessao = await autorizado(empresaId);
  if (!sessao) return;
  await definirFuncionarioAtivo(empresaId, id, ativo, sessao.userId);
  atualizar(empresaId);
}
