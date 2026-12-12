import "server-only";
import { headers } from "next/headers";

/** Endereço público do link de votação: o do ambiente, ou o do próprio pedido quando não houver. */
export async function urlVotacao(token: string): Promise<string> {
  const fixo = process.env.NEXT_PUBLIC_APP_URL;
  if (fixo && !fixo.includes("localhost")) return `${fixo.replace(/\/$/, "")}/v/${token}`;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}/v/${token}`;
}
