import { describe, expect, it } from "vitest";
import { conferirFuncionario, hojeEmBrasilia, lerData, lerPlanilha } from "@/lib/cadastro/funcionarios";
import { cpfComDigitos } from "@/lib/documentos";

const HOJE = "2026-12-13";
const cpf = (n: number) => cpfComDigitos(String(111222330 + n));
const mascarado = (c: string) => c.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");

describe("datas do cadastro", () => {
  it("aceita dd/mm/aaaa, d/m/aaaa e aaaa-mm-dd", () => {
    expect(lerData("05/03/1990")).toBe("1990-03-05");
    expect(lerData("5/3/1990")).toBe("1990-03-05");
    expect(lerData("1990-03-05")).toBe("1990-03-05");
  });
  it("recusa data que não existe", () => {
    expect(lerData("31/02/1990")).toBeNull();
    expect(lerData("1990-13-01")).toBeNull();
    expect(lerData("ontem")).toBeNull();
  });
  it("o dia de hoje segue o horário de Brasília", () => {
    expect(hojeEmBrasilia(new Date("2026-12-13T02:00:00Z"))).toBe("2026-12-12");
  });
});

describe("um funcionário", () => {
  const base = { nome: "Maria da Silva", cpf: mascarado(cpf(1)), nascimento: "15/03/1990", setor: "Produção", funcao: "Operadora", admissao: "02/01/2020" };

  it("aceita o cadastro certo e devolve o CPF só em dígitos", () => {
    const r = conferirFuncionario(base, HOJE);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.dados).toEqual({ nome: "Maria da Silva", cpf: cpf(1), nascimento: "1990-03-15", setor: "Produção", funcao: "Operadora", admissao: "2020-01-02" });
  });

  it("aponta cada campo errado", () => {
    const r = conferirFuncionario({ nome: "A", cpf: "111.111.111-11", nascimento: "31/02/1990", setor: "", funcao: "", admissao: "01/01/2090" }, HOJE);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.erros).sort()).toEqual(["admissao", "cpf", "funcao", "nascimento", "nome", "setor"]);
  });

  it("recusa admissão antes do nascimento e nascimento no futuro", () => {
    const a = conferirFuncionario({ ...base, admissao: "01/01/1980" }, HOJE);
    expect(!a.ok && a.erros.admissao).toMatch(/depois do nascimento/);
    const b = conferirFuncionario({ ...base, nascimento: "01/01/2030" }, HOJE);
    expect(!b.ok && b.erros.nascimento).toMatch(/passado/);
  });

  it("na edição o CPF não é exigido", () => {
    expect(conferirFuncionario({ ...base, cpf: "" }, HOJE, { exigeCpf: false }).ok).toBe(true);
  });
});

describe("planilha de funcionários", () => {
  const titulo = "Nome;CPF;Data de Nascimento;Setor;Função;Admissão";

  it("lê com ponto e vírgula, títulos com acento e maiúscula", () => {
    const r = lerPlanilha(`${titulo}\nMaria da Silva;${mascarado(cpf(1))};15/03/1990;Produção;Operadora;02/01/2020\nJoão Souza;${cpf(2)};1985-07-20;Logística;Motorista;10/05/2015\n`, HOJE);
    expect(r.erroGeral).toBeUndefined();
    expect(r.total).toBe(2);
    expect(r.erros).toEqual([]);
    expect(r.validas.map((v) => [v.linha, v.nome, v.cpf])).toEqual([[2, "Maria da Silva", cpf(1)], [3, "João Souza", cpf(2)]]);
  });

  it("lê com vírgula e com aspas em volta de um campo que tem vírgula", () => {
    const r = lerPlanilha(`nome,cpf,nascimento,setor,funcao,admissao\n"Silva, Maria",${cpf(1)},15/03/1990,Produção,"Operadora, nível 2",02/01/2020`, HOJE);
    expect(r.validas[0]?.nome).toBe("Silva, Maria");
    expect(r.validas[0]?.funcao).toBe("Operadora, nível 2");
  });

  it("aceita colunas em outra ordem, colunas a mais, BOM e linhas em branco", () => {
    const r = lerPlanilha(`\uFEFFmatricula;cpf;nome;cargo;departamento;dt admissao;nascimento\r\n\r\n77;${cpf(1)};Maria da Silva;Operadora;Produção;02/01/2020;15/03/1990\r\n`, HOJE);
    expect(r.erroGeral).toBeUndefined();
    expect(r.validas).toHaveLength(1);
    expect(r.validas[0]).toMatchObject({ linha: 3, setor: "Produção", funcao: "Operadora", admissao: "2020-01-02" });
  });

  it("mostra o erro de cada linha, com o número certo, sem perder as boas", () => {
    const r = lerPlanilha(
      [titulo,
        `Maria da Silva;${cpf(1)};15/03/1990;Produção;Operadora;02/01/2020`,
        `Pedro Errado;123.456.789-00;15/03/1990;Produção;Operador;02/01/2020`,
        `Ana Data;${cpf(3)};31/02/1990;Produção;Operadora;02/01/2020`,
        `Maria Repetida;${cpf(1)};15/03/1990;Produção;Operadora;02/01/2020`,
      ].join("\n"), HOJE);
    expect(r.total).toBe(4);
    expect(r.validas.map((v) => v.linha)).toEqual([2]);
    expect(r.erros.map((e) => [e.linha, e.mensagens[0]])).toEqual([
      [3, "CPF inválido."],
      [4, "Data de nascimento inválida. Use dd/mm/aaaa."],
      [5, "CPF repetido: é o mesmo da linha 2."],
    ]);
  });

  it("o erro nunca carrega o CPF", () => {
    const r = lerPlanilha(`${titulo}\nPedro Errado;123.456.789-00;15/03/1990;Produção;Operador;02/01/2020`, HOJE);
    expect(JSON.stringify(r.erros)).not.toContain("123");
  });

  it("avisa quando falta coluna, quando está vazia e quando só tem títulos", () => {
    expect(lerPlanilha("nome;cpf;setor\nMaria;1;Produção", HOJE).erroGeral).toMatch(/Faltou: nascimento, funcao, admissao/);
    expect(lerPlanilha("  \n ", HOJE).erroGeral).toMatch(/vazia/);
    expect(lerPlanilha(titulo, HOJE).erroGeral).toMatch(/só tem os títulos/);
  });
});
