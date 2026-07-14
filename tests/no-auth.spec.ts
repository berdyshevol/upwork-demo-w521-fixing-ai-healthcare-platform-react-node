import { test, expect } from "@playwright/test";

test("AC5: demo is fully usable with no auth, no login, and no database", async ({ page }) => {
  // Fresh context — no cookies, no stored session, no key.
  await page.goto("/");

  // Not redirected to any login/auth page.
  await expect(page).toHaveURL(/\/$/);

  // The core intake form is present and reachable without signing in.
  await expect(page.getByTestId("symptoms-input")).toBeVisible();

  // No auth controls anywhere on the page.
  await expect(page.getByRole("button", { name: /sign in|log in|login|sign up/i })).toHaveCount(0);

  // History (seeded data, no DB) is reachable without auth.
  await page.goto("/history");
  await expect(page.getByTestId("history-item").first()).toBeVisible();
});
