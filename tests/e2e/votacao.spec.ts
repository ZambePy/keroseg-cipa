import { expect, test, type Page } from "@playwright/test";
import { cpfComDigitos, mascararCpf } from "../../src/lib/documentos";
import { bancoLigado } from "./apoio-banco";

/*
 * Fluxo do eleitor contra os dados de demonstração. Cada teste entra com um
 * funcionário diferente que ainda não votou (o servidor guarda os votos em memória).
 * Quem já votou no seed: e1f1, e1f3, e1f4, e1f6, e1f10, e1f13.
 */
const LINK = "/v/boa-vista-2026";

// Com o banco ligado, as empresas de demonstração não existem: quem cobre a eleição é o banco.spec.ts.
test.skip(() => bancoLigado, "O app está ligado ao banco; estes testes são da demonstração.");

async function entrar(page: Page, cpf: string, nascimento: string) {
  await page.goto(LINK);
  await page.getByLabel("CPF").fill(cpf);
  await page.getByLabel("Data de nascimento").fill(nascimento);
  await page.getByRole("button", { name: "Entrar" }).click();
}

// CPFs do seed: índice 0..13 na Metalúrgica (cpfDeTeste). Pegamos pelo painel de demonstração.
async function eleitorLivre(page: Page): Promise<{ cpf: string; nascimento: string } | null> {
  await page.goto(LINK);
  const detalhes = page.getByText("Demonstração: entrar como um funcionário");
  if ((await detalhes.count()) === 0) return null;
  await detalhes.click();
  const texto = await page.locator("details li").first().innerText();
  const cpf = texto.match(/CPF (\d{3}\.\d{3}\.\d{3}-\d{2})/)?.[1];
  const nasc = texto.match(/nascimento (\d{2}\/\d{2}\/\d{4})/)?.[1];
  if (!cpf || !nasc) throw new Error("Sem eleitor de teste disponível.");
  return { cpf, nascimento: nasc };
}

test.describe("votação do eleitor", () => {
  test("vota uma vez, recebe comprovante e não consegue votar de novo", async ({ page }) => {
    const livre = await eleitorLivre(page);
    // Os votos ficam em memória: depois de 8 execuções sem reiniciar `npm run dev`, ninguém sobra.
    test.skip(livre === null, "Todos os funcionários de teste já votaram; reinicie o servidor.");
    const { cpf, nascimento } = livre!;
    await entrar(page, cpf, nascimento);

    await expect(page.getByRole("heading", { name: /Escolha seu candidato/ })).toBeVisible();
    const continuar = page.getByRole("button", { name: "Continuar" });
    await expect(continuar).toBeDisabled();
    await page.getByRole("radio", { name: /Cacheta/ }).click();
    await continuar.click();

    await expect(page.getByRole("heading", { name: "Confirme seu voto" })).toBeVisible();
    await page.getByRole("button", { name: "Confirmar voto" }).click();

    await expect(page.getByRole("heading", { name: /Seu voto foi registrado/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Comprovante CIPA-/ })).toBeVisible();

    // Segunda tentativa com a mesma pessoa
    await entrar(page, cpf, nascimento);
    await expect(page.getByText("Você já votou.")).toBeVisible();
  });

  test("CPF e nascimento errados mostram o erro genérico, sem dizer qual", async ({ page }) => {
    // CPF válido mas inexistente, diferente a cada execução (o limite de 5 falhas por CPF é real).
    const base = String(Math.floor(100_000_000 + Math.random() * 899_999_999));
    await entrar(page, mascararCpf(cpfComDigitos(base)), "01/01/1990");
    await expect(page.getByText("CPF ou data de nascimento não conferem.")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Entre para votar" })).toBeVisible();
  });

  test("antes do início mostra quando começa e não aceita entrada", async ({ page }) => {
    await page.goto("/v/rio-claro-2026");
    await expect(page.getByRole("heading", { name: "A votação ainda não começou." })).toBeVisible();
    await expect(page.getByLabel("CPF")).toHaveCount(0);
  });

  test("depois do fim mostra o resultado sem login", async ({ page }) => {
    await page.goto("/v/vale-verde-2026");
    await expect(page.getByRole("heading", { name: "O período de votação acabou." })).toBeVisible();
    await expect(page.getByText("Titular").first()).toBeVisible();
    await expect(page.getByLabel("CPF")).toHaveCount(0);
  });

  test("link inválido", async ({ page }) => {
    await page.goto("/v/nao-existe");
    await expect(page.getByRole("heading", { name: "Este link não existe." })).toBeVisible();
  });
});

test.describe("painéis", () => {
  test("RH vê andamento e nunca a contagem antes do fim", async ({ page }) => {
    await page.goto("/entrar");
    await page.getByRole("button", { name: /RH da empresa/ }).click();
    await page.waitForURL("**/painel");
    await expect(page.getByRole("heading", { name: "Metalúrgica Boa Vista Ltda." })).toBeVisible();
    await expect(page.getByText("Faltam votar").first()).toBeVisible();
    await expect(page.getByText(/votos$/)).toHaveCount(0);
    await expect(page.getByText("Titular")).toHaveCount(0);

    await page.goto("/painel/resultado");
    await expect(page.getByRole("heading", { name: /O resultado sai/ })).toBeVisible();
  });

  test("RH não entra no painel da KeroSeg", async ({ page }) => {
    await page.goto("/entrar");
    await page.getByRole("button", { name: /RH da empresa/ }).click();
    await page.waitForURL("**/painel");
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/painel$/);
  });

  test("sem sessão, /painel e /admin mandam para /entrar", async ({ page }) => {
    await page.goto("/painel");
    await expect(page).toHaveURL(/\/entrar/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/entrar/);
  });

  test("KeroSeg vê as empresas e o resultado da encerrada", async ({ page }) => {
    await page.goto("/entrar");
    await page.getByRole("button", { name: /^KeroSeg/ }).click();
    await page.waitForURL("**/admin");
    await page.getByRole("link", { name: /Construtora Vale Verde/ }).click();
    await expect(page.getByRole("heading", { name: "Resultado" })).toBeVisible();
    await expect(page.getByText("Titular").first()).toBeVisible();
  });
});
