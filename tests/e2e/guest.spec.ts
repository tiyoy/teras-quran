import { test, expect } from '@playwright/test';
import { preparePage } from './helpers';

test.use({ serviceWorkers: 'block' });

test.beforeEach(async ({ page }) => {
  await preparePage(page);
});

test('guest favorites are saved locally and visible without login', async ({ page }) => {
  await page.goto('/app/baca/1', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);

  const favorite = page.getByRole('button', { name: 'Tambah ke favorit' }).first();
  await expect(favorite).toBeVisible({ timeout: 15_000 });
  await favorite.click();

  await page.goto('/app/favorit', { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Favorit (1)')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(/tersimpan di perangkat ini/i)).toBeVisible();
  await expect(page.getByText('Masuk untuk melanjutkan')).toHaveCount(0);
});

test('guest last read is saved locally and visible without login', async ({ page }) => {
  await page.goto('/app/baca/2', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);

  await page.getByRole('button', { name: 'Aksi lainnya' }).first().click();
  await page.getByRole('button', { name: /Tandai bacaan terakhir/i }).first().click();

  await page.goto('/app/bacaanku', { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Bacaan terakhir')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('Lanjutkan dari sini')).toBeVisible();
  await expect(page.getByText(/tersimpan di perangkat ini/i)).toBeVisible();
  await expect(page.getByText('Masuk untuk melanjutkan')).toHaveCount(0);
});

for (const route of ['/app/favorit', '/app/bacaanku', '/app/catatan', '/app/surah-pilihan', '/app/hafalan', '/app/khataman']) {
  test(`guest can open ${route} without a login wall`, async ({ page }) => {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('main')).toBeVisible();
    await expect(page.getByText(/tersimpan di perangkat ini/i)).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText('Masuk untuk melanjutkan')).toHaveCount(0);
  });
}

test('guest can rename and delete a local khataman group', async ({ page }) => {
  await page.goto('/app/khataman', { waitUntil: 'domcontentloaded' });
  await page.locator('#khataman-name').fill('Grup Uji');
  await page.getByRole('button', { name: /buat|create/i }).click();
  await expect(page).toHaveURL(/\/app\/khataman\/grup/);

  await page.goto('/app/khataman', { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Grup Uji')).toBeVisible();

  await page.getByRole('button', { name: 'Ubah nama' }).click();
  await page.locator('#khataman-rename').fill('Grup Baru');
  await page.getByRole('dialog').getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByText('Grup Baru')).toBeVisible();
  await expect(page.getByText('Grup Uji')).toHaveCount(0);

  await page.getByRole('button', { name: 'Hapus' }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Hapus' }).click();
  await expect(page.getByText('Grup Baru')).toHaveCount(0);
});
