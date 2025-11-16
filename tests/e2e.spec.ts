import { test, expect } from "@playwright/test";

const BASE_URL = "https://avito-tech-internship-psi.vercel.app/issues";

test.describe("E2E: Task Tracker", () => {

  test("Создание задачи", async ({ page }) => {
    await page.goto(BASE_URL);

    await page.getByRole("button", { name: /create/i }).click();

    const title = 'Test issue ' + Date.now();
    const description = 'Description text';

    await page.getByPlaceholder(/title/i).fill(title);
    await page.getByPlaceholder(/description/i).fill(description);
    await page.getByRole("button", { name: /create|submit/i }).click();

    await expect(page.getByText(title)).toBeVisible();
  });

  test("Открытие карточки задачи", async ({ page }) => {
    await page.goto(BASE_URL);
    const first = page.locator('.issue-item, .issue-card, .IssueCard').first();
    const title = (await first.textContent())?.trim() || '';
    await first.click();
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
  });

  test("Поиск задачи", async ({ page }) => {
    await page.goto(BASE_URL);

    // take first issue title for search
    const first = page.locator('.issue-item, .issue-card, .IssueCard').first();
    const title = (await first.textContent())?.trim() || 'Test';
    await page.getByPlaceholder(/search/i).fill(title);
    await page.keyboard.press('Enter');

    await expect(page.getByText(title)).toBeVisible();
  });

  test("Переход на доску проекта", async ({ page }) => {
    await page.goto(BASE_URL);
    await page.getByRole("link", { name: /board/i }).click();
    await expect(page).toHaveURL(/board/);
    await expect(page.getByText(/to do/i)).toBeVisible();
    await expect(page.getByText(/in progress/i)).toBeVisible();
    await expect(page.getByText(/done/i)).toBeVisible();
  });

  test("Фильтрация по статусу", async ({ page }) => {
    await page.goto(BASE_URL);

    const statuses = ["To Do", "In Progress", "Done", "Backlog", "In progress", "In progress"];

    for (const status of statuses) {
      // try a few locator variants for the filter control
      const filterButton = page.getByRole("button", { name: /filter|status/i }).first();
      await filterButton.click();
      // try option by exact text or role option
      const option = page.getByRole("option", { name: new RegExp(`^${status}$`, 'i') }).first();
      await option.click();

      const items = page.locator('.issue-item, .issue-card, .IssueCard');
      const count = await items.count();
      for (let i = 0; i < count; i++) {
        const item = items.nth(i);
        // try to locate status badge in different possible selectors
        const statusBadge = item.locator('.status-badge, .issue-status, .badge').first();
        await expect(statusBadge).toHaveText(new RegExp(status, 'i'));
      }
    }
  });

});
