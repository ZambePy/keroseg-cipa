import { expect, test, type Page } from "@playwright/test";
import { bancoLigado, cnpjDe, cpfDe, criarEleicao, criarRh, emailKeroseg, gravarVotos, limpar, linkDeAcesso, rest, type Pessoa } from "./apoio-banco";

/*
 * A eleição de ponta a ponta contra o banco real: cadastro pela KeroSeg, voto pelo celular,
 * o que o RH pode ver e o resultado depois do fim. Só roda com as chaves no .env.local.
 * Os dois projetos (celular e desktop) rodam ao mesmo tempo, cada um com os seus CNPJs.
 */
test.skip(() => !bancoLigado, "Sem as chaves do Supabase no .env.local: o app está na demonstração.");
test.describe.configure({ mode: "serial" });

let cnpjs: { aberta: string; encerrada: string; nova: string };
let aberta: Awaited<ReturnType<typeof criarEleicao>>;
let encerrada: Awaited<ReturnType<typeof criarEleicao>>;
let linkRh: string;
let pessoas: Pessoa[];

const mascara = (cpf: string) => cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");

test.beforeAll(async ({}, info) => {
  const n = info.project.name === "celular" ? "1" : "2";
  cnpjs = { aberta: cnpjDe(`44555666000${n}`), encerrada: cnpjDe(`55666777000${n}`), nova: cnpjDe(`66777888000${n}`) };
  await limpar(Object.values(cnpjs));

  pessoas = [
    { nome: "Alice Prado Lima", cpf: cpfDe(`33344455${n}`), nascimento: "14/03/1989", setor: "Produção", admissao: "2012-02-01", candidato: "Alice" },
    { nome: "Bruno Sales Reis", cpf: cpfDe(`33344456${n}`), nascimento: "02/09/1993", setor: "Produção", admissao: "2019-06-10", candidato: "Bruno" },
    { nome: "Clara Nunes Faria", cpf: cpfDe(`33344457${n}`), nascimento: "27/11/1985", setor: "Logística", admissao: "2016-08-22" },
    { nome: "Davi Torres Melo", cpf: cpfDe(`33344458${n}`), nascimento: "09/05/1998", setor: "Logística", admissao: "2021-01-04" },
  ];
  aberta = await criarEleicao({ cnpj: cnpjs.aberta, razao: `E2E Aberta ${info.project.name} Ltda.`, pessoas, estado: "aberta", titulares: 1, suplentes: 1 });
  linkRh = criarRh(`rh-e2e-${info.project.name}@keroseg.example`, cnpjs.aberta);

  // Encerrada, com empate: Alice (2012) e Bruno (2019) com um voto cada, e um voto em branco.
  encerrada = await criarEleicao({ cnpj: cnpjs.encerrada, razao: `E2E Encerrada ${info.project.name} Ltda.`, pessoas, estado: "encerrada", titulares: 1, suplentes: 1 });
  await gravarVotos(
    encerrada.eleicaoId,
    ["Alice Prado Lima", "Bruno Sales Reis", "Clara Nunes Faria"].map(encerrada.idDe),
    [encerrada.candidatoId("Bruno"), null, encerrada.candidatoId("Alice")],
  );
});

test.afterAll(async () => {
  if (cnpjs) await limpar(Object.values(cnpjs));
});

async function entrar(page: Page, token: string, cpf: string, nascimento: string) {
  await page.goto(`/v/${token}`);
  await page.getByLabel("CPF").fill(mascara(cpf));
  await page.getByLabel("Data de nascimento").fill(nascimento);
  await page.getByRole("button", { name: "Entrar" }).click();
}

test("o funcionário vota uma vez, recebe o comprovante e não vota de novo", async ({ page }) => {
  const clara = pessoas[2]!;

  await entrar(page, aberta.token, clara.cpf, "28/11/1985");
  await expect(page.getByText("CPF ou data de nascimento não conferem.")).toBeVisible();

  await entrar(page, aberta.token, clara.cpf, clara.nascimento);
  await expect(page.getByRole("radiogroup", { name: "Candidatos" })).toBeVisible();
  const continuar = page.getByRole("button", { name: "Continuar" });
  await expect(continuar).toBeDisabled();
  await page.getByRole("radio", { name: /Alice/ }).click();
  await continuar.click();
  await page.getByRole("button", { name: "Confirmar voto" }).click();
  await expect(page.getByRole("heading", { name: /Seu voto foi registrado/ })).toBeVisible();

  await entrar(page, aberta.token, clara.cpf, clara.nascimento);
  await expect(page.getByText("Você já votou.")).toBeVisible();

  // Voto secreto: o voto não leva pessoa nem hora; a participação não leva candidato.
  const votos = await rest<Array<Record<string, unknown>>>(`votos?select=*&eleicao_id=eq.${aberta.eleicaoId}`);
  const participacao = await rest<Array<Record<string, unknown>>>(`participacao?select=*&eleicao_id=eq.${aberta.eleicaoId}`);
  expect(votos).toHaveLength(1);
  expect(Object.keys(votos[0]!).sort()).toEqual(["candidato_id", "eleicao_id", "id"]);
  expect(participacao).toHaveLength(1);
  expect(Object.keys(participacao[0]!).sort()).toEqual(["dia", "eleicao_id", "funcionario_id"]);
  expect(await rest<unknown[]>(`sessoes_voto?select=id&eleicao_id=eq.${aberta.eleicaoId}`)).toHaveLength(0);
});

test("o RH vê quem votou, nunca a contagem, e não entra na área da KeroSeg", async ({ page }) => {
  await page.goto(linkRh);
  await expect(page).toHaveURL(/\/painel$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("E2E Aberta");
  // A lista abre em "Faltam votar": a Clara já votou, o Davi ainda não.
  await expect(page.locator("text=Davi Torres Melo >> visible=true").first()).toBeVisible();
  await expect(page.getByText("Clara Nunes Faria")).toHaveCount(0);

  await page.goto("/painel/resultado");
  await expect(page.getByText(/A contagem fica fechada/)).toBeVisible();
  await expect(page.getByText(/\d+ votos?\b/)).toHaveCount(0);

  await page.goto("/admin");
  await expect(page).toHaveURL(/\/painel$/);
  await page.goto(`/admin/empresas/${encerrada.empresaId}`);
  await expect(page).toHaveURL(/\/painel$/);
});

test("depois do fim o link mostra o resultado, com o empate decidido por tempo de serviço", async ({ page }) => {
  await page.goto(`/v/${encerrada.token}`);
  await expect(page.getByText("O período de votação acabou.")).toBeVisible();
  await expect(page.getByLabel("CPF")).toHaveCount(0);

  const corpo = await page.locator("body").innerText();
  expect(corpo.indexOf("Alice")).toBeGreaterThan(-1);
  expect(corpo.indexOf("Alice")).toBeLessThan(corpo.indexOf("Bruno"));
  await expect(page.getByText("Empate resolvido por tempo de serviço (NR-5).").first()).toBeVisible();
  await expect(page.getByText("Titular", { exact: true })).toHaveCount(1);
  await expect(page.getByText("Suplente", { exact: true })).toHaveCount(1);
});

test("a KeroSeg cadastra a empresa, importa a planilha e cria a eleição", async ({ page }, info) => {
  const n = info.project.name === "celular" ? "1" : "2";
  await page.goto(await linkDeAcesso(await emailKeroseg()));
  await expect(page).toHaveURL(/\/admin$/);

  await page.goto("/admin/empresas/nova");
  await page.getByLabel("Razão social").fill(`E2E Nova ${info.project.name} Ltda.`);
  await page.getByLabel("CNPJ").fill("11.111.111/1111-11");
  await page.getByLabel("Cidade").fill("Barueri");
  await page.getByLabel("Estado").selectOption("SP");
  await page.getByRole("button", { name: "Cadastrar empresa" }).click();
  await expect(page.getByText(/CNPJ inválido/)).toBeVisible();
  await page.getByLabel("CNPJ").fill(cnpjs.nova);
  await page.getByRole("button", { name: "Cadastrar empresa" }).click();
  await expect(page).toHaveURL(/\/admin\/empresas\/[0-9a-f-]{36}$/);
  const empresaId = page.url().split("/").pop()!;

  await page.goto(`/admin/empresas/${empresaId}/funcionarios`);
  const csv = [
    "Nome;CPF;Nascimento;Setor;Função;Admissão",
    `Elisa Moura Dias;${cpfDe(`44455566${n}`)};10/02/1990;Produção;Operadora;03/03/2018`,
    `Fábio Costa Luz;${cpfDe(`44455567${n}`)};22/07/1984;Produção;Soldador;01/06/2011`,
    "Gil CPF Errado;123.456.789-00;01/01/1990;Logística;Motorista;01/01/2020",
  ].join("\r\n");
  await page.locator("input[type=file]").setInputFiles({ name: "funcionarios.csv", mimeType: "text/csv", buffer: Buffer.from(csv, "utf8") });
  await expect(page.locator("li", { hasText: "Linha 4" })).toContainText("CPF inválido");
  expect(await rest<unknown[]>(`funcionarios?select=id&empresa_id=eq.${empresaId}`)).toHaveLength(0);
  await page.getByRole("button", { name: "Gravar 2 funcionários" }).click();
  await expect(page.getByText("Cadastrados (2)")).toBeVisible();

  const guardados = await rest<Array<{ cpf_hash: string; cpf_final: string }>>(`funcionarios?select=cpf_hash,cpf_final&empresa_id=eq.${empresaId}`);
  expect(guardados.every((f) => /^[0-9a-f]{64}$/.test(f.cpf_hash) && f.cpf_final.startsWith("***."))).toBe(true);

  await page.goto(`/admin/empresas/${empresaId}`);
  const local = (horas: number) => new Date(Date.now() + (horas - 3) * 3600e3).toISOString().slice(0, 16);
  await page.locator("#el-inicio").fill(local(24));
  await page.locator("#el-fim").fill(local(72));
  await page.getByRole("button", { name: "Criar eleição" }).click();
  await expect(page.getByText("Agendada").first()).toBeVisible();
  await expect(page.getByText("Candidatos (0)")).toBeVisible();

  const [eleicao] = await rest<Array<{ token: string }>>(`eleicoes?select=token&empresa_id=eq.${empresaId}`);
  await page.goto(`/v/${eleicao!.token}`);
  await expect(page.getByText(/ainda não começou/i)).toBeVisible();
});
