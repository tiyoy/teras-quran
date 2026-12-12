import { test, expect } from '@playwright/test';
import { preparePage, waitForMainText, watchConsoleErrors } from './helpers';

test.use({ serviceWorkers: 'block' });

test.beforeEach(async ({ page }) => {
  await preparePage(page);
});

const routes = [
  '/app',
  '/app/surah',
  '/app/baca/1',
  '/app/cari',
  '/app/tasbih',
  '/app/sholat',
  '/app/pengaturan',
  '/app/favorit',
  '/app/bacaanku',
  '/app/catatan',
  '/app/surah-pilihan',
  '/app/hafalan',
  '/app/khataman',
  '/app/tafsir?surah=1&ayat=1',
  '/auth/login',
];

for (const route of routes) {
  test(`renders ${route} without runtime errors`, async ({ page }) => {
    const errors = watchConsoleErrors(page);
    const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBeLessThan(400);
    await expect(page.locator('main')).toBeVisible();
    await waitForMainText(page, route === '/auth/login' ? 80 : 120);
    expect(errors, errors.join('\n')).toEqual([]);
  });
}
