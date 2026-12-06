import { expect, test } from "@playwright/test";

test.describe("página /design", () => {
  test("carrega sem erro no console e sem rolagem lateral", async ({ page }) => {
    const erros: string[] = [];
    page.on("pageerror", (e) => erros.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") erros.push(m.text());
    });

    await page.goto("/design");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Sistema");

    const larguraDoc = await page.evaluate(() => document.documentElement.scrollWidth);
    const larguraTela = page.viewportSize()?.width ?? 0;
    expect(larguraDoc).toBeLessThanOrEqual(larguraTela);
    expect(erros).toEqual([]);
  });

  test("cédula: escolher habilita Continuar e as setas trocam a opção", async ({ page }) => {
    await page.goto("/design");
    const cedula = page.getByRole("radiogroup", { name: "Candidatos" });
    const continuar = page.getByRole("button", { name: "Continuar" });

    await expect(continuar).toBeDisabled();
    await cedula.getByRole("radio", { name: /Cacheta/ }).click();
    await expect(continuar).toBeEnabled();

    // O Radix marca a opção quando o foco chega com a seta ainda pressionada;
    // segurar 80 ms imita uma pessoa (o press() do Playwright solta rápido demais).
    // Na primeira compilação do dev server a página ainda hidrata; por isso o toPass.
    await expect(async () => {
      await page.keyboard.down("ArrowDown");
      await page.waitForTimeout(80);
      await page.keyboard.up("ArrowDown");
      await expect(cedula.getByRole("radio", { name: /Cida/ })).toBeChecked({ timeout: 800 });
    }).toPass({ timeout: 8000 });
  });

  test("CPF inválido mostra o erro no campo", async ({ page }) => {
    await page.goto("/design");
    const cpf = page.getByLabel("CPF");
    await cpf.fill("123");
    await page.locator("form").getByRole("button", { name: "Entrar" }).click();
    await expect(cpf).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByText("Digite os 11 números do CPF.")).toBeVisible();
  });
});
