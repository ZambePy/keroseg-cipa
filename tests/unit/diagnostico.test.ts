import { describe, expect, it } from "vitest";
import { diagnosticar, resumoDiagnostico } from "@/lib/site/diagnostico";

const titulos = (r: Parameters<typeof diagnosticar>[0]) => diagnosticar(r).map((i) => i.titulo);

describe("diagnóstico do site", () => {
  it("toda empresa recebe o básico: PGR, LTCAT/PPP, eSocial, ergonomia e PCMSO", () => {
    const t = titulos({ ramo: "comercio", faixa: "Até 20", riscos: [], esocial: null });
    expect(t).toEqual([
      "PGR (Programa de Gerenciamento de Riscos)",
      "LTCAT e PPP",
      "Eventos de SST no eSocial",
      "Avaliação ergonômica (NR-17)",
      "PCMSO e ASO",
      "Representante da NR-5",
    ]);
  });

  it("a CIPA muda com o número de funcionários", () => {
    expect(titulos({ ramo: "industria", faixa: "21 a 50", riscos: [], esocial: null })).toContain("CIPA, conforme o grau de risco");
    expect(titulos({ ramo: "industria", faixa: "101 a 500", riscos: [], esocial: null })).toContain("CIPA eleita todo ano");
  });

  it("cada risco marcado traz o treinamento da NR certa", () => {
    const t = titulos({ ramo: "industria", faixa: "51 a 100", riscos: ["altura", "ruido", "empilhadeira"], esocial: "nao" });
    expect(t).toContain("NR-35: trabalho em altura");
    expect(t).toContain("NR-11: movimentação de carga");
    expect(t).toContain("Audiometria");
    expect(t).not.toContain("NR-10: eletricidade");
  });

  it("transporte pede toxicológico e obra pede NR-18", () => {
    expect(titulos({ ramo: "transporte", faixa: "Até 20", riscos: [], esocial: null })).toContain("Exame toxicológico");
    expect(titulos({ ramo: "construcao", faixa: "Até 20", riscos: [], esocial: null })).toContain("NR-18: segurança na obra");
  });

  it("o resumo vai em texto para o pedido de orçamento", () => {
    const texto = resumoDiagnostico({ ramo: "transporte", faixa: "21 a 50", riscos: ["empilhadeira"], esocial: "nao-sei" });
    expect(texto).toContain("Transporte e logística, 21 a 50 funcionários");
    expect(texto).toContain("Riscos: Empilhadeira ou carga.");
    expect(texto).toContain("Envia SST ao eSocial: não sei.");
  });
});
