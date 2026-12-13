/*
 * Regras das imagens enviadas: logo da empresa e foto do perfil.
 * O navegador já reduz a imagem para um quadrado pequeno; quem decide se ela entra é o servidor,
 * olhando os primeiros bytes do arquivo, e não o tipo que o navegador declara.
 */

export const LIMITE_IMAGEM = 1024 * 1024; // 1 MB

export type ErroImagem = "vazia" | "grande" | "tipo";

export const MENSAGEM_IMAGEM: Record<ErroImagem, string> = {
  vazia: "Escolha uma imagem.",
  grande: "A imagem passou de 1 MB. Escolha uma menor.",
  tipo: "Use uma imagem PNG, JPG ou WEBP.",
};

export interface ImagemValida {
  ok: true;
  ext: "png" | "jpg" | "webp";
  mime: "image/png" | "image/jpeg" | "image/webp";
}

const comeca = (bytes: Uint8Array, assinatura: number[], desde = 0) => assinatura.every((b, i) => bytes[desde + i] === b);

export function conferirImagem(bytes: Uint8Array): ImagemValida | { ok: false; erro: ErroImagem } {
  if (bytes.length === 0) return { ok: false, erro: "vazia" };
  if (bytes.length > LIMITE_IMAGEM) return { ok: false, erro: "grande" };
  if (comeca(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { ok: true, ext: "png", mime: "image/png" };
  if (comeca(bytes, [0xff, 0xd8, 0xff])) return { ok: true, ext: "jpg", mime: "image/jpeg" };
  // WEBP: "RIFF", quatro bytes de tamanho, "WEBP".
  if (comeca(bytes, [0x52, 0x49, 0x46, 0x46]) && comeca(bytes, [0x57, 0x45, 0x42, 0x50], 8)) return { ok: true, ext: "webp", mime: "image/webp" };
  return { ok: false, erro: "tipo" };
}
