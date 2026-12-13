import { z } from "zod";
import { cnpjValido, digitos } from "@/lib/documentos";

/* Cadastro de empresa cliente (área da KeroSeg). A validação que vale é a do servidor. */

export const UFS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI",
  "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
] as const;

const opcional = (max: number) =>
  z.string().trim().max(max, `No máximo ${max} letras.`).transform((v) => (v === "" ? null : v));

export const esquemaEmpresa = z.object({
  razaoSocial: z.string().trim().min(3, "Informe a razão social.").max(160, "No máximo 160 letras."),
  nomeFantasia: opcional(120),
  cnpj: z.string().transform(digitos).refine(cnpjValido, "CNPJ inválido. Confira os 14 números."),
  cidade: z.string().trim().min(2, "Informe a cidade.").max(80, "No máximo 80 letras."),
  uf: z.string().trim().toUpperCase().refine((v): v is (typeof UFS)[number] => (UFS as readonly string[]).includes(v), "Escolha o estado."),
  emailRh: z
    .string()
    .trim()
    .toLowerCase()
    .transform((v) => (v === "" ? null : v))
    .refine((v) => v === null || z.string().email().safeParse(v).success, "Confira o e-mail."),
});

export type NovaEmpresa = z.infer<typeof esquemaEmpresa>;
export type CampoEmpresa = keyof NovaEmpresa;
