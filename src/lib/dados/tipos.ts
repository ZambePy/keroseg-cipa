/**
 * Tipos do domínio. Espelham o modelo de dados de docs/prompt-sistema-real.md.
 * O repositório de demonstração (mock.ts) e o do Supabase (Fase 1) devolvem estes tipos.
 */

export type Papel = "keroseg" | "rh";

export interface Empresa {
  id: string;
  razaoSocial: string;
  cnpj: string;
  criadaEm: string;
  nomeFantasia?: string | null;
  cidade?: string | null;
  uf?: string | null;
  emailRh?: string | null;
  /** Endereço da logo, quando a empresa tem uma. */
  logoUrl?: string | null;
}

export interface Funcionario {
  id: string;
  empresaId: string;
  nome: string;
  /** Só para exibir: ***.870-26 */
  cpfFinal: string;
  /** aaaa-mm-dd */
  nascimento: string;
  setor: string;
  funcao: string;
  /** aaaa-mm-dd; desempate por tempo de serviço (NR-5) */
  admissao: string;
  /** Desativado não vota nem entra na lista de quem falta. Sem o campo, vale como ativo. */
  ativo?: boolean;
}

export interface Candidato {
  id: string;
  eleicaoId: string;
  funcionarioId: string;
  apelido: string;
}

export interface Eleicao {
  id: string;
  empresaId: string;
  /** Vai no link: /v/[token] */
  token: string;
  /** ISO com fuso */
  inicio: string;
  fim: string;
  titulares: number;
  suplentes?: number;
}

/** Quem votou: só a data, sem hora. Nunca ligado a `Voto`. */
export interface Participacao {
  eleicaoId: string;
  funcionarioId: string;
  dia: string;
}

/** Voto anônimo: sem funcionário, sem CPF, sem horário, sem sequência. */
export interface Voto {
  id: string;
  eleicaoId: string;
  candidatoId: string | null;
}

export interface CandidatoNaCedula {
  id: string;
  apelido: string;
  nome: string;
  setor: string;
}

/** O que o eleitor vê depois de entrar. */
export interface SessaoVoto {
  sessaoId: string;
  funcionarioId: string;
  nome: string;
  empresa: string;
  candidatos: CandidatoNaCedula[];
  expiraEm: string;
}

export interface LinhaAndamento {
  funcionarioId: string;
  nome: string;
  setor: string;
  funcao: string;
  votouEm: string | null;
}

export interface ParticipacaoPorSetor {
  setor: string;
  votaram: number;
  total: number;
}

export interface Andamento {
  total: number;
  votaram: number;
  porSetor: ParticipacaoPorSetor[];
  linhas: LinhaAndamento[];
  bloqueiosHoje: number;
}

export interface LinhaResultado {
  candidatoId: string;
  apelido: string;
  nome: string;
  setor: string;
  votos: number;
  papel: "titular" | "suplente" | null;
  desempatePorTempo: boolean;
}

export interface Resultado {
  totalVotos: number;
  brancos: number;
  participacaoPct: number;
  titulares: number;
  linhas: LinhaResultado[];
}

export type ErroVoto =
  | "credenciais"
  | "ja_votou"
  | "fora_do_periodo"
  | "bloqueado"
  | "sessao_invalida"
  | "candidato_invalido"
  | "link_invalido";

export type ResultadoOperacao<T> = { ok: true; dados: T } | { ok: false; erro: ErroVoto };
