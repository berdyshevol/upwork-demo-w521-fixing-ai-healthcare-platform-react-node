import { test, expect } from "@playwright/test";

// Seed a sentinel BYOK config so the AI feature is enabled with a deterministic
// mock language model (no real API key required — see lib/llm.ts mock branch).
const MOCK_BYOK = JSON.stringify({ provider: "mock", apiKey: "test", model: "mock" });

test.describe("AI triage intake", () => {
  test("AC1: submitting symptoms returns an AI urgency level and recommendation", async ({ page }) => {
    await page.addInitScript((v) => localStorage.setItem("byok", v), MOCK_BYOK);
    await page.goto("/");

    await page.getByTestId("symptoms-input").fill("Severe chest pain and shortness of breath");
    await page.getByTestId("submit-btn").click();

    await expect(page.getByTestId("urgency-level")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("urgency-level")).toContainText(/Low|Medium|High|Emergency/);
    await expect(page.getByTestId("category")).toBeVisible();
    await expect(page.getByTestId("recommendation")).not.toBeEmpty();
  });

  test("AC2: 'simulate API failure' shows a clean fallback, not a broken UI or console error", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (e) => pageErrors.push(e.message));

    await page.addInitScript((v) => localStorage.setItem("byok", v), MOCK_BYOK);
    await page.goto("/");

    await page.getByTestId("symptoms-input").fill("Mild headache since this morning");
    await page.getByTestId("simulate-failure-toggle").click();
    await page.getByTestId("submit-btn").click();

    await expect(page.getByTestId("fallback-message")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("fallback-message")).toContainText(/unavailable|try again|emergency/i);
    // No triage result should be rendered on a failed call.
    await expect(page.getByTestId("urgency-level")).toHaveCount(0);
    // Graceful degradation means no uncaught runtime error reached the page.
    expect(pageErrors).toEqual([]);
  });

  test("shows a loading state while the model responds", async ({ page }) => {
    await page.addInitScript((v) => localStorage.setItem("byok", v), MOCK_BYOK);
    await page.goto("/");

    await page.getByTestId("symptoms-input").fill("Cough and cold symptoms");
    await page.getByTestId("submit-btn").click();

    await expect(page.getByTestId("loading")).toBeVisible();
    await expect(page.getByTestId("urgency-level")).toBeVisible({ timeout: 15_000 });
  });

  test("displays a visible medical disclaimer (triage aid only, not diagnosis)", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("disclaimer")).toBeVisible();
    await expect(page.getByTestId("disclaimer")).toContainText(/demonstration|not a substitute|diagnosis/i);
  });
});
