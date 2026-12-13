/*
 * Plataforma de treinamentos (pedido do dono, 12/12). Por enquanto só em demonstração
 * (memória); o banco entra depois, junto com o da eleição.
 */

export interface Questao {
  pergunta: string;
  opcoes: string[];
  /** Índice da opção certa. Nunca vai para o navegador. */
  certa: number;
}

export interface Curso {
  id: string;
  /** "NR-35" */
  norma: string;
  nome: string;
  cargaHoras: number;
  /** Prazo da reciclagem, em meses. */
  validadeMeses: number;
  conteudo: string[];
  questoes: Questao[];
}

/** Quem conduz a turma decide a fase: é o instrutor que abre a presença e libera a prova. */
export type FaseTurma = "agendada" | "presenca" | "avaliacao" | "encerrada";

export interface Turma {
  id: string;
  empresaId: string;
  cursoId: string;
  /** Vai no link e no QR code da sala: /t/[token] */
  token: string;
  /** ISO com fuso */
  inicio: string;
  local: string;
  instrutor: { nome: string; qualificacao: string };
  responsavelTecnico: { nome: string; qualificacao: string };
  inscritos: string[];
  fase: FaseTurma;
}

export interface Presenca {
  turmaId: string;
  funcionarioId: string;
  quando: string;
}

export interface Avaliacao {
  turmaId: string;
  funcionarioId: string;
  acertos: number;
  total: number;
  /** 0 a 10 */
  nota: number;
  aprovado: boolean;
}

export interface Certificado {
  codigo: string;
  turmaId: string;
  funcionarioId: string;
  /** Quando o trabalhador assinou o recebimento (ISO). */
  emitidoEm: string;
  /** aaaa-mm-dd */
  validoAte: string;
}

export type SituacaoValidade = "vencido" | "vence" | "em_dia";

export interface LinhaVencimento {
  codigo: string;
  funcionarioId: string;
  nome: string;
  setor: string;
  funcao: string;
  cursoId: string;
  norma: string;
  curso: string;
  validoAte: string;
  /** Negativo quando já venceu. */
  dias: number;
  situacao: SituacaoValidade;
}

export interface LinhaTurma {
  funcionarioId: string;
  nome: string;
  setor: string;
  funcao: string;
  presenteEm: string | null;
  nota: number | null;
  aprovado: boolean | null;
  certificado: string | null;
}

export interface ResumoTurma {
  inscritos: number;
  presentes: number;
  avaliados: number;
  aprovados: number;
  certificados: number;
}

export type ErroTreino = "credenciais" | "nao_inscrito" | "bloqueado" | "link_invalido" | "sessao_invalida" | "fora_da_fase" | "sem_presenca" | "ja_fez" | "reprovado";

export type OpTreino<T> = { ok: true; dados: T } | { ok: false; erro: ErroTreino };

/** O que o participante vê depois de entrar. Sem gabarito. */
export interface Participante {
  funcionarioId: string;
  nome: string;
  empresa: string;
  turma: Turma;
  curso: Omit<Curso, "questoes">;
  questoes: Array<{ pergunta: string; opcoes: string[] }>;
  presenteEm: string | null;
  avaliacao: Avaliacao | null;
  certificado: Certificado | null;
}

export interface CertificadoCompleto {
  certificado: Certificado;
  turma: Turma;
  curso: Omit<Curso, "questoes">;
  empresa: { razaoSocial: string; cnpj: string };
  trabalhador: { nome: string; cpfFinal: string; funcao: string };
  nota: number | null;
}

/** Dias que faltam para avisar a reciclagem. */
export const JANELA_AVISO_DIAS = 60;
export const NOTA_MINIMA = 7;
