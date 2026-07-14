import { test, expect } from "@playwright/test";

const MOCK_BYOK = JSON.stringify({ provider: "mock", apiKey: "test", model: "mock" });

test.describe("Session history", () => {
  test("AC3: /history shows seeded entries plus new session submissions", async ({ page }) => {
    await page.addInitScript((v) => localStorage.setItem("byok", v), MOCK_BYOK);

    // Seeded entries render on first load.
    await page.goto("/history");
    const rows = page.getByTestId("history-item");
    await expect(rows.first()).toBeVisible();
    const seededCount = await rows.count();
    expect(seededCount).toBeGreaterThanOrEqual(3);

    // Add a new submission from the intake form.
    await page.goto("/");
    await page.getByTestId("symptoms-input").fill("Persistent dizziness when standing up");
    await page.getByTestId("submit-btn").click();
    await expect(page.getByTestId("urgency-level")).toBeVisible({ timeout: 15_000 });

    // History now includes the seeded entries plus the new one.
    await page.goto("/history");
    await expect(page.getByText("Persistent dizziness when standing up")).toBeVisible();
    const newCount = await page.getByTestId("history-item").count();
    expect(newCount).toBe(seededCount + 1);
  });
});
