import { z } from "zod";
import { cpfValido } from "./documentos";
import { dataBrParaIso } from "./datas";

/* Schemas Zod usados no cliente e nas Server Actions. */

export const esquemaEntradaEleitor = z.object({
  cpf: z.string().refine(cpfValido, "Digite os 11 números do CPF."),
  nascimento: z
    .string()
    .transform((v) => dataBrParaIso(v))
    .refine((v): v is string => v !== null, "Use o formato dd/mm/aaaa."),
});

export type EntradaEleitor = z.infer<typeof esquemaEntradaEleitor>;

export const esquemaEscolha = z.object({
  /** ID do candidato ou "branco". */
  escolha: z.string().min(1, "Escolha uma opção."),
});

export const esquemaEmail = z.object({
  email: z.string().trim().toLowerCase().email("Confira o e-mail."),
});

/** Criar a eleição: o período e as vagas. O início precisa ser no futuro (os candidatos entram antes de abrir). */
export const esquemaEleicao = z
  .object({
    inicio: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Informe data e hora de início."),
    fim: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Informe data e hora de fim."),
    titulares: z.coerce.number({ message: "Informe um número." }).int("Use um número inteiro.").min(1, "Pelo menos 1 titular.").max(20, "No máximo 20."),
    suplentes: z.coerce.number({ message: "Informe um número." }).int("Use um número inteiro.").min(0, "Não pode ser negativo.").max(20, "No máximo 20."),
  })
  .refine((v) => v.fim > v.inicio, { message: "O fim precisa ser depois do início.", path: ["fim"] });

export const esquemaNomePerfil = z.string().trim().min(2, "Digite seu nome.").max(80, "Nome muito longo.");

export const esquemaCandidato = z.object({
  funcionarioId: z.string().uuid("Escolha o funcionário."),
  apelido: z.string().trim().min(2, "Informe como o nome aparece na cédula.").max(40, "No máximo 40 letras."),
});

export const esquemaPeriodo = z
  .object({
    inicio: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Informe data e hora de início."),
    fim: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Informe data e hora de fim."),
  })
  .refine((v) => v.fim > v.inicio, { message: "O fim precisa ser depois do início.", path: ["fim"] });
