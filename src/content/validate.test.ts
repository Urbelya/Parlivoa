import { describe, expect, it } from 'vitest';
import { validateAll, validateScene } from './validate';
import { BAKERY_1 } from './scenes/bakery';
import type { SceneDef } from './types';

describe('validation du contenu', () => {
  it('le contenu publié ne contient aucune erreur', () => {
    const r = validateAll();
    expect(r.errors).toEqual([]);
  });

  it('signale les traductions automatiques (jamais présentées comme validées)', () => {
    const r = validateAll();
    expect(r.warnings[0]).toMatch(/générées automatiquement/);
  });

  it('détecte une scène impossible à terminer et un embranchement invalide', () => {
    const broken: SceneDef = {
      ...BAKERY_1,
      id: 'sc.broken',
      variants: [],
      nodes: BAKERY_1.nodes.map((n) => (n.id === 'outro' && n.type === 'line' ? { ...n, next: 'nowhere' } : n)),
    };
    const r = { errors: [] as string[], warnings: [] as string[], stats: {} };
    validateScene(broken, new Set(['v.qu-est-ce-que-je-vous-sers', 'v.ce-sera-tout', 'v.voila', 'v.ca-fait', 'v.euro', 'v.bonne-journee', 'v.au-revoir', 'v.bonjour', 'v.je-voudrais', 'v.baguette', 'v.svp', 'v.c-est-tout', 'v.centimes', 'v.merci']), r, {});
    expect(r.errors.some((e) => e.includes('nowhere'))).toBe(true);
    expect(r.errors.some((e) => e.includes('impossible de terminer'))).toBe(true);
  });
});
