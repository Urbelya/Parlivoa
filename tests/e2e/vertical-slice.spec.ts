import { expect, test } from '@playwright/test';
import { noHorizontalOverflow, onboard } from './helpers';

test('parcours vertical : accueil → leçon → scène de la boulangerie → progression sauvegardée @layout', async ({ page }) => {
  await onboard(page);
  await noHorizontalOverflow(page);
  await page.getByRole('button', { name: 'C’est parti !' }).click();

  // Leçon 1 : introduction, découverte, explication, premier exercice corrigé.
  await expect(page).toHaveURL(/#\/lesson\/l\.c1\.01/);
  await page.getByRole('button', { name: /Commencer|Continuer/ }).first().click();
  for (let i = 0; i < 30; i++) {
    if (await page.getByRole('button', { name: 'Vérifier' }).isVisible().catch(() => false)) break;
    const next = page.getByRole('button', { name: /^(Suivant|Continuer|S’entraîner)$/ }).last();
    await next.click();
  }
  await page.getByRole('radio').first().click();
  await page.getByRole('button', { name: 'Vérifier' }).click();
  await expect(page.getByText(/Bravo|Très bien|Parfait|Exactement|Pas tout à fait|Presque/).first()).toBeVisible();
  await noHorizontalOverflow(page);

  // La scène est jouable à tout moment (aucun blocage).
  await page.goto('/#/scene/sc.bakery.1');
  await page.getByRole('button', { name: 'Entrer' }).click();
  await page.getByRole('button', { name: 'Continuer' }).click(); // narration
  await page.getByRole('button', { name: 'Continuer' }).click(); // « Bonjour ! Qu’est-ce que je vous sers ? »
  await expect(page.getByText('À toi de répondre !')).toBeVisible();

  // Réponse hors sujet : la boulangère réagit et la conversation continue.
  await page.getByRole('button', { name: /Je vais au travail/ }).click();
  await expect(page.getByText(/c’est une boulangerie/)).toBeVisible();
  await page.getByRole('button', { name: /je voudrais une baguette/ }).click();
  await page.getByRole('button', { name: 'Continuer' }).click(); // « Ce sera tout ? »
  await page.getByRole('button', { name: /Oui, c’est tout, merci/ }).click();
  await page.getByRole('button', { name: 'Continuer' }).click(); // prix

  // Paiement : 1,20 € avec des pièces.
  await page.getByRole('button', { name: '1 €', exact: true }).click();
  await page.getByRole('button', { name: '20 c', exact: true }).click();
  await page.getByRole('button', { name: 'Donner' }).click();
  await page.getByRole('button', { name: 'Continuer' }).click(); // remerciements
  await page.getByRole('button', { name: /Merci, au revoir ! Bonne journée/ }).click();
  await page.getByRole('button', { name: 'Continuer' }).click(); // « Au revoir, à demain ! »

  await expect(page.getByText('Scène réussie !')).toBeVisible();
  await expect(page.getByText('Erreurs et explications')).toBeVisible();
  await expect(page.getByText('Je vais au travail.')).toBeVisible();
  await expect(page.getByText(/Gagné : \d+ XP/)).toBeVisible();
  await noHorizontalOverflow(page);

  // Sauvegarde : après rechargement, la progression est toujours là.
  await page.waitForTimeout(600);
  await page.goto('/#/practice/conversations');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Conversations' })).toBeVisible();
  await page.goto('/#/profile/rewards');
  const trophy = page.locator('li', { hasText: 'Tu as joué ta première scène.' });
  await expect(trophy).toBeVisible();
  await expect(trophy).not.toContainText('Pas encore obtenu');
  const stored = await page.evaluate(
    () =>
      new Promise<boolean>((res) => {
        const r = indexedDB.open('parlivoa');
        r.onsuccess = () => {
          const g = r.result.transaction('kv').objectStore('kv').get('appdata');
          g.onsuccess = () => res(Boolean(g.result?.scenes?.['sc.bakery.1']?.completedAt));
        };
      }),
  );
  expect(stored).toBe(true);
});

test('le chapitre 2 n’est jamais présenté comme disponible', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'C’est parti !' }).click();
  await page.goto('/#/adventure');
  await page.getByTestId('district-d.market').click();
  await expect(page.getByTestId('district-panel').getByText(/En préparation/)).toBeVisible();
  await expect(page.getByTestId('district-panel').getByRole('button')).toHaveCount(0);
});
