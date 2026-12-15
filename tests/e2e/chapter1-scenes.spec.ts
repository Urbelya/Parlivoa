import { expect, test, type Page } from '@playwright/test';
import { noHorizontalOverflow, onboard } from './helpers';

/** Captures facultatives pour la vérification visuelle : SHOTS=/chemin npx playwright test chapter1 */
async function shot(page: Page, name: string) {
  const dir = process.env.SHOTS;
  if (dir) await page.screenshot({ path: `${dir}/${test.info().project.name}-${name}.png` });
}

test('scène du café : commande, sur place, addition, paiement exact @layout', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'C’est parti !' }).click();
  await page.goto('/#/scene/sc.cafe.1');
  await page.getByRole('button', { name: 'Entrer' }).click();
  await page.getByRole('button', { name: 'Continuer' }).click(); // narration
  await shot(page, 'cafe-greet');
  await page.getByRole('button', { name: 'Continuer' }).click(); // « Vous désirez ? »
  await page.getByRole('button', { name: /Je m’appelle un thé/ }).click();
  await expect(page.getByText(/monsieur ou madame Thé/)).toBeVisible();
  await page.getByRole('button', { name: /Je prends un thé/ }).click();
  await page.getByRole('button', { name: 'Continuer' }).click(); // « Avec du sucre ? »
  await page.getByRole('button', { name: /sans sucre, merci/ }).click();
  await page.getByRole('button', { name: 'Continuer' }).click(); // « Sur place ou à emporter ? »
  await page.getByRole('button', { name: /^Sur place/ }).click();
  await page.getByRole('button', { name: 'Continuer' }).click(); // « Voilà ! »
  await shot(page, 'cafe-table');
  await page.getByRole('button', { name: 'Continuer' }).click(); // tasse sur la table
  await page.getByRole('button', { name: 'Continuer' }).click(); // fini
  await page.getByRole('button', { name: /L’addition, s’il vous plaît/ }).click();
  await page.getByRole('button', { name: 'Continuer' }).click(); // prix
  await shot(page, 'cafe-pay');
  await noHorizontalOverflow(page);
  await page.getByRole('button', { name: '2 €', exact: true }).click();
  await page.getByRole('button', { name: '20 c', exact: true }).click();
  await page.getByRole('button', { name: 'Donner' }).click();
  await page.getByRole('button', { name: 'Continuer' }).click(); // remerciements
  await page.getByRole('button', { name: /Merci, au revoir ! Bonne journée/ }).click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await expect(page.getByText('Scène réussie !')).toBeVisible();
  await expect(page.getByText('Je m’appelle un thé.')).toBeVisible();
});

test('scène de la gare : billet, paiement en billets de banque, quai et direction @layout', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'C’est parti !' }).click();
  await page.goto('/#/scene/sc.station.1');
  await page.getByRole('button', { name: 'Entrer' }).click();
  await page.getByRole('button', { name: 'Continuer' }).click(); // narration
  await page.getByRole('button', { name: 'Continuer' }).click(); // « Je peux vous aider ? »
  await page.getByRole('button', { name: /un billet pour Lyon/ }).click();
  await page.getByRole('button', { name: 'Continuer' }).click(); // aller simple ou aller-retour
  await page.getByRole('button', { name: /Un aller-retour/ }).click();
  await page.getByRole('button', { name: 'Continuer' }).click(); // prix
  await shot(page, 'station-pay');
  await noHorizontalOverflow(page);
  await page.getByRole('button', { name: '20 €', exact: true }).click();
  await page.getByRole('button', { name: '20 €', exact: true }).click();
  await page.getByRole('button', { name: 'Donner' }).click();
  await page.getByRole('button', { name: 'Continuer' }).click(); // heure et quai
  await page.getByRole('button', { name: /Quai numéro dix/ }).click();
  await expect(page.getByText(/dix, c’est l’heure/)).toBeVisible();
  await page.getByRole('button', { name: /Quai numéro sept/ }).click();
  await shot(page, 'station-point');
  await page.getByRole('button', { name: 'Continuer' }).click(); // à gauche
  await page.getByRole('button', { name: /^À gauche, après le café/ }).click();
  await page.getByRole('button', { name: 'Continuer' }).click(); // bon voyage
  await page.getByRole('button', { name: /Merci beaucoup, au revoir/ }).click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await expect(page.getByText('Scène réussie !')).toBeVisible();
});

test('leçons 4 et 5 : introduction et premier exercice accessibles', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'C’est parti !' }).click();
  for (const [id, title] of [['l.c1.04', 'Au café : commander une boisson'], ['l.c1.05', 'À la gare : billet et quai']] as const) {
    await page.goto(`/#/lesson/${id}`);
    await expect(page.getByText(title).first()).toBeVisible();
    await page.getByRole('button', { name: /Commencer|Continuer/ }).first().click();
    for (let i = 0; i < 30; i++) {
      if (await page.getByRole('button', { name: 'Vérifier' }).isVisible().catch(() => false)) break;
      await page.getByRole('button', { name: /^(Suivant|Continuer|S’entraîner)$/ }).last().click();
    }
    await shot(page, `${id}-ex1`);
    await page.getByRole('radio').first().click();
    await page.getByRole('button', { name: 'Vérifier' }).click();
    await expect(page.getByText(/Bravo|Très bien|Parfait|Exactement|Pas tout à fait|Presque/).first()).toBeVisible();
  }
});
