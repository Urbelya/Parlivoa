import { describe, expect, it } from 'vitest';
import { BAKERY_1, BAKERY_2 } from '../../content/scenes/bakery';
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
