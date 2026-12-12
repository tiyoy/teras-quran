import { test, expect } from '@playwright/test';
import { preparePage } from './helpers';

test.use({ serviceWorkers: 'block' });

test.beforeEach(async ({ page }) => {
  await preparePage(page);
  await page.addInitScript(() => {
    try {
      localStorage.setItem('tq:locale', JSON.stringify('en'));
    } catch {
      // ignore
    }
  });
});

test('surah list uses English meanings and verse counts', async ({ page }) => {
  await page.goto('/app/surah', { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('The Opening').first()).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('7 verses').first()).toBeVisible();
  await expect(page.getByText('Pembukaan')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText('ayat');
});

test('reader uses English metadata and controls', async ({ page }) => {
  await page.goto('/app/baca/1', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('button', { name: 'Display' })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('7 verses').first()).toBeVisible();
  await expect(page.locator('main')).not.toContainText('Makkiyah');
  await expect(page.locator('main')).not.toContainText('Tampilan');
});

test('tasbih hint is translated', async ({ page }) => {
  await page.goto('/app/tasbih', { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Tap / Space')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('main')).not.toContainText('Ketuk / Spasi');
});

test('tafsir mode tabs are translated', async ({ page }) => {
  await page.goto('/app/tafsir?surah=1&ayat=1', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('tab', { name: 'Concise (Wajiz)' })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('tab', { name: 'Detailed (Tahlili)' })).toBeVisible();
});
