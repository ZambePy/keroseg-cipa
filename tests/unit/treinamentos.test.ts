import { beforeEach, describe, expect, it } from "vitest";
import { cpfDeTeste } from "@/lib/dados/seed";
import * as t from "@/lib/treinamentos/mock";

const TOKEN = "boa-vista-nr35";
const NASC: Record<number, string> = { 0: "1979-03-14", 1: "1984-07-22", 2: "1991-11-03" };
const entrar = (i: number) => {
  const r = t.entrar(TOKEN, cpfDeTeste(i), NASC[i]!);
  if (!r.ok) throw new Error(r.erro);
  return r.dados.sessaoId;
};
const CERTAS = [1, 0, 2, 1, 3];

describe("plataforma de treinamentos", () => {
  beforeEach(() => t.reiniciar());

  it("só entra quem está inscrito na turma, com CPF e nascimento certos", () => {
    expect(t.entrar(TOKEN, cpfDeTeste(0), "1979-03-14").ok).toBe(true);
    expect(t.entrar(TOKEN, cpfDeTeste(0), "1980-01-01")).toEqual({ ok: false, erro: "credenciais" });
    expect(t.entrar(TOKEN, cpfDeTeste(1), "1984-07-22")).toEqual({ ok: false, erro: "nao_inscrito" });
    expect(t.entrar("nao-existe", cpfDeTeste(0), "1979-03-14")).toEqual({ ok: false, erro: "link_invalido" });
  });

  it("bloqueia depois de cinco tentativas erradas", () => {
    for (let i = 0; i < 5; i++) t.entrar(TOKEN, cpfDeTeste(0), "1980-01-01");
    expect(t.entrar(TOKEN, cpfDeTeste(0), "1979-03-14")).toEqual({ ok: false, erro: "bloqueado" });
  });

  it("a presença só é aceita com a lista aberta e não duplica", () => {
    const s = entrar(0);
    expect(t.registrarPresenca(s).ok).toBe(true);
    expect(t.registrarPresenca(s).ok).toBe(true);
    expect(t.resumoTurma("t1").presentes).toBe(4);
    t.reiniciar();
    t.mudarFase("t1", "avaliacao");
    expect(t.registrarPresenca(entrar(0))).toEqual({ ok: false, erro: "fora_da_fase" });
  });

  it("a prova exige presença, fase liberada e só pode ser feita uma vez", () => {
    const s = entrar(0);
    expect(t.enviarProva(s, CERTAS)).toEqual({ ok: false, erro: "fora_da_fase" });
    t.mudarFase("t1", "avaliacao");
    expect(t.enviarProva(s, CERTAS)).toEqual({ ok: false, erro: "sem_presenca" });
    t.mudarFase("t1", "presenca");
    t.registrarPresenca(s);
    t.mudarFase("t1", "avaliacao");
    const r = t.enviarProva(s, CERTAS);
    expect(r.ok && r.dados.nota).toBe(10);
    expect(t.enviarProva(s, CERTAS)).toEqual({ ok: false, erro: "ja_fez" });
  });

  it("o certificado só sai para quem foi aprovado, e renova o vencimento", () => {
    const aprovado = entrar(2);
    const reprovado = entrar(0);
    t.registrarPresenca(reprovado);
    t.mudarFase("t1", "avaliacao");
    t.enviarProva(aprovado, CERTAS);
    t.enviarProva(reprovado, [0, 1, 0, 0, 0]);
    expect(t.assinarCertificado(reprovado)).toEqual({ ok: false, erro: "reprovado" });

    const antes = t.vencimentos("e1").find((v) => v.funcionarioId === "e1f2" && v.cursoId === "nr35");
    expect(antes?.situacao).toBe("vence");
    const c = t.assinarCertificado(aprovado);
    expect(c.ok).toBe(true);
    if (!c.ok) return;
    expect(t.buscarCertificado(c.dados.codigo)?.trabalhador.nome).toBe("Rodrigo Alves Pereira");
    const depois = t.vencimentos("e1").find((v) => v.funcionarioId === "e1f2" && v.cursoId === "nr35");
    expect(depois?.situacao).toBe("em_dia");
  });

  it("o participante nunca recebe o gabarito", () => {
    const p = t.participante(entrar(0));
    expect(p?.questoes.length).toBe(5);
    expect(JSON.stringify(p)).not.toContain('"certa"');
  });

  it("o painel de vencimentos separa vencido, vencendo em 60 dias e em dia", () => {
    const v = t.vencimentos("e1");
    expect(v.filter((x) => x.situacao === "vencido").map((x) => x.cursoId)).toEqual(["brigada", "brigada", "brigada"]);
    expect(v.filter((x) => x.situacao === "vence").length).toBe(6);
    expect(v.filter((x) => x.situacao === "em_dia").length).toBe(2);
    expect(t.vencimentos("e2")).toEqual([]);
    expect(t.situacaoDe(-1)).toBe("vencido");
    expect(t.situacaoDe(60)).toBe("vence");
    expect(t.situacaoDe(61)).toBe("em_dia");
  });
});
