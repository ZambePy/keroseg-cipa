import { describe, expect, it } from "vitest";
import { dataBrParaIso, mascararData } from "@/lib/datas";

describe("mascararData", () => {
  it("formata enquanto a pessoa digita", () => {
    expect(mascararData("1")).toBe("1");
    expect(mascararData("140")).toBe("14/0");
    expect(mascararData("14031979")).toBe("14/03/1979");
    expect(mascararData("1403197999")).toBe("14/03/1979");
  });
});

describe("dataBrParaIso", () => {
  it("converte datas válidas", () => {
    expect(dataBrParaIso("14/03/1979")).toBe("1979-03-14");
    expect(dataBrParaIso("29/02/2000")).toBe("2000-02-29");
  });

  it("recusa datas que não existem ou fora do formato", () => {
    expect(dataBrParaIso("31/02/1990")).toBeNull();
    expect(dataBrParaIso("29/02/1999")).toBeNull();
    expect(dataBrParaIso("00/01/1990")).toBeNull();
    expect(dataBrParaIso("1/1/1990")).toBeNull();
    expect(dataBrParaIso("")).toBeNull();
  });
});
