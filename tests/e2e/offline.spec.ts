import { test, expect } from '@playwright/test';
import { preparePage } from './helpers';

test('service worker keeps unknown URLs as 404 and supports offline cold start', async ({
  page,
  context,
}) => {
  test.setTimeout(180_000);
  await preparePage(page);

  // Warm shell + Quran precache.
  await page.goto('/app', { waitUntil: 'load' });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), {
    timeout: 30_000,
    intervals: [500],
  }).toBe(true);

  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          let total = 0;
          for (const name of await caches.keys()) {
            const cache = await caches.open(name);
            const keys = await cache.keys();
            total += keys.filter((request) => request.url.includes('/quran/v1/surah/')).length;
          }
          return total;
        }),
      { timeout: 60_000, intervals: [1000] }
    )
    .toBeGreaterThanOrEqual(100);

  // Online: a real 404 must pass through instead of rendering the dashboard.
  const notFound = await page.goto('/halaman-tidak-ada-e2e', { waitUntil: 'domcontentloaded' });
  expect(notFound?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: /Halaman tidak ditemukan/i })).toBeVisible();

  // Offline cold start: cached HTML must hydrate from precached chunks.
  await context.setOffline(true);
  await page.goto('/app', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('h1')).toContainText(/Selamat|Assalamu/i);
  await expect
    .poll(
      () =>
        page.evaluate(
          () => [...document.querySelectorAll('astro-island')].filter((el) => el.hasAttribute('ssr')).length
        ),
      { timeout: 30_000, intervals: [500] }
    )
    .toBe(0);

  // Dynamic reader route synthesized offline from the cached shell + core Quran cache.
  await page.goto('/app/baca/36', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: /Yasin/i })).toBeVisible({ timeout: 30_000 });
  await expect
    .poll(() => page.locator('article[data-ayah-num]').count(), { timeout: 30_000 })
    .toBeGreaterThan(0);

  // Unknown offline URL must not silently show the dashboard.
  const offlineUnknown = await page
    .goto('/halaman-tidak-ada-offline-e2e', { waitUntil: 'domcontentloaded' })
    .catch(() => null);
  expect(offlineUnknown?.status()).toBe(503);
});
