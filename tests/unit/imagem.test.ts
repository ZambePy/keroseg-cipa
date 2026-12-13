import { describe, expect, it } from "vitest";
import { LIMITE_IMAGEM, conferirImagem } from "@/lib/cadastro/imagem";

const com = (inicio: number[], tamanho = 64) => {
  const b = new Uint8Array(tamanho);
  b.set(inicio);
  return b;
};

describe("imagens enviadas (logo e foto)", () => {
  it("aceita PNG, JPG e WEBP pelos primeiros bytes", () => {
    expect(conferirImagem(com([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toEqual({ ok: true, ext: "png", mime: "image/png" });
    expect(conferirImagem(com([0xff, 0xd8, 0xff, 0xe0]))).toEqual({ ok: true, ext: "jpg", mime: "image/jpeg" });
    expect(conferirImagem(com([0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50]))).toEqual({ ok: true, ext: "webp", mime: "image/webp" });
  });

  it("recusa o que não é imagem, mesmo com nome de imagem", () => {
    const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    expect(conferirImagem(svg)).toEqual({ ok: false, erro: "tipo" });
    expect(conferirImagem(new TextEncoder().encode("<!doctype html><html></html>"))).toEqual({ ok: false, erro: "tipo" });
    // "RIFF" sem "WEBP" é outro formato (um WAV, por exemplo).
    expect(conferirImagem(com([0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x41, 0x56, 0x45]))).toEqual({ ok: false, erro: "tipo" });
  });

  it("recusa arquivo vazio e arquivo acima de 1 MB", () => {
    expect(conferirImagem(new Uint8Array(0))).toEqual({ ok: false, erro: "vazia" });
    expect(conferirImagem(com([0xff, 0xd8, 0xff], LIMITE_IMAGEM + 1))).toEqual({ ok: false, erro: "grande" });
    expect(conferirImagem(com([0xff, 0xd8, 0xff], LIMITE_IMAGEM)).ok).toBe(true);
  });
});
