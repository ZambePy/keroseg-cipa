import { hashCpf } from "@/lib/cpf-hash";
import { uuidDe } from "./ids";
import { CANDIDATOS, ELEICOES, EMPRESAS, FUNCIONARIOS, JA_VOTARAM_EL1, JA_VOTARAM_EL3, OFFSET_CPF, PERIODOS, cpfDeTeste } from "./seed";

/*
 * Gera o supabase/seed.sql a partir dos mesmos dados de demonstração (seed.ts).
 * As datas são relativas ao dia em que o seed roda, para sempre existir uma eleição
 * aberta, uma agendada e uma encerrada. Só para desenvolvimento: nunca rodar em produção.
 */

/** Segredo do CPF usado no seed de desenvolvimento. O de produção é outro e fica só nos segredos do Worker, na Cloudflare. */
export const SEGREDO_CPF_DEV = "segredo-apenas-para-desenvolvimento";

export { uuidDe };

const txt = (v: string) => `'${v.replace(/'/g, "''")}'`;
const id = (v: string) => `'${uuidDe(v)}'`;
const quando = ([dias, hora]: [number, string]) => `(((now() at time zone 'America/Sao_Paulo')::date + ${dias}) + time '${hora}') at time zone 'America/Sao_Paulo'`;

export function gerarSeedSql(segredo: string = SEGREDO_CPF_DEV): string {
  const linhas: string[] = [
    "-- Gerado por src/lib/dados/seed-sql.ts (npm run db:seed-sql). Não editar à mão.",
    "-- Dados de demonstração, só para desenvolvimento. CPFs de teste, com o segredo de desenvolvimento.",
    "",
    "-- O seed grava candidatos e votos de eleições que já começaram: desliga as travas só aqui.",
    "set session_replication_role = replica;",
    "",
    "insert into public.empresas (id, razao_social, cnpj, criada_em) values",
    EMPRESAS.map((e) => `  (${id(e.id)}, ${txt(e.razaoSocial)}, ${txt(e.cnpj)}, ${txt(e.criadaEm)})`).join(",\n") + ";",
    "",
    "insert into public.funcionarios (id, empresa_id, nome, cpf_hash, cpf_final, nascimento, setor, funcao, admissao) values",
    FUNCIONARIOS.map((f) => {
      const indice = Number(f.id.replace(/^e\d+f/, "")) + (OFFSET_CPF[f.empresaId] ?? 0);
      const cpf = cpfDeTeste(indice);
      return `  (${id(f.id)}, ${id(f.empresaId)}, ${txt(f.nome)}, ${txt(hashCpf(cpf, segredo))}, ${txt(f.cpfFinal)}, ${txt(f.nascimento)}, ${txt(f.setor)}, ${txt(f.funcao)}, ${txt(f.admissao)})`;
    }).join(",\n") + ";",
    "",
    "insert into public.eleicoes (id, empresa_id, token, inicio, fim, titulares, suplentes) values",
    ELEICOES.map((e) => {
      const p = PERIODOS[e.id]!;
      return `  (${id(e.id)}, ${id(e.empresaId)}, ${txt(e.token)}, ${quando(p.inicio)}, ${quando(p.fim)}, ${e.titulares}, ${e.suplentes ?? e.titulares})`;
    }).join(",\n") + ";",
    "",
    "insert into public.candidatos (id, eleicao_id, funcionario_id, apelido) values",
    CANDIDATOS.map((c) => `  (${id(c.id)}, ${id(c.eleicaoId)}, ${id(c.funcionarioId)}, ${txt(c.apelido)})`).join(",\n") + ";",
    "",
  ];

  const jaVotaram: Array<[string, Array<[string, string | null]>, number]> = [
    ["el1", JA_VOTARAM_EL1, 0],
    ["el3", JA_VOTARAM_EL3, 5],
  ];
  for (const [eleicao, lista, diasAtras] of jaVotaram) {
    linhas.push(
      "insert into public.participacao (eleicao_id, funcionario_id, dia) values",
      lista.map(([f]) => `  (${id(eleicao)}, ${id(f)}, (now() at time zone 'America/Sao_Paulo')::date - ${diasAtras})`).join(",\n") + ";",
      "",
      "-- Os votos entram em ordem sorteada, sem relação com a lista de quem votou.",
      "insert into public.votos (eleicao_id, candidato_id)",
      `select ${id(eleicao)}, v.candidato from (values`,
      lista.map(([, c]) => `  (${c ? `${id(c)}::uuid` : "null::uuid"})`).join(",\n"),
      ") as v (candidato) order by random();",
      "",
    );
  }
  linhas.push("set session_replication_role = default;", "");
  return linhas.join("\n");
}
