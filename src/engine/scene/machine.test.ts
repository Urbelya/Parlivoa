import { describe, expect, it } from 'vitest';
import { BAKERY_1, BAKERY_2 } from '../../content/scenes/bakery';
import { CAFE_1 } from '../../content/scenes/cafe';
import { STATION_1 } from '../../content/scenes/station';
import { initScene, interpolate, sceneReducer, summarize, type SceneEventIn, type SceneState } from './machine';

const run = (events: SceneEventIn[], def = BAKERY_1): SceneState => events.reduce((s, e) => sceneReducer(def, s, e), initScene(def));
const A: SceneEventIn = { type: 'ADVANCE' };

describe('moteur de scènes — boulangerie', () => {
  it('parcours idéal : commande, « c’est tout », paiement exact, au revoir', () => {
    const s = run([A, A, { type: 'CHOOSE', optionId: 'o1' }, A, { type: 'CHOOSE', optionId: 'm1' }, A, { type: 'PAY', cents: 120 }, A, { type: 'CHOOSE', optionId: 'b1' }, A]);
    expect(s.status).toBe('ended');
    const sum = summarize(s);
    expect(sum.errors).toHaveLength(0);
    expect(sum.unaided).toBe(true);
    expect(sum.expressions).toContain('v.ce-sera-tout');
  });

  it('erreur : la vendeuse reformule, on reste sur la question, une 2e tentative est possible', () => {
    let s = run([A, A, { type: 'CHOOSE', optionId: 'o2' }]);
    expect(s.nodeId).toBe('order');
    expect(s.reaction?.fr).toMatch(/boulangerie/);
    expect(s.triedWrong.order).toEqual(['o2']);
    s = sceneReducer(BAKERY_1, s, { type: 'CHOOSE', optionId: 'o3' });
    expect(s.hintVisible).toBe(true); // Momo aide après 2 essais
    s = sceneReducer(BAKERY_1, s, { type: 'CHOOSE', optionId: 'o1' });
    expect(s.nodeId).toBe('serve');
  });

  it('embranchement : ajouter un croissant change le prix à payer', () => {
    let s = run([A, A, { type: 'CHOOSE', optionId: 'o1' }, A, { type: 'CHOOSE', optionId: 'm2' }]);
    expect(s.nodeId).toBe('add-croissant');
    expect(s.vars.total).toBe(230);
    s = sceneReducer(BAKERY_1, sceneReducer(BAKERY_1, s, A), A);
    expect(s.nodeId).toBe('pay');
    s = sceneReducer(BAKERY_1, s, { type: 'PAY', cents: 120 });
    expect(s.nodeId).toBe('pay');
    expect(s.log.at(-1)).toMatchObject({ kind: 'pay', grade: 'wrong', expected: '230' });
    s = sceneReducer(BAKERY_1, s, { type: 'PAY', cents: 230 });
    expect(s.nodeId).toBe('thanks');
  });

  it('saisie libre : formulation alternative acceptée, réponse hors sujet refusée', () => {
    let s = run([A, A, { type: 'INPUT', text: 'une baguette s’il vous plait' }]);
    expect(s.nodeId).toBe('serve');
    expect(s.log.at(-1)?.grade).toBe('minor'); // accent oublié : accepté sans pénalité
    s = run([A, A, { type: 'INPUT', text: 'où est la gare' }]);
    expect(s.nodeId).toBe('order');
  });

  it('réponse « minor » : acceptée avec remarque culturelle', () => {
    const s = run([A, A, { type: 'CHOOSE', optionId: 'o4' }]);
    expect(s.nodeId).toBe('serve');
    expect(s.feedback?.grade).toBe('minor');
  });

  it('une scène terminée ignore les nouveaux évènements', () => {
    const s = run([A, A, { type: 'CHOOSE', optionId: 'o1' }, A, { type: 'CHOOSE', optionId: 'm1' }, A, { type: 'PAY', cents: 120 }, A, { type: 'CHOOSE', optionId: 'b1' }, A]);
    expect(sceneReducer(BAKERY_1, s, A)).toBe(s);
  });

  it('la variante se termine aussi, avec le pain au chocolat', () => {
    const s = run([A, { type: 'CHOOSE', optionId: 'o1' }, A, { type: 'CHOOSE', optionId: 'm2' }, A, { type: 'PAY', cents: 350 }, A, { type: 'CHOOSE', optionId: 'b1' }], BAKERY_2);
    expect(s.status).toBe('ended');
  });

  it('interpole les variables', () => {
    expect(interpolate('Ça fait {total}.', { total: 120 }, (_n, v) => `${Number(v) / 100} €`)).toBe('Ça fait 1.2 €.');
  });
});

describe('moteur de scènes — café et gare', () => {
  it('café : le prix dépend de la boisson, l’embranchement dépend de « sur place / à emporter »', () => {
    let s = run([A, A, { type: 'CHOOSE', optionId: 'o2' }, A, { type: 'CHOOSE', optionId: 's2' }, A, { type: 'CHOOSE', optionId: 'p2' }, A], CAFE_1);
    expect(s.nodeId).toBe('serve-takeaway');
    expect(s.vars.total).toBe(180);
    s = [A, A, { type: 'CHOOSE', optionId: 'a1' } as SceneEventIn, A, { type: 'PAY', cents: 220 } as SceneEventIn].reduce((x, e) => sceneReducer(CAFE_1, x, e), s);
    expect(s.nodeId).toBe('pay'); // 2,20 € refusé : un café coûte 1,80 €
    s = [{ type: 'PAY', cents: 180 } as SceneEventIn, A, { type: 'CHOOSE', optionId: 'b1' } as SceneEventIn, A].reduce((x, e) => sceneReducer(CAFE_1, x, e), s);
    expect(s.status).toBe('ended');
    expect(summarize(s).expressions).toContain('v.sur-place');
  });

  it('café : sur place par défaut, saisie libre du thé acceptée', () => {
    const s = run([A, A, { type: 'INPUT', text: 'Bonjour, un thé, s’il vous plaît' }, A, { type: 'CHOOSE', optionId: 's1' }, A, { type: 'CHOOSE', optionId: 'p1' }, A], CAFE_1);
    expect(s.nodeId).toBe('serve-table');
    expect(s.vars.total).toBe(220);
  });

  it('gare : aller-retour à 40 €, erreur de quai reformulée puis fin de scène', () => {
    let s = run([A, A, { type: 'CHOOSE', optionId: 'o1' }, A, { type: 'CHOOSE', optionId: 't2' }, A, { type: 'PAY', cents: 4000 }, A, { type: 'CHOOSE', optionId: 'q2' }], STATION_1);
    expect(s.nodeId).toBe('platform-check');
    s = [{ type: 'CHOOSE', optionId: 'q1' }, A, { type: 'CHOOSE', optionId: 'd1' }, A, { type: 'CHOOSE', optionId: 'b1' }, A].reduce((x, e) => sceneReducer(STATION_1, x, e as SceneEventIn), s);
    expect(s.status).toBe('ended');
    expect(summarize(s).errors).toHaveLength(1);
  });
});
