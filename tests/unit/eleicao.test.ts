import { describe, expect, it } from "vitest";
import { statusEleicao } from "@/lib/eleicao";

describe("statusEleicao", () => {
  const inicio = new Date("2026-12-07T10:00:00Z");
  const fim = new Date("2026-12-08T21:00:00Z");

  it("agendada antes do início", () => {
    expect(statusEleicao(inicio, fim, new Date("2026-12-07T09:59:59Z"))).toBe("agendada");
  });

  it("aberta entre início e fim, inclusive nas pontas", () => {
    expect(statusEleicao(inicio, fim, inicio)).toBe("aberta");
    expect(statusEleicao(inicio, fim, fim)).toBe("aberta");
  });

  it("encerrada depois do fim", () => {
    expect(statusEleicao(inicio, fim, new Date("2026-12-08T21:00:01Z"))).toBe("encerrada");
  });
});
