import "server-only";
import { randomUUID } from "node:crypto";
import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { esquemaPedido, montarEmail, type Pedido, type PedidoGuardado } from "./pedido-formato";

/*
 * Guarda os pedidos do site e avisa a KeroSeg por e-mail. Só no servidor.
 *   - Onde guarda: na tabela pedidos_site do Supabase quando ele estiver configurado
 *     (migration em supabase/migrations, ainda não aplicada); sem Supabase, num arquivo
 *     local (.dados/pedidos.jsonl, fora do git), que serve ao desenvolvimento.
 *   - E-mail: pelo Resend, quando RESEND_API_KEY e PEDIDOS_EMAIL_PARA existirem.
 * Uma falha em qualquer um dos dois não derruba o outro nem o formulário: o visitante
 * continua indo para o WhatsApp.
 */
const ARQUIVO = path.join(process.cwd(), ".dados", "pedidos.jsonl");

async function guardar(pedido: PedidoGuardado): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  try {
    if (url && chave) {
      const resposta = await fetch(`${url}/rest/v1/pedidos_site`, {
        method: "POST",
        headers: { apikey: chave, Authorization: `Bearer ${chave}`, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ id: pedido.id, origem: pedido.origem, nome: pedido.nome, telefone: pedido.telefone, campos: pedido.campos, recebido_em: pedido.recebidoEm }),
      });
      return resposta.ok;
    }
    await mkdir(path.dirname(ARQUIVO), { recursive: true });
    await appendFile(ARQUIVO, `${JSON.stringify(pedido)}\n`, "utf8");
    return true;
  } catch (erro) {
    console.error("[pedidos] não foi possível guardar o pedido:", erro instanceof Error ? erro.message : erro);
    return false;
  }
}

async function avisar(pedido: PedidoGuardado): Promise<boolean> {
  const chave = process.env.RESEND_API_KEY;
  const para = process.env.PEDIDOS_EMAIL_PARA;
  const de = process.env.PEDIDOS_EMAIL_DE;
  if (!chave || !para || !de) return false;
  const { assunto, texto } = montarEmail(pedido);
  try {
    const resposta = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: de, to: para.split(",").map((e) => e.trim()), subject: assunto, text: texto }),
    });
    if (!resposta.ok) console.error("[pedidos] o e-mail de aviso foi recusado:", resposta.status);
    return resposta.ok;
  } catch (erro) {
    console.error("[pedidos] não foi possível enviar o e-mail de aviso:", erro instanceof Error ? erro.message : erro);
    return false;
  }
}

export async function registrar(pedido: Pedido): Promise<{ guardado: boolean; avisado: boolean }> {
  const completo: PedidoGuardado = { ...pedido, id: randomUUID(), recebidoEm: new Date().toISOString() };
  const [guardado, avisado] = await Promise.all([guardar(completo), avisar(completo)]);
  return { guardado, avisado };
}

/** Os pedidos mais recentes primeiro, para a lista da KeroSeg em /admin/pedidos. No máximo 200. */
export async function listarPedidos(): Promise<PedidoGuardado[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  try {
    let brutos: unknown[];
    if (url && chave) {
      const resposta = await fetch(`${url}/rest/v1/pedidos_site?select=*&order=recebido_em.desc&limit=200`, {
        headers: { apikey: chave, Authorization: `Bearer ${chave}` },
        cache: "no-store",
      });
      if (!resposta.ok) return [];
      brutos = ((await resposta.json()) as { recebido_em: string }[]).map((l) => ({ ...l, recebidoEm: l.recebido_em }));
    } else {
      const texto = await readFile(ARQUIVO, "utf8").catch(() => "");
      brutos = texto
        .split("\n")
        .filter(Boolean)
        .map((linha) => {
          try {
            return JSON.parse(linha) as unknown;
          } catch {
            return null;
          }
        });
    }
    const pedidos: PedidoGuardado[] = [];
    for (const bruto of brutos) {
      const base = esquemaPedido.safeParse(bruto);
      const extra = bruto as { id?: unknown; recebidoEm?: unknown } | null;
      if (base.success && typeof extra?.id === "string" && typeof extra.recebidoEm === "string") {
        pedidos.push({ ...base.data, id: extra.id, recebidoEm: extra.recebidoEm });
      }
    }
    return pedidos.sort((a, b) => Date.parse(b.recebidoEm) - Date.parse(a.recebidoEm)).slice(0, 200);
  } catch (erro) {
    console.error("[pedidos] não foi possível ler os pedidos:", erro instanceof Error ? erro.message : erro);
    return [];
  }
}
