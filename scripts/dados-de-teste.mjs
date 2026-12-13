// Dados de teste: uma empresa fictícia, 15 funcionários com CPFs fictícios e uma eleição aberta.
//
//   node scripts/dados-de-teste.mjs criar                 eleição aberta por 7 dias
//   node scripts/dados-de-teste.mjs criar --minutos 5     eleição que fecha em 5 minutos (para ver o resultado)
//   node scripts/dados-de-teste.mjs apagar                apaga tudo o que este script criou
//
// ATENÇÃO: só em ambiente de teste. Rode "apagar" antes de usar o sistema com cliente de verdade.
// Os CPFs são inventados (só os dígitos verificadores são válidos) e não são de ninguém conhecido.
// O script grava TESTE-LOCAL.md na raiz, que fica fora do git.
import { writeFileSync, rmSync } from "node:fs";
import { banco, cpfComDigitos, cpfFinal, hashCpf, lerEnv, mascararCpf } from "./_base.mjs";

export const CNPJ_TESTE = "11222333000181";
const RAZAO = "Empresa Teste KeroSeg Ltda.";
const RH_EMAIL = "rh-teste@keroseg.example";

const PESSOAS = [
  ["Adriana Lima Rocha", "1988-04-12", "Produção", "Operadora de prensa", "2015-03-02"],
  ["Bruno Carvalho Dias", "1992-09-30", "Produção", "Soldador", "2018-07-16"],
  ["Carla Menezes Pinto", "1985-01-25", "Produção", "Líder de turno", "2010-02-01"],
  ["Diego Farias Nunes", "1996-06-08", "Produção", "Ajudante geral", "2022-01-10"],
  ["Elaine Souza Prado", "1990-11-17", "Produção", "Operadora de máquina", "2016-09-05"],
  ["Fábio Teixeira Luz", "1983-03-03", "Manutenção", "Eletricista", "2012-05-21"],
  ["Gisele Andrade Reis", "1994-07-22", "Manutenção", "Mecânica industrial", "2019-11-04"],
  ["Heitor Barros Leal", "1979-12-09", "Manutenção", "Encarregado", "2008-08-18"],
  ["Ingrid Moraes Sá", "1998-02-14", "Logística", "Conferente", "2021-04-12"],
  ["João Pedro Alves", "1987-08-27", "Logística", "Operador de empilhadeira", "2014-10-06"],
  ["Karina Duarte Melo", "1991-05-19", "Logística", "Motorista", "2017-06-19"],
  ["Leandro Pires Costa", "1986-10-02", "Logística", "Almoxarife", "2014-10-06"],
  ["Marina Vieira Cruz", "1993-01-11", "Administrativo", "Assistente de RH", "2020-02-03"],
  ["Nelson Ribeiro Paz", "1975-06-30", "Administrativo", "Comprador", "2005-03-14"],
  ["Olívia Castro Neves", "1999-09-05", "Administrativo", "Recepcionista", "2023-08-01"],
].map(([nome, nascimento, setor, funcao, admissao], i) => ({
  nome, nascimento, setor, funcao, admissao, cpf: cpfComDigitos(String(111222331 + i)),
}));
// Os dois candidatos mais votados no roteiro empatam; João Pedro e Leandro têm a mesma admissão de propósito.
const CANDIDATOS = [["Carla Menezes Pinto", "Carla"], ["Fábio Teixeira Luz", "Fábio"], ["João Pedro Alves", "João Pedro"], ["Marina Vieira Cruz", "Marina"]];

const br = (iso) => iso.replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$3/$2/$1");
const args = process.argv.slice(2);
const comando = args[0];
const iMin = args.indexOf("--minutos");
const minutos = iMin >= 0 ? Number(args[iMin + 1]) : null;
if ((comando !== "criar" && comando !== "apagar") || (iMin >= 0 && !(minutos >= 1 && minutos <= 600))) {
  console.error("Uso: node scripts/dados-de-teste.mjs criar [--minutos N] | apagar");
  process.exit(1);
}

const env = lerEnv();
const { rest, auth } = banco(env);

async function apagar() {
  const [empresa] = await rest(`empresas?select=id&cnpj=eq.${CNPJ_TESTE}`);
  if (empresa) {
    const eleicoes = await rest(`eleicoes?select=id&empresa_id=eq.${empresa.id}`);
    for (const e of eleicoes) await rest(`auditoria?detalhe->>eleicao_id=eq.${e.id}`, { method: "DELETE" });
    await rest(`auditoria?detalhe->>empresa_id=eq.${empresa.id}`, { method: "DELETE" });
    await rest(`empresas?id=eq.${empresa.id}`, { method: "DELETE" }); // leva junto funcionários, eleição, candidatos, participação e votos
  }
  const usuarios = (await auth("admin/users?per_page=1000")).users ?? [];
  const rh = usuarios.find((u) => u.email === RH_EMAIL);
  if (rh) await auth(`admin/users/${rh.id}`, { method: "DELETE" });
  rmSync("TESTE-LOCAL.md", { force: true });
  return Boolean(empresa);
}

if (comando === "apagar") {
  console.log((await apagar()) ? "Dados de teste apagados." : "Não havia dados de teste.");
  process.exit(0);
}

if (await apagar()) console.log("Dados de teste antigos apagados.");

const [empresa] = await rest("empresas?select=id", {
  method: "POST", headers: { Prefer: "return=representation" },
  body: JSON.stringify({ razao_social: RAZAO, nome_fantasia: "Empresa Teste", cnpj: CNPJ_TESTE, cidade: "Guarulhos", uf: "SP", email_rh: RH_EMAIL }),
});
const funcionarios = await rest("funcionarios?select=id,nome", {
  method: "POST", headers: { Prefer: "return=representation" },
  body: JSON.stringify(PESSOAS.map((p) => ({
    empresa_id: empresa.id, nome: p.nome, cpf_hash: hashCpf(p.cpf, env.CPF_HMAC_SECRET), cpf_final: cpfFinal(p.cpf),
    nascimento: p.nascimento, setor: p.setor, funcao: p.funcao, admissao: p.admissao,
  }))),
});

// A eleição nasce agendada (os candidatos só entram antes de abrir) e depois é aberta.
const token = `teste-${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 6)}`;
const amanha = new Date(Date.now() + 24 * 3600e3).toISOString();
const [eleicao] = await rest("eleicoes?select=id", {
  method: "POST", headers: { Prefer: "return=representation" },
  body: JSON.stringify({ empresa_id: empresa.id, token, inicio: amanha, fim: new Date(Date.now() + 48 * 3600e3).toISOString(), titulares: 2, suplentes: 1 }),
});
await rest("candidatos", {
  method: "POST", headers: { Prefer: "return=minimal" },
  body: JSON.stringify(CANDIDATOS.map(([nome, apelido]) => ({ eleicao_id: eleicao.id, funcionario_id: funcionarios.find((f) => f.nome === nome).id, apelido }))),
});
const fim = new Date(Date.now() + (minutos ? minutos * 60e3 : 7 * 24 * 3600e3));
await rest(`eleicoes?id=eq.${eleicao.id}`, {
  method: "PATCH", headers: { Prefer: "return=minimal" },
  body: JSON.stringify({ inicio: new Date(Date.now() - 60e3).toISOString(), fim: fim.toISOString() }),
});

const usuario = await auth("admin/users", { method: "POST", body: JSON.stringify({ email: RH_EMAIL, email_confirm: true }) });
await rest("perfis", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ user_id: usuario.id, papel: "rh", empresa_id: empresa.id, nome: "Marina (RH de teste)" }) });

const fimTexto = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }).format(fim);
writeFileSync("TESTE-LOCAL.md", `# Dados de teste (não vai para o git)

> **Só para teste.** Antes de usar com cliente de verdade, rode: \`node scripts/dados-de-teste.mjs apagar\`

## Empresa

- ${RAZAO} (nome fantasia: Empresa Teste), CNPJ 11.222.333/0001-81
- Eleição aberta até **${fimTexto}** (horário de Brasília). 2 titulares e 1 suplente.
- Candidatos: ${CANDIDATOS.map(([, a]) => a).join(", ")}.

## Link de votação

http://localhost:3000/v/${token}

## Como entrar nos painéis (link de uso único, sem e-mail)

\`\`\`powershell
node scripts/acesso.mjs ${RH_EMAIL}        # RH da empresa de teste
node scripts/acesso.mjs SEU-EMAIL-KEROSEG  # sua conta da KeroSeg
\`\`\`

Cada comando imprime um link. Abra no navegador; ele vale uma vez.

## Eleitores (CPF e data de nascimento)

| Nome | CPF | Nascimento | Setor | Admissão |
|---|---|---|---|---|
${PESSOAS.map((p) => `| ${p.nome} | ${mascararCpf(p.cpf)} | ${br(p.nascimento)} | ${p.setor} | ${br(p.admissao)} |`).join("\n")}

João Pedro e Leandro têm a mesma data de admissão, para testar o desempate.

## Para ver o resultado

O resultado só aparece depois do fim. Para não esperar 7 dias:

\`\`\`powershell
node scripts/dados-de-teste.mjs criar --minutos 5
\`\`\`

Isso recria tudo com uma eleição que fecha em 5 minutos (o link de votação muda; veja este arquivo de novo).

## Apagar tudo

\`\`\`powershell
node scripts/dados-de-teste.mjs apagar
\`\`\`
`);
console.log(`Criado: ${RAZAO}, ${PESSOAS.length} funcionários, eleição aberta até ${fimTexto}.`);
console.log(`Votação: http://localhost:3000/v/${token}`);
console.log("CPFs, datas e como entrar: veja o arquivo TESTE-LOCAL.md");
