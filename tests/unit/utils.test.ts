import { describe, expect, it } from "vitest";
import { iniciais, primeiroNome } from "@/lib/utils";

describe("iniciais", () => {
  it("usa o primeiro e o último nome", () => {
    expect(iniciais("Sérgio Aparecido Lima")).toBe("SL");
    expect(iniciais("Édson")).toBe("É");
    expect(iniciais("  maria   santos ")).toBe("MS");
    expect(iniciais("")).toBe("?");
  });
});

describe("primeiroNome", () => {
  it("pega o primeiro nome", () => {
    expect(primeiroNome("Maria Aparecida Santos")).toBe("Maria");
  });
});
