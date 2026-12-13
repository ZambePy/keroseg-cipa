// Apoio dos scripts de teste. Lê o .env.local e fala com o Supabase usando a chave de serviço.
// Só para a máquina do desenvolvedor: nunca imprime chave nem segredo.
import { createHmac } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";

export function lerEnv() {
  if (!existsSync(".env.local")) throw new Error("Não achei o .env.local. Rode o comando na pasta do projeto.");
  const env = {};
  for (const linha of readFileSync(".env.local", "utf8").replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const m = linha.match(/^\s*([A-Z_]+)\s*=\s*(.*)$/);
    if (m) env[m[1]] = m[2].trim();
  }
  for (const nome of ["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "CPF_HMAC_SECRET"]) {
    if (!env[nome]) throw new Error(`Falta ${nome} no .env.local.`);
  }
  return env;
}

export function banco(env) {
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = env.SUPABASE_SERVICE_ROLE_KEY;
  const cabecalhos = { apikey: chave, Authorization: `Bearer ${chave}`, "Content-Type": "application/json" };
  async function pedir(caminho, opcoes = {}) {
    const r = await fetch(url + caminho, { ...opcoes, headers: { ...cabecalhos, ...opcoes.headers } });
    const texto = await r.text();
    if (!r.ok) throw new Error(`${opcoes.method ?? "GET"} ${caminho.split("?")[0]} respondeu ${r.status}: ${texto.slice(0, 300)}`);
    return texto ? JSON.parse(texto) : undefined;
  }
  return {
    rest: (caminho, opcoes) => pedir(`/rest/v1/${caminho}`, opcoes),
    auth: (caminho, opcoes) => pedir(`/auth/v1/${caminho}`, opcoes),
  };
}

export const hashCpf = (cpf, segredo) => createHmac("sha256", segredo).update(cpf.replace(/\D/g, "")).digest("hex");

export function cpfComDigitos(base9) {
  let soma = 0;
  for (let i = 0; i < 9; i++) soma += Number(base9[i]) * (10 - i);
  const d1 = ((soma * 10) % 11) % 10;
  soma = 0;
  for (let i = 0; i < 9; i++) soma += Number(base9[i]) * (11 - i);
  soma += d1 * 2;
  return `${base9}${d1}${((soma * 10) % 11) % 10}`;
}

export const mascararCpf = (c) => c.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
export const cpfFinal = (c) => `***.${c.slice(6, 9)}-${c.slice(9)}`;
