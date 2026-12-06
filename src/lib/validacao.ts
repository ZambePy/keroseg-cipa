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

export const esquemaPeriodo = z
  .object({
    inicio: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Informe data e hora de início."),
    fim: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Informe data e hora de fim."),
  })
  .refine((v) => v.fim > v.inicio, { message: "O fim precisa ser depois do início.", path: ["fim"] });
