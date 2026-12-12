import { describe, expect, it } from "vitest";
import { esquemaPedido, montarEmail } from "@/lib/site/pedido-formato";

const base = { origem: "orcamento", nome: "  Ana Souza ", telefone: "(11) 91234-5678", campos: [{ rotulo: "Empresa", valor: "Metalúrgica X" }] };

describe("pedidos do site", () => {
  it("aceita um pedido completo e tira os espaços das pontas", () => {
    const r = esquemaPedido.safeParse(base);
    expect(r.success).toBe(true);
    expect(r.success && r.data.nome).toBe("Ana Souza");
  });

  it("recusa sem nome, com telefone curto ou com origem desconhecida", () => {
    expect(esquemaPedido.safeParse({ ...base, nome: " " }).success).toBe(false);
    expect(esquemaPedido.safeParse({ ...base, telefone: "1234" }).success).toBe(false);
    expect(esquemaPedido.safeParse({ ...base, origem: "outro" }).success).toBe(false);
  });

  it("recusa texto grande demais e campos demais", () => {
    expect(esquemaPedido.safeParse({ ...base, campos: [{ rotulo: "Mensagem", valor: "x".repeat(2001) }] }).success).toBe(false);
    expect(esquemaPedido.safeParse({ ...base, campos: Array.from({ length: 13 }, () => ({ rotulo: "a", valor: "b" })) }).success).toBe(false);
  });

  it("monta o e-mail de aviso em texto, sem os campos vazios", () => {
    const { assunto, texto } = montarEmail({
      origem: "treinamento",
      nome: "Ana Souza",
      telefone: "(11) 91234-5678",
      campos: [
        { rotulo: "Treinamento", valor: "NR-35: Trabalho em altura" },
        { rotulo: "Cidade", valor: "" },
      ],
      id: "1",
      recebidoEm: "2026-12-12T15:30:00.000Z",
    });
    expect(assunto).toBe("Pedido de turma de treinamento: Ana Souza");
    expect(texto).toContain("pelo site, em 12/12/2026, 12:30.");
    expect(texto).toContain("Treinamento: NR-35: Trabalho em altura");
    expect(texto).not.toContain("Cidade");
    expect(texto).toContain("https://wa.me/5511912345678");
  });
});
