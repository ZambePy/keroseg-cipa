import { cnpjComDigitos, cpfComDigitos, cpfFinal } from "@/lib/documentos";
import type { Candidato, Eleicao, Empresa, Funcionario } from "./tipos";

/*
 * Dados de exemplo, os mesmos do protótipo. Três empresas para cobrir os três
 * estados da eleição: uma aberta agora, uma agendada e uma encerrada.
 * A Fase 1 gera o supabase/seed.sql a partir daqui.
 */

const FUSO = "-03:00";

function dia(offset: number, hora: string): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const aaaa = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${aaaa}-${mm}-${dd}T${hora}:00${FUSO}`;
}

/** CPF de teste determinístico, igual ao do protótipo (índice global do funcionário). */
export function cpfDeTeste(indice: number): string {
  return cpfComDigitos(String(214365870 + indice * 104729).slice(0, 9));
}

export const EMPRESAS: Empresa[] = [
  { id: "e1", razaoSocial: "Metalúrgica Boa Vista Ltda.", cnpj: cnpjComDigitos("482917360001"), criadaEm: "2026-11-02" },
  { id: "e2", razaoSocial: "Transportes Rio Claro S.A.", cnpj: cnpjComDigitos("193746520001"), criadaEm: "2026-11-10" },
  { id: "e3", razaoSocial: "Construtora Vale Verde Ltda.", cnpj: cnpjComDigitos("275839140001"), criadaEm: "2026-10-20" },
];

type Linha = [nome: string, nascimento: string, setor: string, funcao: string, admissao: string];

const P1: Linha[] = [
  ["Sérgio Aparecido Lima", "1979-03-14", "Produção", "Operador de prensa", "2009-02-02"],
  ["Maria Aparecida Santos", "1984-07-22", "Administrativo", "Assistente de RH", "2012-05-14"],
  ["Rodrigo Alves Pereira", "1991-11-03", "Manutenção", "Mecânico industrial", "2016-08-01"],
  ["Edinaldo Souza Rocha", "1975-01-30", "Produção", "Soldador", "2005-03-21"],
  ["Josias Ferreira Nunes", "1988-09-09", "Logística", "Conferente", "2014-10-06"],
  ["Juliana Mendes Costa", "1995-04-17", "Administrativo", "Analista financeira", "2021-01-11"],
  ["Antônio Carlos Batista", "1969-12-05", "Produção", "Líder de turno", "2001-06-18"],
  ["Fernanda Oliveira Prado", "1993-02-26", "Logística", "Operadora de empilhadeira", "2019-04-01"],
  ["Wellington Ribeiro Dias", "1990-06-12", "Manutenção", "Eletricista", "2017-09-04"],
  ["Patrícia Gomes Vieira", "1987-08-08", "Produção", "Inspetora de qualidade", "2013-11-25"],
  ["Cláudio Martins Freitas", "1982-10-19", "Logística", "Motorista", "2010-07-12"],
  ["Renata Lopes Teixeira", "1998-05-01", "Administrativo", "Recepcionista", "2023-02-06"],
  ["Marcos Vinícius Araújo", "1996-03-28", "Produção", "Operador de torno", "2022-08-15"],
  ["Luiz Henrique Barros", "1980-01-15", "Manutenção", "Técnico de segurança", "2011-03-07"],
];

const P2: Linha[] = [
  ["Adriano José Cunha", "1986-04-04", "Frota", "Motorista carreteiro", "2015-05-05"],
  ["Simone Ramos Pires", "1992-12-12", "Administrativo", "Assistente de tráfego", "2020-03-02"],
  ["Gilberto Fonseca Leal", "1977-07-07", "Oficina", "Mecânico diesel", "2008-09-15"],
  ["Tatiane Duarte Melo", "1994-09-21", "Frota", "Motorista", "2018-01-22"],
  ["Paulo Roberto Sales", "1983-02-14", "Oficina", "Borracheiro", "2012-06-11"],
];

const P3: Linha[] = [
  ["Carlos Eduardo Moura", "1981-05-19", "Obra", "Pedreiro", "2014-03-03"],
  ["Ana Paula Ribeiro", "1990-10-02", "Administrativo", "Auxiliar administrativa", "2019-07-15"],
  ["José Roberto Tavares", "1973-08-23", "Obra", "Mestre de obras", "2006-01-09"],
  ["Débora Cristina Alves", "1996-01-11", "Segurança", "Técnica de segurança", "2022-05-02"],
  ["Francisco das Chagas", "1978-12-30", "Obra", "Carpinteiro", "2010-09-20"],
  ["Lucas Gabriel Sousa", "1999-06-06", "Obra", "Servente", "2023-11-13"],
  ["Marta Regina Lopes", "1985-03-27", "Administrativo", "Compradora", "2016-02-01"],
  ["Ivan Pereira Nascimento", "1989-09-14", "Obra", "Armador", "2013-04-08"],
];

function funcionarios(linhas: Linha[], empresaId: string, offset: number): Funcionario[] {
  return linhas.map(([nome, nascimento, setor, funcao, admissao], i) => ({
    id: `${empresaId}f${i}`,
    empresaId,
    nome,
    cpfFinal: cpfFinal(cpfDeTeste(i + offset)),
    nascimento,
    setor,
    funcao,
    admissao,
  }));
}

export const OFFSET_CPF: Record<string, number> = { e1: 0, e2: 20, e3: 40 };

export const FUNCIONARIOS: Funcionario[] = [
  ...funcionarios(P1, "e1", 0),
  ...funcionarios(P2, "e2", 20),
  ...funcionarios(P3, "e3", 40),
];

/** Período de cada eleição em relação a hoje: [dias, hora]. O seed do banco usa o mesmo. */
export const PERIODOS: Record<string, { inicio: [number, string]; fim: [number, string] }> = {
  el1: { inicio: [0, "07:00"], fim: [1, "18:00"] },
  el2: { inicio: [3, "08:00"], fim: [4, "17:00"] },
  el3: { inicio: [-6, "07:00"], fim: [-4, "18:00"] },
};

function periodoDe(id: string): { inicio: string; fim: string } {
  const p = PERIODOS[id]!;
  return { inicio: dia(...p.inicio), fim: dia(...p.fim) };
}

export const ELEICOES: Eleicao[] = [
  { id: "el1", empresaId: "e1", token: "boa-vista-2026", ...periodoDe("el1"), titulares: 2 },
  { id: "el2", empresaId: "e2", token: "rio-claro-2026", ...periodoDe("el2"), titulares: 1 },
  { id: "el3", empresaId: "e3", token: "vale-verde-2026", ...periodoDe("el3"), titulares: 1 },
];

export const CANDIDATOS: Candidato[] = [
  { id: "c0", eleicaoId: "el1", funcionarioId: "e1f0", apelido: "Cacheta" },
  { id: "c1", eleicaoId: "el1", funcionarioId: "e1f1", apelido: "Cida" },
  { id: "c2", eleicaoId: "el1", funcionarioId: "e1f2", apelido: "Digão" },
  { id: "c3", eleicaoId: "el1", funcionarioId: "e1f3", apelido: "Nado" },
  { id: "c4", eleicaoId: "el2", funcionarioId: "e2f2", apelido: "Gil" },
  { id: "c5", eleicaoId: "el2", funcionarioId: "e2f0", apelido: "Baiano" },
  { id: "c6", eleicaoId: "el3", funcionarioId: "e3f2", apelido: "Zé Roberto" },
  { id: "c7", eleicaoId: "el3", funcionarioId: "e3f3", apelido: "Débora" },
  { id: "c8", eleicaoId: "el3", funcionarioId: "e3f7", apelido: "Ivan" },
];

/** Quem já votou na eleição aberta e os votos (embaralhados ao carregar). */
export const JA_VOTARAM_EL1: Array<[funcionarioId: string, candidatoId: string | null]> = [
  ["e1f1", "c0"],
  ["e1f3", "c1"],
  ["e1f4", "c0"],
  ["e1f6", "c2"],
  ["e1f10", "c0"],
  ["e1f13", null],
];

/** Eleição encerrada: todos menos um votaram. */
export const JA_VOTARAM_EL3: Array<[funcionarioId: string, candidatoId: string | null]> = [
  ["e3f0", "c6"],
  ["e3f1", "c7"],
  ["e3f2", "c6"],
  ["e3f3", "c7"],
  ["e3f4", "c6"],
  ["e3f6", "c8"],
  ["e3f7", null],
];
