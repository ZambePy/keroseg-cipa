import { describe, expect, it } from "vitest";
import { esquemaEmpresa } from "@/lib/cadastro/empresa";
import { cnpjComDigitos } from "@/lib/documentos";

const cnpj = cnpjComDigitos("112223330001");
const base = { razaoSocial: "Metalúrgica Teste Ltda.", nomeFantasia: "", cnpj, cidade: "Guarulhos", uf: "sp", emailRh: "" };

describe("cadastro de empresa", () => {
  it("aceita CNPJ com máscara e guarda só os dígitos", () => {
    const r = esquemaEmpresa.safeParse({ ...base, cnpj: cnpj.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5") });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.cnpj).toBe(cnpj);
  });

  it("recusa CNPJ com dígito verificador errado", () => {
    const errado = cnpj.slice(0, 13) + ((Number(cnpj[13]) + 1) % 10);
    const r = esquemaEmpresa.safeParse({ ...base, cnpj: errado });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.flatten().fieldErrors.cnpj?.[0]).toMatch(/CNPJ inválido/);
  });

  it("recusa CNPJ com todos os números iguais", () => {
    expect(esquemaEmpresa.safeParse({ ...base, cnpj: "00000000000000" }).success).toBe(false);
  });

  it("campos opcionais vazios viram nulo; UF vai para maiúscula", () => {
    const r = esquemaEmpresa.safeParse(base);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.nomeFantasia).toBeNull();
      expect(r.data.emailRh).toBeNull();
      expect(r.data.uf).toBe("SP");
    }
  });

  it("recusa estado que não existe e e-mail torto", () => {
    expect(esquemaEmpresa.safeParse({ ...base, uf: "XX" }).success).toBe(false);
    expect(esquemaEmpresa.safeParse({ ...base, emailRh: "rh@" }).success).toBe(false);
  });
});
