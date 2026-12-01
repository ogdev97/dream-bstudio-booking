import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";
import { bookableRange, slotStart } from "../src/lib/dates";

// Must match E2E_ADMIN_KEY in playwright.config.ts.
const ADMIN_KEY = "dbs_e2eLocalTestKeyNotForProduction00";
const sql = postgres(process.env.E2E_DATABASE_URL!, { max: 1, onnotice: () => {} });

// A day near the end of the booking window, reset before each test.
const day = bookableRange().last;
const [, m, d] = day.split("-").map(Number);

async function resetDay() {
  await sql`delete from bookings where starts_at >= ${slotStart(day, 0)} and starts_at < ${slotStart(day, 24)}`;
  await sql`delete from closures where date = ${day}`;
}

async function seedBookings(hours: number[]) {
  for (const h of hours) {
    await sql`insert into bookings (starts_at, name, phone, instagram) values (${slotStart(day, h)}, ${"Seed " + h}, '+60123456789', 'seed')`;
  }
}

async function signIn(page: Page) {
  await page.goto("/admin/login");
  await page.locator("#key").fill(ADMIN_KEY);
  await page.locator("main form button[type=submit]").click();
  await expect(page).toHaveURL(/\/admin$/);
}

test.beforeEach(resetDay);
test.afterAll(async () => {
  await resetDay();
  await sql.end();
});

test("a day closes itself to customers after 5 bookings, and reopens when one is cancelled", async ({ page }) => {
  await seedBookings([12, 13, 14, 15]);
  await page.goto(`/?date=${day}`);
  await expect(page.locator('a[href^="/book?"]')).toHaveCount(5);

  // The 5th booking goes through the public form.
  await page.locator(`a[href="/book?date=${day}&hour=16"]`).click();
  await page.getByLabel("Name", { exact: true }).fill("Fifth Customer");
  await page.getByLabel("Phone number").fill("0123456789");
  await page.getByLabel("Instagram username").fill("fifth");
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(page.getByRole("heading", { name: "You're booked!" })).toBeVisible();

  // Now the day is gone from the public calendar, and a stale link says so.
  await page.goto(`/?date=${day}`);
  await expect(page.locator(`a[href*="date=${day}"][aria-label]`)).toHaveCount(0);
  await page.goto(`/book?date=${day}&hour=17`);
  await expect(page.getByText("That time isn't available")).toBeVisible();

  // Admin sees it as full.
  await signIn(page);
  await page.goto(`/admin?date=${day}`);
  await expect(page.getByText("5 of 5 visits booked")).toBeVisible();
  await expect(page.getByText("Full: the day no longer takes bookings")).toBeVisible();

  // Cancelling one reopens the day.
  page.once("dialog", (dlg) => dlg.accept());
  await page.locator("ol li", { hasText: "Fifth Customer" }).getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByText("4 of 5 visits booked")).toBeVisible();
  await page.goto(`/?date=${day}`);
  await expect(page.locator('a[href^="/book?"]')).toHaveCount(5);
});

test("two customers racing for the 5th booking: only one gets it", async ({ browser }) => {
  await seedBookings([12, 13, 14, 15]);
  const pages = await Promise.all([1, 2].map(async () => (await browser.newContext()).newPage()));
  for (const [i, p] of pages.entries()) {
    await p.goto(`/book?date=${day}&hour=${16 + i}`);
    await p.getByLabel("Name", { exact: true }).fill(`Racer ${i}`);
    await p.getByLabel("Phone number").fill("0123456789");
    await p.getByLabel("Instagram username").fill(`racer${i}`);
  }
  await Promise.all(pages.map((p) => p.getByRole("button", { name: "Confirm booking" }).click()));
  const outcomes = await Promise.all(
    pages.map(async (p) => {
      await p.waitForFunction(() => location.pathname.startsWith("/booking/") || document.querySelector("form [role=alert]"));
      return p.url().includes("/booking/") ? "booked" : await p.locator("form [role=alert]").innerText();
    }),
  );
  expect(outcomes.filter((o) => o === "booked")).toHaveLength(1);
  expect(outcomes.find((o) => o !== "booked")).toContain("fully booked");
  const [{ n }] = await sql`select count(*)::int as n from bookings where status <> 'cancelled' and starts_at >= ${slotStart(day, 0)} and starts_at < ${slotStart(day, 24)}`;
  expect(n).toBe(5);
});

test("admin calendar: double-click opens the day view; closing a booked day asks first", async ({ page }) => {
  await seedBookings([14]);
  await signIn(page);
  await page.goto(`/admin/calendar?month=${day.slice(0, 7)}`);
  const cell = page.locator(`a[href="/admin/calendar?month=${day.slice(0, 7)}&date=${day}"]`);

  // Single click selects the day.
  await cell.click();
  await expect(page.getByRole("button", { name: "Close the whole day" })).toBeVisible();

  // Dismissing the confirm leaves the day open.
  page.once("dialog", (dlg) => {
    expect(dlg.message()).toContain("1 booking");
    dlg.dismiss();
  });
  await page.getByRole("button", { name: "Close the whole day" }).click();
  await expect(page.getByRole("button", { name: "Close the whole day" })).toBeVisible();
  expect((await sql`select 1 from closures where date = ${day}`).length).toBe(0);

  // Accepting closes it.
  page.once("dialog", (dlg) => dlg.accept());
  await page.getByRole("button", { name: "Close the whole day" }).click();
  await expect(page.getByRole("button", { name: "Reopen this day" })).toBeVisible();
  await page.getByRole("button", { name: "Reopen this day" }).click();
  await expect(page.getByRole("button", { name: "Close the whole day" })).toBeVisible();

  // Double-click goes to the day view for that date.
  await cell.dblclick();
  await expect(page).toHaveURL(new RegExp(`/admin\\?date=${day}$`));
  await expect(page.locator("ol li", { hasText: "Seed 14" })).toBeVisible();
});

test("Chinese version: customer pages and admin switch languages and remember the choice", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "切换到中文" }).click();
  await expect(page.getByRole("heading", { name: "选择日期和时间" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "到店参观" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /\d{4}年\d{1,2}月/ })).toBeVisible();

  // The choice sticks across pages: book a slot in Chinese.
  await page.goto(`/book?date=${day}&hour=18`);
  await expect(page.getByRole("heading", { name: "填写您的资料" })).toBeVisible();
  await expect(page.getByText(`${m}月${d}日`)).toBeVisible();
  await page.getByRole("button", { name: "确认预约" }).click();
  await expect(page.getByText("请输入您的姓名。")).toBeVisible();
  await page.getByLabel("姓名").fill("陈小明");
  await page.getByLabel("电话号码").fill("0123456789");
  await page.getByLabel("Instagram 用户名").fill("xiaoming");
  await page.getByRole("button", { name: "确认预约" }).click();
  await expect(page.getByRole("heading", { name: "预约成功！" })).toBeVisible();
  await expect(page.getByText("预约编号", { exact: true })).toBeVisible();

  // Admin in Chinese.
  await page.goto("/admin/login");
  await expect(page.getByText("使用用户密钥登录")).toBeVisible();
  await signIn(page);
  await expect(page.getByRole("link", { name: "每日视图" })).toBeVisible();
  await page.goto(`/admin?date=${day}`);
  await expect(page.getByText("已预约 1/5 位")).toBeVisible();
  await expect(page.locator("ol li", { hasText: "陈小明" }).getByText("已预约")).toBeVisible();

  // And back to English.
  await page.getByRole("button", { name: "Switch to English" }).click();
  await expect(page.getByText("1 of 5 visits booked")).toBeVisible();
});

test("admin calendar colours: green open, blue booked, dark gray closed or full", async ({ page }) => {
  const month = day.slice(0, 7);
  const prevDay = `${month}-${String(d - 1).padStart(2, "0")}`;
  await sql`delete from bookings where starts_at >= ${slotStart(prevDay, 0)} and starts_at < ${slotStart(prevDay, 24)}`;
  await sql`delete from closures where date = ${prevDay}`;
  await signIn(page);
  const cell = (date: string) => page.locator(`a[href="/admin/calendar?month=${month}&date=${date}"]`);

  await page.goto(`/admin/calendar?month=${month}`);
  await expect(cell(day)).toHaveClass(/bg-emerald-50/);

  await seedBookings([14]);
  await page.reload();
  await expect(cell(day)).toHaveClass(/bg-brand-100/);

  await sql`insert into closures (date, slot_hour) values (${prevDay}, null)`;
  await seedBookings([12, 13, 15, 16]);
  await page.reload();
  await expect(cell(prevDay)).toHaveClass(/bg-slate-600/);
  await expect(cell(day)).toHaveClass(/bg-slate-600/); // 5 bookings: full counts as closed
  await sql`delete from closures where date = ${prevDay}`;
});

test("day view: close a single hour, it disappears for customers, then reopen it", async ({ page }) => {
  await signIn(page);
  await page.goto(`/admin?date=${day}`);
  const firstRow = page.locator("ol > li").first();
  await expect(firstRow).toContainText("12:00");
  await expect(page.locator("ol > li")).toHaveCount(9);

  await firstRow.getByRole("button", { name: "Close hour" }).click();
  await expect(firstRow.getByRole("button", { name: "Reopen" })).toBeVisible();
  await expect(firstRow).toContainText("Closed");

  await page.goto(`/?date=${day}`);
  await expect(page.locator(`a[href="/book?date=${day}&hour=12"]`)).toHaveCount(0);
  await expect(page.locator(`a[href="/book?date=${day}&hour=13"]`)).toHaveCount(1);

  await page.goto(`/admin?date=${day}`);
  await page.locator("ol > li").first().getByRole("button", { name: "Reopen" }).click();
  await expect(page.locator("ol > li").first().getByRole("button", { name: "Close hour" })).toBeVisible();
  await page.goto(`/?date=${day}`);
  await expect(page.locator(`a[href="/book?date=${day}&hour=12"]`)).toHaveCount(1);
});
