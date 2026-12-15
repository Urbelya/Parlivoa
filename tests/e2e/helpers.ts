import { expect, type Page } from '@playwright/test';

/** Parcourt l'accueil sans compte jusqu'à l'écran « Ton parcours est prêt », interface en français. */
export async function onboard(page: Page, lang: 'Français' | 'नेपाली' | 'བོད་སྐད།' = 'Français') {
  await page.goto('/');
  await page.getByRole('button', { name: new RegExp(lang) }).first().click();
  if (lang !== 'Français') return;
  await page.getByRole('button', { name: 'Continuer' }).click(); // bienvenue
  await page.getByText('Pas du tout', { exact: true }).click(); // niveau
  await page.getByText('Un peu', { exact: true }).click(); // alphabet
  await page.getByText('Vivre en France', { exact: true }).click();
  await page.getByRole('button', { name: 'Continuer' }).click(); // objectifs
  await page.getByRole('button', { name: 'Continuer' }).click(); // temps
  await page.getByText('Magasins', { exact: true }).click();
  await page.getByRole('button', { name: 'Continuer' }).click(); // situations
  await page.getByRole('button', { name: 'Commencer la première leçon' }).click();
  await expect(page.getByText('Ton parcours est prêt')).toBeVisible();
}

export async function noHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
}
