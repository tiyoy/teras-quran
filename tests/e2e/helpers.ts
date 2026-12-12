import { expect, type Page } from '@playwright/test';

export function watchConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 400));
  });
  page.on('pageerror', (err) => errors.push('PAGEERROR: ' + String(err).slice(0, 400)));
  return errors;
}

export async function preparePage(page: Page): Promise<void> {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem('tq:splash-seen', '1');
    } catch {
      // ignore
    }
  });
}

export async function gotoApp(page: Page, route: string): Promise<void> {
  await page.goto(route, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('main')).toBeVisible();
}

export async function waitForMainText(page: Page, minLength = 100): Promise<void> {
  await expect
    .poll(async () => (await page.locator('main').innerText()).length, { timeout: 15_000 })
    .toBeGreaterThanOrEqual(minLength);
}
