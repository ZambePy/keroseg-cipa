import { createHmac } from "node:crypto";
import { digitos } from "@/lib/documentos";

/*
 * O banco nunca guarda o CPF em texto: guarda HMAC-SHA256(cpf, CPF_HMAC_SECRET).
 * O segredo fica só no servidor (variável de ambiente), nunca no banco nem no navegador.
 */
export function hashCpf(cpf: string, segredo: string): string {
  if (!segredo) throw new Error("CPF_HMAC_SECRET não está definido.");
  return createHmac("sha256", segredo).update(digitos(cpf)).digest("hex");
}
