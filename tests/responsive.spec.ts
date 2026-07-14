import { test, expect } from "@playwright/test";

test("AC4: site loads and is fully responsive on a mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");

  await expect(page.getByTestId("symptoms-input")).toBeVisible();
  await expect(page.getByTestId("submit-btn")).toBeVisible();

  // No horizontal overflow on mobile.
  const overflows = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(overflows).toBe(false);

  // Navigation works on mobile.
  await page.getByTestId("nav-history").click();
  await expect(page).toHaveURL(/\/history/);
  await expect(page.getByTestId("history-item").first()).toBeVisible();
});
