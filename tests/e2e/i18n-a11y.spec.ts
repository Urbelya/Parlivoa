import { expect, test } from '@playwright/test';
import { noHorizontalOverflow, onboard } from './helpers';

for (const [label, lang, sample] of [
  ['नेपाली', 'ne', 'नमस्ते'],
  ['བོད་སྐད།', 'bo', 'བཀྲ་ཤིས'],
] as const) {
  test(`interface en ${lang} : texte rendu, attribut lang, pas de débordement @layout`, async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: new RegExp(label) }).first().click();
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.getByText(new RegExp(sample)).first()).toBeVisible();
    await noHorizontalOverflow(page);
    // La police dédiée est bien chargée pour l'écriture concernée.
    const family = lang === 'ne' ? 'Noto Sans Devanagari' : 'Noto Serif Tibetan';
    const loaded = await page.evaluate(async ([f, txt]) => {
      await document.fonts.load(`16px "${f}"`, txt);
      return document.fonts.check(`16px "${f}"`, txt);
    }, [family, sample] as const);
    expect(loaded).toBe(true);
  });
}

test('mouvement réduit : la préférence système coupe les animations', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto('/');
  await page.locator('[class*="anim-"]').first().waitFor();
  const ms = await page.evaluate(() => {
    const el = document.querySelector('[class*="anim-"]')!;
    return parseFloat(getComputedStyle(el).animationDuration) * 1000;
  });
  expect(ms).toBeLessThan(1);
  await ctx.close();
});

test('microphone refusé : message clair et auto-évaluation toujours possible', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => Promise.reject(new DOMException('denied', 'NotAllowedError')) }, configurable: true });
    // MediaRecorder présent : on teste bien le refus d'autorisation, pas l'absence d'API.
    if (!('MediaRecorder' in window)) Object.defineProperty(window, 'MediaRecorder', { value: function () {}, configurable: true });
  });
  await onboard(page);
  await page.getByRole('button', { name: 'C’est parti !' }).click();
  await page.goto('/#/practice/pronunciation');
  await page.getByRole('button', { name: 'M’enregistrer' }).click();
  await expect(page.getByText(/microphone est refusé/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Proche du modèle' })).toBeVisible();
  await expect(page.getByText(/ne note pas ta prononciation automatiquement/)).toBeVisible();
});
