import { expect, test, type Locator, type Page } from "@playwright/test";

const metrics = {
  sales: [
    {
      timestamp: new Date().toISOString(),
      revenue: 9_600,
      transactions: 52,
      unitsSold: 64,
    },
  ],
  inventory: [{ category: "Produce", quantity: 425 }],
  lastUpdated: new Date().toISOString(),
};

async function mockMetrics(page: Page, status: number, body: unknown) {
  await page.route("**/api/dashboard/metrics", (route) =>
    route.fulfill({
      status,
      contentType: "application/json",
      body: JSON.stringify(body),
    }),
  );
}

async function reachByTab(page: Page, target: Locator) {
  for (let step = 0; step < 30; step += 1) {
    if (await target.evaluate((element) => element === document.activeElement)) return;
    await page.keyboard.press("Tab");
  }
  throw new Error("The control was not reached by tabbing.");
}

test("dashboard shows mocked retail metrics", async ({ page }) => {
  await mockMetrics(page, 200, metrics);
  await page.goto("/dashboard");

  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
  await expect(page.getByText("Produce: 425")).toBeVisible();
  await expect(page.getByText(/52 transactions/)).toBeVisible();
  await expect(page.getByText("Sales data table", { exact: true })).toBeVisible();

  const interval = page.getByLabel("Polling interval");
  await reachByTab(page, interval);
  const outlineWidth = await interval.evaluate((element) => getComputedStyle(element).outlineWidth);
  expect(outlineWidth).toBe("3px");

  await interval.selectOption("10000");
  await expect(page.getByText("Polling every 10 seconds")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Pause" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Resume" })).toBeVisible();
});

test("dashboard shows an error when metrics are unavailable", async ({ page }) => {
  await mockMetrics(page, 502, { error: "Metrics are unavailable." });
  await page.goto("/dashboard");

  await expect(page.getByText("Sales are unavailable.")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("Inventory is unavailable.")).toBeVisible();
});

test("dashboard reflows without a horizontal scrollbar", async ({ page }) => {
  await mockMetrics(page, 200, metrics);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/dashboard");
  await expect(page.getByText("Produce: 425")).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});
