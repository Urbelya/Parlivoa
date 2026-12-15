import { describe, expect, it } from 'vitest';
import { frenchNumber, priceSpoken, priceWritten } from './speech';

describe('prix et nombres', () => {
  it('nombres en lettres', () => {
    expect(frenchNumber(7)).toBe('sept');
    expect(frenchNumber(17)).toBe('dix-sept');
    expect(frenchNumber(21)).toBe('vingt et un');
    expect(frenchNumber(45)).toBe('quarante-cinq');
    expect(frenchNumber(71)).toBe('soixante et onze');
    expect(frenchNumber(80)).toBe('quatre-vingts');
    expect(frenchNumber(95)).toBe('quatre-vingt-quinze');
  });
  it('prix parlés et écrits', () => {
    expect(priceSpoken(120)).toBe('un euro vingt');
    expect(priceSpoken(180)).toBe('un euro quatre-vingts');
    expect(priceSpoken(2000)).toBe('vingt euros');
    expect(priceSpoken(4000)).toBe('quarante euros');
    expect(priceWritten(250)).toBe('2,50 €');
  });
});
