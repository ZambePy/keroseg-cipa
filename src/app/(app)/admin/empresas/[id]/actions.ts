"use server";

import { revalidatePath } from "next/cache";
import { criarEleicao, definirPeriodo, eleicaoDaEmpresa, incluirCandidato, periodo, removerCandidato, type ErroCadastro } from "@/lib/dados";
import { deInputLocal } from "@/lib/formatar";
import { lerSessaoPainel } from "@/lib/sessao";
import { esquemaCandidato, esquemaEleicao, esquemaPeriodo } from "@/lib/validacao";

export interface EstadoPeriodo {
  erros?: { inicio?: string; fim?: string; geral?: string };
  salvo?: boolean;
}

/** Só a KeroSeg define o período. Trava depois que a votação começa. */
export async function salvarPeriodo(empresaId: string, _anterior: EstadoPeriodo, dados: FormData): Promise<EstadoPeriodo> {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "keroseg") return { erros: { geral: "Sem permissão." } };

  const el = await eleicaoDaEmpresa(empresaId);
  if (!el) return { erros: { geral: "Eleição não encontrada." } };
  if (periodo(el) !== "agendada") return { erros: { geral: "A votação já começou: o período não pode mais mudar." } };

  const parse = esquemaPeriodo.safeParse({ inicio: String(dados.get("inicio") ?? ""), fim: String(dados.get("fim") ?? "") });
  if (!parse.success) {
    const campos = parse.error.flatten().fieldErrors;
    return { erros: { inicio: campos.inicio?.[0], fim: campos.fim?.[0] } };
  }
  const r = await definirPeriodo(el.id, deInputLocal(parse.data.inicio), deInputLocal(parse.data.fim));
  if (!r.ok) return { erros: { geral: r.erro } };
  revalidatePath(`/admin/empresas/${empresaId}`);
  revalidatePath("/admin");
  return { salvo: true };
}

const MENSAGEM: Record<ErroCadastro, string> = {
  demonstracao: "Na demonstração o cadastro não é guardado. Ligue o banco para cadastrar.",
  ja_existe: "Esta empresa já tem uma eleição em andamento ou agendada.",
  travado: "A votação já começou: os candidatos não podem mais mudar.",
  ja_candidato: "Essa pessoa já é candidata.",
  funcionario_invalido: "Escolha um funcionário ativo desta empresa.",
  nao_encontrado: "Não encontrado. Recarregue a página.",
};

export interface EstadoEleicao {
  erros?: { inicio?: string; fim?: string; titulares?: string; suplentes?: string; geral?: string };
  valores?: { inicio: string; fim: string; titulares: string; suplentes: string };
}

/** Só a KeroSeg cria a eleição. O link de votação nasce aqui. */
export async function criarEleicaoAcao(empresaId: string, _anterior: EstadoEleicao, dados: FormData): Promise<EstadoEleicao> {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "keroseg") return { erros: { geral: "Sem permissão." } };

  const valores = {
    inicio: String(dados.get("inicio") ?? ""), fim: String(dados.get("fim") ?? ""),
    titulares: String(dados.get("titulares") ?? ""), suplentes: String(dados.get("suplentes") ?? ""),
  };
  const parse = esquemaEleicao.safeParse(valores);
  if (!parse.success) {
    const c = parse.error.flatten().fieldErrors;
    return { valores, erros: { inicio: c.inicio?.[0], fim: c.fim?.[0], titulares: c.titulares?.[0], suplentes: c.suplentes?.[0] } };
  }
  const inicio = deInputLocal(parse.data.inicio);
  if (Date.parse(inicio) <= Date.now()) {
    return { valores, erros: { inicio: "O início precisa ser no futuro: os candidatos entram antes de a votação abrir." } };
  }
  const r = await criarEleicao(empresaId, { inicio, fim: deInputLocal(parse.data.fim), titulares: parse.data.titulares, suplentes: parse.data.suplentes }, sessao.userId);
  if (!r.ok) return { valores, erros: { geral: MENSAGEM[r.erro] } };
  revalidatePath(`/admin/empresas/${empresaId}`);
  revalidatePath("/admin");
  revalidatePath("/admin/eleicoes");
  return {};
}

export interface EstadoCandidato {
  erros?: { funcionarioId?: string; apelido?: string; geral?: string };
  salvo?: number;
}

export async function incluirCandidatoAcao(empresaId: string, eleicaoId: string, _anterior: EstadoCandidato, dados: FormData): Promise<EstadoCandidato> {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "keroseg") return { erros: { geral: "Sem permissão." } };
  const parse = esquemaCandidato.safeParse({ funcionarioId: String(dados.get("funcionarioId") ?? ""), apelido: String(dados.get("apelido") ?? "") });
  if (!parse.success) {
    const c = parse.error.flatten().fieldErrors;
    return { erros: { funcionarioId: c.funcionarioId?.[0], apelido: c.apelido?.[0] } };
  }
  const r = await incluirCandidato(empresaId, eleicaoId, parse.data.funcionarioId, parse.data.apelido, sessao.userId);
  if (!r.ok) return { erros: { geral: MENSAGEM[r.erro] } };
  revalidatePath(`/admin/empresas/${empresaId}`);
  return { salvo: Date.now() };
}

export async function removerCandidatoAcao(empresaId: string, eleicaoId: string, candidatoId: string): Promise<void> {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "keroseg") return;
  await removerCandidato(empresaId, eleicaoId, candidatoId, sessao.userId);
  revalidatePath(`/admin/empresas/${empresaId}`);
}
