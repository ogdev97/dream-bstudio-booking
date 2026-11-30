import { expect, test, type Page } from "@playwright/test";

// Must match E2E_ADMIN_KEY in playwright.config.ts.
const ADMIN_KEY = "dbs_e2eLocalTestKeyNotForProduction00";

async function signIn(page: Page) {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.getByLabel("User key").fill(ADMIN_KEY);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page.getByRole("link", { name: "Day view" })).toBeVisible();
}

test("a customer books a visit and the studio manages it in admin", async ({ page }, testInfo) => {
  const name = `E2E ${testInfo.project.name} ${Date.now()}`;
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  // 1. Customer picks the last open day this month view shows, and its first free hour.
  await page.goto("/");
  const days = page.locator('a[aria-label$="has open times"]');
  await expect(days.first()).toBeVisible();
  await days.last().click();
  await expect(page).toHaveURL(/date=\d{4}-\d{2}-\d{2}/);
  const date = new URL(page.url()).searchParams.get("date")!;
  const firstHour = page.locator('a[href^="/book?"]').first();
  const time = (await firstHour.innerText()).trim();
  await firstHour.click();

  // 2. Details form: validation, then a real booking.
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(page.getByText("Please enter your name.")).toBeVisible();
  await page.getByLabel("Name", { exact: true }).fill(name);
  await page.getByLabel("Phone number").fill("012-345 6789");
  await page.getByLabel("Instagram username").fill("@e2e.tester");
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(page.getByRole("heading", { name: "You're booked!" })).toBeVisible();
  await expect(page.getByText("+60123456789")).toBeVisible();

  // 3. The studio sees it in the day view.
  await signIn(page);
  await page.goto(`/admin?date=${date}`);
  const row = page.locator("li", { hasText: name });
  await expect(row).toBeVisible();
  await expect(row).toContainText(time);
  await expect(row).toContainText("@e2e.tester");

  await row.getByRole("button", { name: "Arrived" }).click();
  await expect(row.getByText("Arrived", { exact: true })).toBeVisible();
  await row.getByRole("button", { name: "Undo" }).click();
  await expect(row.getByText("Booked", { exact: true })).toBeVisible();

  // Cancel asks first: dismissing keeps the booking.
  page.once("dialog", (d) => d.dismiss());
  await row.getByRole("button", { name: "Cancel" }).click();
  await expect(row.getByText("Booked", { exact: true })).toBeVisible();

  // Accepting moves it to the Cancelled list and frees the hour publicly.
  page.once("dialog", (d) => d.accept());
  await row.getByRole("button", { name: "Cancel" }).click();
  const cancelled = page.locator("section", { hasText: "Cancelled" }).locator("li", { hasText: name });
  await expect(cancelled).toBeVisible();

  // Restore brings it back.
  await cancelled.getByRole("button", { name: "Restore" }).click();
  await expect(page.locator("ol li", { hasText: name })).toBeVisible();

  // Clean up: cancel it again so the hour stays free.
  page.once("dialog", (d) => d.accept());
  await page.locator("ol li", { hasText: name }).getByRole("button", { name: "Cancel" }).click();
  await expect(page.locator("section", { hasText: "Cancelled" }).locator("li", { hasText: name })).toBeVisible();

  await page.goto(`/?date=${date}`);
  await expect(page.getByRole("link", { name: time, exact: true })).toBeVisible();

  expect(errors).toEqual([]);
});

test("signed-out visitors can't reach admin, and unknown pages show a friendly 404", async ({ page }) => {
  await page.goto("/admin/calendar");
  await expect(page).toHaveURL(/\/admin\/login/);

  // The page streams, so the HTTP status is already 200 when notFound() runs; Next adds a noindex tag instead.
  await page.goto("/booking/not-a-real-booking");
  await expect(page.getByText("We couldn't find that page")).toBeVisible();
  await page.getByRole("link", { name: "Book a visit" }).click();
  await expect(page.getByText("Select a date & time")).toBeVisible();
});
