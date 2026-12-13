import { test, expect } from '@playwright/test';
import { preparePage } from './helpers';

test.use({ serviceWorkers: 'block' });

test.beforeEach(async ({ page }) => {
  await preparePage(page);
});

const lockedRoutes = [
  '/app/bacaanku',
  '/app/favorit',
  '/app/catatan',
  '/app/surah-pilihan',
  '/app/progres',
  '/app/hafalan',
  '/app/khataman',
  '/app/khataman/grup?id=locked',
];

for (const route of lockedRoutes) {
  test(`locks ${route} behind sign-in for guests`, async ({ page }) => {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('Masuk untuk melanjutkan')).toBeVisible({ timeout: 15_000 });
    const main = page.getByRole('main');
    await expect(main.getByRole('link', { name: 'Masuk', exact: true })).toBeVisible();
    await expect(main.getByRole('link', { name: 'Buat akun', exact: true })).toBeVisible();
    await expect(page.getByText(/tersimpan di perangkat ini/i)).toHaveCount(0);
    await expect(page.locator('#khataman-name')).toHaveCount(0);
  });
}

test('hafalan gate keeps practice and mark controls visible', async ({ page }) => {
  await page.goto('/app/hafalan', { waitUntil: 'domcontentloaded' });
  const main = page.getByRole('main');
  await expect(main.getByText('Masuk untuk melanjutkan')).toBeVisible({ timeout: 15_000 });
  await expect(main.getByRole('link', { name: 'Latihan sambung ayat' })).toBeVisible();
  await expect(main.getByRole('button', { name: 'Tandai surah/juz' })).toBeVisible();
});

test('progress gate keeps the overview layout and shows both auth actions', async ({ page }) => {
  await page.goto('/app/progres', { waitUntil: 'domcontentloaded' });
  const main = page.getByRole('main');
  await expect(main.getByText('Masuk untuk melanjutkan')).toBeVisible({ timeout: 15_000 });
  await expect(main.getByRole('heading', { name: 'Hari ini', exact: true })).toBeVisible();
  await expect(main.getByRole('heading', { name: '7 hari terakhir', exact: true })).toBeVisible();
  await expect(main.getByRole('heading', { name: 'Khatam', exact: true })).toBeVisible();
  await expect(main.getByRole('heading', { name: 'Riwayat 30 hari', exact: true })).toBeVisible();
  await expect(main.getByRole('link', { name: 'Masuk', exact: true })).toBeVisible();
  await expect(main.getByRole('link', { name: 'Buat akun', exact: true })).toBeVisible();
});

test('last-read marker is icon-only and keeps the card header height', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/app/baca/1', { waitUntil: 'domcontentloaded' });
  const card = page.locator('article[data-ayah-num="2"]');
  await expect(card).toBeVisible({ timeout: 15_000 });

  const header = card.locator(':scope > div').first();
  const before = await header.boundingBox();

  await card.getByRole('button', { name: 'Aksi lainnya' }).click();
  await page.getByRole('button', { name: /Tandai bacaan terakhir/i }).first().click();

  const marker = card.locator('[title="Bacaan terakhir"]');
  await expect(marker).toBeVisible();
  await expect(marker).toHaveText('');
  const markerBox = await marker.boundingBox();
  expect(markerBox?.width).toBeLessThanOrEqual(24);
  expect(markerBox?.height).toBeLessThanOrEqual(24);
  await expect(card.getByText('Bacaan terakhir', { exact: true })).toHaveCount(0);

  const after = await header.boundingBox();
  expect(Math.round(after?.height ?? 0)).toBe(Math.round(before?.height ?? 0));
});

test('reading remains available without an account', async ({ page }) => {
  await page.goto('/app/baca/1', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: /Al-Fatihah/i })).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByText('Masuk untuk melanjutkan')).toHaveCount(0);
});
