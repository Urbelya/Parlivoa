import { describe, expect, it } from 'vitest';
import fr from './locales/fr';
import ne from './locales/ne';
import bo from './locales/bo';

function keys(o: unknown, p = ''): string[] {
  if (typeof o === 'string') return [p];
  if (Array.isArray(o)) return [`${p}[${o.length}]`];
  return Object.entries(o as object).flatMap(([k, v]) => keys(v, p ? `${p}.${k}` : k));
}
const vars = (s: string) => (s.match(/\{\{\w+\}\}/g) ?? []).sort().join(',');
function strings(o: unknown, p = ''): [string, string][] {
  if (typeof o === 'string') return [[p, o]];
  if (Array.isArray(o)) return o.flatMap((v, i) => strings(v, `${p}[${i}]`));
  return Object.entries(o as object).flatMap(([k, v]) => strings(v, p ? `${p}.${k}` : k));
}

describe('traductions de l’interface', () => {
  it('népali et tibétain ont exactement les mêmes clés que le français', () => {
    expect(keys(ne)).toEqual(keys(fr));
    expect(keys(bo)).toEqual(keys(fr));
  });
  it('les variables d’interpolation sont conservées', () => {
    const f = new Map(strings(fr));
    for (const loc of [ne, bo]) for (const [k, s] of strings(loc)) expect(vars(s), k).toBe(vars(f.get(k)!));
  });
  it('les textes sont réellement écrits en devanagari / tibétain (pas une copie du français)', () => {
    const deva = strings(ne).filter(([, s]) => /[ऀ-ॿ]/.test(s)).length;
    const tib = strings(bo).filter(([, s]) => /[ༀ-࿿]/.test(s)).length;
    expect(deva / strings(ne).length).toBeGreaterThan(0.85);
    expect(tib / strings(bo).length).toBeGreaterThan(0.85);
  });
});
