import { test, expect } from '@playwright/test';
import { preparePage } from './helpers';

test.use({ serviceWorkers: 'block' });

test('direct verse search shows a jump card without a contradictory empty state', async ({ page }) => {
  await preparePage(page);
  await page.goto('/app/cari', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3500);

  const input = page.locator('#quran-search-input');
  await input.click();
  await input.fill('2:255');
  await page.waitForTimeout(500);

  await expect(page.getByRole('link', { name: /Buka QS\. Al-Baqarah 2:255/i })).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.locator('main')).not.toContainText('0 ayat ditemukan');
  await expect(page.locator('main')).not.toContainText('Tidak ada ayat yang cocok');

  await page.getByRole('link', { name: /Buka QS\. Al-Baqarah 2:255/i }).click();
  await expect(page).toHaveURL(/\/app\/baca\/2/);
  await expect(page.getByRole('heading', { name: /Al-Baqarah/i })).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('article[data-ayah-num="255"]')).toBeAttached({ timeout: 15_000 });
});
