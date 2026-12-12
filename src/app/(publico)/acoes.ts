"use server";

import { headers } from "next/headers";
import { esquemaPedido } from "@/lib/site/pedido-formato";
import { registrar } from "@/lib/site/pedidos";

/* Limite simples por endereço, em memória: 5 pedidos a cada 10 minutos. */
const JANELA_MS = 10 * 60 * 1000;
const LIMITE = 5;
const recentes = new Map<string, number[]>();

function dentroDoLimite(ip: string): boolean {
  const agora = Date.now();
  const marcas = (recentes.get(ip) ?? []).filter((t) => agora - t < JANELA_MS);
  if (marcas.length >= LIMITE) return false;
  recentes.set(ip, [...marcas, agora]);
  return true;
}

/**
 * Recebe um pedido dos formulários do site, guarda e avisa a KeroSeg por e-mail.
 * `isca` é um campo escondido que só robôs preenchem: com ele, o pedido é descartado
 * em silêncio. Devolve só se o pedido ficou registrado em algum lugar.
 */
export async function registrarPedido(entrada: unknown, isca = ""): Promise<{ ok: boolean }> {
  if (isca) return { ok: true };
  const pedido = esquemaPedido.safeParse(entrada);
  if (!pedido.success) return { ok: false };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!dentroDoLimite(ip)) return { ok: false };
  const { guardado, avisado } = await registrar(pedido.data);
  return { ok: guardado || avisado };
}
