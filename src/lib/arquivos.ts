import "server-only";
import { randomUUID } from "node:crypto";
import type { ImagemValida } from "@/lib/cadastro/imagem";

/*
 * Imagens no Supabase Storage (bucket "imagens": logos das empresas e fotos de perfil).
 * Só o servidor grava, com a chave de serviço. O bucket é público para leitura pelo endereço;
 * cada arquivo tem um nome aleatório, que ninguém adivinha.
 */

const BUCKET = "imagens";
const CAMINHO = /^(logos|fotos)\/[0-9a-f-]{36}\.(png|jpg|webp)$/;

function ambiente(): { url: string; chave: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !chave) throw new Error("Supabase não configurado.");
  return { url, chave };
}

/** Endereço público de uma imagem guardada; nulo quando não há imagem. */
export function urlImagem(caminho: string | null | undefined): string | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!caminho || !url || !CAMINHO.test(caminho)) return null;
  return `${url}/storage/v1/object/public/${BUCKET}/${caminho}`;
}

export async function enviarImagem(pasta: "logos" | "fotos", bytes: Uint8Array, tipo: ImagemValida): Promise<{ ok: true; caminho: string } | { ok: false }> {
  const { url, chave } = ambiente();
  const caminho = `${pasta}/${randomUUID()}.${tipo.ext}`;
  const resposta = await fetch(`${url}/storage/v1/object/${BUCKET}/${caminho}`, {
    method: "POST",
    cache: "no-store",
    headers: { apikey: chave, Authorization: `Bearer ${chave}`, "Content-Type": tipo.mime, "Cache-Control": "max-age=31536000", "x-upsert": "false" },
    body: Buffer.from(bytes),
  });
  if (!resposta.ok) {
    console.error("[imagens] envio recusado:", resposta.status, (await resposta.text()).slice(0, 200));
    return { ok: false };
  }
  return { ok: true, caminho };
}

/** Apaga a imagem antiga depois de uma troca. Falha aqui não desfaz a troca: só fica um arquivo sobrando. */
export async function apagarImagem(caminho: string | null | undefined): Promise<void> {
  if (!caminho || !CAMINHO.test(caminho)) return;
  const { url, chave } = ambiente();
  try {
    await fetch(`${url}/storage/v1/object/${BUCKET}/${caminho}`, { method: "DELETE", cache: "no-store", headers: { apikey: chave, Authorization: `Bearer ${chave}` } });
  } catch (e) {
    console.error("[imagens] não apagou", caminho, e);
  }
}
