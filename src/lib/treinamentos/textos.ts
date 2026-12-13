import type { ErroTreino, FaseTurma } from "./tipos";

export const ERRO_TREINO: Record<ErroTreino, string> = {
  credenciais: "CPF ou data de nascimento não conferem. Confira e tente de novo.",
  nao_inscrito: "O seu nome não está na lista desta turma. Fale com o instrutor.",
  bloqueado: "Muitas tentativas erradas. Espere 15 minutos e tente de novo.",
  link_invalido: "Este link de treinamento não existe.",
  sessao_invalida: "A sua sessão acabou. Entre de novo.",
  fora_da_fase: "Isto ainda não foi liberado pelo instrutor.",
  sem_presenca: "A sua presença não foi registrada. Fale com o instrutor.",
  ja_fez: "Você já fez a avaliação.",
  reprovado: "O certificado só sai para quem foi aprovado na avaliação.",
};

export const FASE: Record<FaseTurma, { rotulo: string; tom: "neutral" | "info" | "success" | "warning" }> = {
  agendada: { rotulo: "Agendada", tom: "warning" },
  presenca: { rotulo: "Presença aberta", tom: "success" },
  avaliacao: { rotulo: "Avaliação aberta", tom: "info" },
  encerrada: { rotulo: "Encerrada", tom: "neutral" },
};
