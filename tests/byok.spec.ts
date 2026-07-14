import { test, expect } from "@playwright/test";

const MOCK_BYOK = JSON.stringify({ provider: "mock", apiKey: "test", model: "mock" });

test.describe("BYOK gate and settings", () => {
  test("no key: AI feature is disabled with an inline hint pointing to Settings", async ({ page }) => {
    await page.addInitScript(() => localStorage.removeItem("byok"));
    await page.goto("/");

    await expect(page.getByTestId("byok-hint")).toBeVisible();
    await expect(page.getByTestId("byok-hint")).toContainText(/Settings/i);
    await expect(page.getByTestId("submit-btn")).toBeDisabled();
  });

  test("key set: AI feature is enabled and works with the mock language model", async ({ page }) => {
    await page.addInitScript((v) => localStorage.setItem("byok", v), MOCK_BYOK);
    await page.goto("/");

    await expect(page.getByTestId("byok-hint")).toHaveCount(0);
    await expect(page.getByTestId("submit-btn")).toBeEnabled();

    await page.getByTestId("symptoms-input").fill("Fever and body aches");
    await page.getByTestId("submit-btn").click();
    await expect(page.getByTestId("urgency-level")).toBeVisible({ timeout: 15_000 });
  });

  test("settings page persists the BYOK config to localStorage and clears it", async ({ page }) => {
    await page.goto("/settings");

    await page.getByTestId("provider-select").selectOption("openai");
    await expect(page.getByTestId("apikey-label")).toContainText(/OpenAI/i);

    await page.getByTestId("apikey-input").fill("sk-test-123");
    await page.getByTestId("model-select").selectOption("gpt-4o");
    await page.getByTestId("save-btn").click();

    const stored = await page.evaluate(() => localStorage.getItem("byok"));
    expect(stored).toContain("openai");
    expect(stored).toContain("gpt-4o");
    expect(stored).toContain("sk-test-123");

    await page.getByTestId("clear-btn").click();
    const cleared = await page.evaluate(() => localStorage.getItem("byok"));
    expect(cleared).toBeNull();
  });

  test("model options update when the provider changes", async ({ page }) => {
    await page.goto("/settings");

    await page.getByTestId("provider-select").selectOption("anthropic");
    await expect(page.getByTestId("model-select")).toContainText("claude-haiku-4-5");

    await page.getByTestId("provider-select").selectOption("google");
    await expect(page.getByTestId("model-select")).toContainText("gemini-2.0-flash");
  });
});
