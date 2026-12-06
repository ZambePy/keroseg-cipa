import { describe, expect, it } from "vitest";
import {
  cnpjComDigitos,
  cnpjValido,
  cpfComDigitos,
  cpfFinal,
  cpfValido,
  digitos,
  mascararCnpj,
  mascararCpf,
} from "@/lib/documentos";

describe("CPF", () => {
  it("calcula os dígitos verificadores", () => {
    // 529.982.247-25 é um CPF de exemplo válido muito usado em testes
    expect(cpfComDigitos("529982247")).toBe("52998224725");
  });

  it("valida com ou sem máscara", () => {
    expect(cpfValido("529.982.247-25")).toBe(true);
    expect(cpfValido("52998224725")).toBe(true);
  });

  it("recusa verificador errado, tamanho errado e dígitos repetidos", () => {
    expect(cpfValido("529.982.247-26")).toBe(false);
    expect(cpfValido("5299822472")).toBe(false);
    expect(cpfValido("111.111.111-11")).toBe(false);
  });

  it("gera os mesmos CPFs do seed do protótipo", () => {
    const base = String(214365870 + 0 * 104729).slice(0, 9);
    expect(cpfValido(cpfComDigitos(base))).toBe(true);
  });

  it("aplica a máscara enquanto a pessoa digita", () => {
    expect(mascararCpf("529")).toBe("529");
    expect(mascararCpf("5299")).toBe("529.9");
    expect(mascararCpf("5299822")).toBe("529.982.2");
    expect(mascararCpf("52998224725")).toBe("529.982.247-25");
    expect(mascararCpf("529982247259999")).toBe("529.982.247-25");
    expect(mascararCpf("abc529.982")).toBe("529.982");
  });

  it("mostra só o final do CPF", () => {
    expect(cpfFinal("123.456.870-26")).toBe("***.870-26");
    expect(cpfFinal("123")).toBe("");
  });
});

describe("CNPJ", () => {
  it("calcula os dígitos verificadores", () => {
    expect(cnpjComDigitos("112223330001")).toBe("11222333000181");
  });

  it("valida e recusa", () => {
    expect(cnpjValido("11.222.333/0001-81")).toBe(true);
    expect(cnpjValido("11.222.333/0001-82")).toBe(false);
    expect(cnpjValido("00.000.000/0000-00")).toBe(false);
  });

  it("aplica a máscara", () => {
    expect(mascararCnpj("11222333000181")).toBe("11.222.333/0001-81");
    expect(mascararCnpj("112")).toBe("11.2");
  });
});

describe("digitos", () => {
  it("remove tudo que não é número", () => {
    expect(digitos("a1.2-3/4 ")).toBe("1234");
  });
});
