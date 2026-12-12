import { describe, expect, it } from "vitest";
import { EPIS, SERVICOS_EPI } from "@/lib/site/epi";

describe("equipe o trabalhador", () => {
  it("todo serviço tem veredito para todos os equipamentos", () => {
    for (const s of SERVICOS_EPI) {
      for (const e of EPIS) expect(s.itens[e.id], `${s.id}/${e.id}`).toBeDefined();
    }
  });

  it("todo serviço tem essenciais, e ao menos um equipamento que não serve", () => {
    for (const s of SERVICOS_EPI) {
      const v = Object.values(s.itens).map((i) => i.veredito);
      expect(v.filter((x) => x === "precisa").length, s.id).toBeGreaterThanOrEqual(3);
      expect(v.includes("nao"), s.id).toBe(true);
    }
  });

  it("os identificadores não se repetem", () => {
    expect(new Set(SERVICOS_EPI.map((s) => s.id)).size).toBe(SERVICOS_EPI.length);
    expect(new Set(EPIS.map((e) => e.id)).size).toBe(EPIS.length);
  });
});
