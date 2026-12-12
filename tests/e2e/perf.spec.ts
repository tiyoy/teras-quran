import { test, expect } from '@playwright/test';
import { preparePage } from './helpers';

test.use({ serviceWorkers: 'block' });

test('guest /app stays under the Firebase-free JS budget', async ({ page }) => {
  await preparePage(page);
  await page.goto('/app', { waitUntil: 'load' });
  await page.waitForTimeout(4000);

  const totalJsKb = await page.evaluate(() => {
    const entries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    return Math.round(
      entries
        .filter((entry) => entry.name.endsWith('.js') || entry.name.includes('.js?'))
        .reduce((sum, entry) => sum + (entry.transferSize || 0), 0) / 1024
    );
  });

  // Guests must not download the ~200 KB Firebase SDK chunk on first /app load.
  expect(totalJsKb).toBeLessThan(250);
});
