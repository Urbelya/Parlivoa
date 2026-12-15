import { expect, test } from '@playwright/test';
import { onboard } from './helpers';

test('fonctionne hors connexion après la première visite (service worker)', async ({ page, context }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'C’est parti !' }).click();
  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    return reg.active?.state;
  });
  // Laisser le précache se terminer.
  await page.waitForFunction(async () => (await caches.keys()).some((k) => k.includes('precache')), null, { timeout: 30_000 });
  await page.waitForTimeout(1500);
  await context.setOffline(true);
  await page.goto('/#/scene/sc.bakery.1');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Entrer' })).toBeVisible({ timeout: 15_000 });
  await page.goto('/#/practice/dictionary');
  await expect(page.getByText(/entrées/)).toBeVisible();
  await context.setOffline(false);
});
