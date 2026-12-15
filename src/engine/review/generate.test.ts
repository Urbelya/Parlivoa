import { describe, expect, it } from 'vitest';
import { buildReviewSession, vocabExercise } from './generate';
import { newSrsState } from '../srs/fsrs';
import { hasIllustration } from '../../art/props/Illustration';
import { VOCAB_BY_ID } from '../../content';

const rec = (id: string, dims: Record<string, { ok: number; ko: number }>) => ({ id, srs: newSrsState(0), attempts: 1, correct: 1, errors: 0, dims, typesOk: [], updatedAt: 0 });

describe('révisions générées', () => {
  it('cible la dimension la plus faible', () => {
    const ex = vocabExercise('v.merci', rec('v.merci', { recognition: { ok: 3, ko: 0 }, listening: { ok: 3, ko: 0 }, writing: { ok: 0, ko: 2 } }), 1);
    expect(ex?.type).toBe('translate_to_fr');
  });
  it('produit des options valides et contenant la bonne réponse', () => {
    const ex = vocabExercise('v.bonjour', undefined, 3)!;
    if (ex.type === 'picture_choice') {
      expect(ex.options).toContain('v.bonjour');
      for (const o of ex.options) expect(VOCAB_BY_ID.has(o)).toBe(true);
    }
    if (ex.type === 'listen_choice') expect(ex.options).toContain(ex.answer);
  });
  it('gère grammaire et éléments inconnus', () => {
    const s = buildReviewSession(['g.vous-tu', 'v.merci', 'inconnu'], {}, 5);
    expect(s.length).toBeGreaterThanOrEqual(1);
    expect(s.every((e) => e.knowledge.length > 0)).toBe(true);
  });
  it('toutes les images de vocabulaire existent', () => {
    for (const v of VOCAB_BY_ID.values()) if (v.image) expect(hasIllustration(v.image), v.id).toBe(true);
  });
});
