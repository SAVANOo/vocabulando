import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const SCREENSHOT_DIR =
  "C:/Users/savio/.gemini/antigravity-cli/brain/a305b31b-2608-4544-9d8e-3d0e258960e3/scratch/screenshots/vocabulando";

async function assertNoWcagViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(results.violations).toEqual([]);
}

test("Fluxo completo no navegador + Auditoria WCAG AA (@axe-core) em 1440x900 e 375x812 (Dia/Noite)", async ({
  page,
}) => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/?season=christmas");

  // 1. Onboarding sem paywall bloqueante (testa também fechamento por Escape)
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();

  // 2. Auditoria WCAG AA no Feed (Modo Dia 1440x900) + screenshot
  await expect(page.getByRole("heading", { name: "eloquência" })).toBeVisible();
  await assertNoWcagViolations(page);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, "web-feed-day-1440.png"), fullPage: false });

  // 3. Troca de idioma ES-ES e volta para PT-BR
  await page.getByLabel("Idioma do léxico").selectOption("es-ES");
  await expect(page.getByRole("heading", { name: "elocuencia" })).toBeVisible();
  await page.getByLabel("Idioma do léxico").selectOption("pt-BR");
  await expect(page.getByRole("heading", { name: "eloquência" })).toBeVisible();

  // 4. Alternar para Modo Noite, auditar WCAG AA e capturar screenshot
  await page.getByRole("button", { name: /Ativar modo noite/i }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "night");
  await assertNoWcagViolations(page);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, "web-feed-night-1440.png"), fullPage: false });

  // Voltar para Modo Dia
  await page.getByRole("button", { name: /Ativar modo dia/i }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "day");

  // 5. Favoritar palavra e criar nova coleção + verificar ausência de vazamento de IDs
  await page.getByRole("button", { name: "Salvar palavra" }).first().click();
  await expect(page.getByRole("button", { name: /Coleções \(1\)/ })).toBeVisible();
  await page.getByRole("button", { name: /Coleções \(1\)/ }).click();
  await page.getByPlaceholder(/Nome da nova coleção/i).fill("Reuniões Executivas");
  await page.getByRole("button", { name: "Criar coleção" }).click();
  await expect(page.getByRole("heading", { name: "Reuniões Executivas" })).toBeVisible();
  await assertNoWcagViolations(page);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, "web-collections-day-1440.png"), fullPage: false });

  // 6. Prática & Revisão
  await page.getByRole("button", { name: /Prática & Revisão/ }).click();
  await expect(page.getByRole("heading", { name: /Prática Contextual & Revisão/ })).toBeVisible();
  await assertNoWcagViolations(page);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, "web-quiz-day-1440.png"), fullPage: false });

  // 7. Refinador Web
  await page.getByRole("button", { name: /Refinador Web/ }).click();
  await page.getByRole("button", { name: "Refinar texto" }).click();
  await expect(page.getByText(/Precisamos ratificar o novo acordo/i)).toBeVisible();
  await assertNoWcagViolations(page);

  // 8. Conta, Registro/Login & LGPD
  await page.getByRole("button", { name: /Conta & Planos/ }).click();
  await expect(page.getByText(/Plano Gratuito/i)).toBeVisible();
  await assertNoWcagViolations(page);
  await page.getByRole("button", { name: "Criar Conta (Senha)" }).click();
  await page.getByPlaceholder("Seu nome").fill("Sávio E2E");
  await page.getByPlaceholder("seu@email.com").fill(`e2e-${Date.now()}@vocabulando.app`);
  await page.getByPlaceholder(/Senha/i).fill("SenhaSegura123");
  await page.getByRole("button", { name: "Registrar conta" }).click();
  await expect(page.getByText(/Conta registrada com sucesso!/i)).toBeVisible();

  // 9. Viewport Mobile 375x812 (Dia e Noite) + Auditoria WCAG AA
  await page.getByRole("button", { name: "Verbetes" }).click();
  await page.setViewportSize({ width: 375, height: 812 });
  await assertNoWcagViolations(page);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, "web-feed-day-375.png"), fullPage: false });

  await page.getByRole("button", { name: /Ativar modo noite/i }).click();
  await assertNoWcagViolations(page);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, "web-feed-night-375.png"), fullPage: false });
});

test("Design Preview unificado (docs/design-preview.html) — Dia, Noite e 6 Datas Sazonais", async ({ page }) => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const previewPath = path.resolve(process.cwd(), "docs", "design-preview.html");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(pathToFileURL(previewPath).href);

  await expect(page.getByText("Vocabulando").first()).toBeVisible();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, "design-preview-day.png"), fullPage: true });

  await page.getByLabel("Selecionar tema sazonal").selectOption("carnival");
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, "design-preview-carnival.png"), fullPage: false });

  await page.getByLabel("Selecionar tema sazonal").selectOption("junina");
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, "design-preview-junina.png"), fullPage: false });

  await page.getByLabel("Selecionar tema sazonal").selectOption("halloween");
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, "design-preview-halloween.png"), fullPage: false });

  await page.getByLabel("Selecionar tema sazonal").selectOption("christmas");
  await page.getByRole("button", { name: "Modo Noite" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "night");
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, "design-preview-night.png"), fullPage: true });
});
