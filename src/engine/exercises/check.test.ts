import { describe, expect, it } from 'vitest';
import { checkAnswer, checkTiles, normalize, shuffle, stripAccents } from './check';

describe('normalize', () => {
  it('ignore la casse, la ponctuation et le type d’apostrophe', () => {
    expect(normalize("  Je m’appelle   Momo ! ")).toBe("je m'appelle momo");
    expect(normalize("Qu'est-ce que")).toBe("qu'est ce que");
  });
  it('retire les accents en mode dur', () => {
    expect(stripAccents('Ça fait un euro, s’il vous plaît')).toBe("ca fait un euro s'il vous plait");
  });
});

describe('checkAnswer', () => {
  const acc = ["Je voudrais une baguette, s'il vous plaît.", 'Une baguette, s’il vous plaît.'];
  it('accepte la réponse exacte et les formulations alternatives', () => {
    expect(checkAnswer('je voudrais une baguette s’il vous plaît', acc).verdict).toBe('correct');
    expect(checkAnswer('Une baguette, s’il vous plaît !', acc).verdict).toBe('correct');
  });
  it('accent oublié = erreur mineure, non pénalisante', () => {
    const r = checkAnswer("je voudrais une baguette s'il vous plait", acc);
    expect(r).toMatchObject({ verdict: 'minor', minor: 'accent' });
  });
  it('accents obligatoires si l’exercice porte dessus', () => {
    expect(checkAnswer('cafe', ['café'], { strictAccents: true }).verdict).toBe('wrong');
  });
  it('petite faute de frappe = mineure', () => {
    expect(checkAnswer('je voudrai une baguette sil vous plait', acc).verdict).toBe('minor');
  });
  it('une faute qui produit un autre mot connu change le sens = erreur', () => {
    expect(checkAnswer('bonsoir', ['bonjour'], { lexicon: ['bonsoir', 'bonjour'] }).verdict).toBe('wrong');
  });
  it('mot court : aucune tolérance de frappe', () => {
    expect(checkAnswer('oiu', ['oui']).verdict).toBe('wrong');
  });
  it('réponse vide = erreur', () => {
    expect(checkAnswer('   ', ['merci']).verdict).toBe('wrong');
  });
  it('réponse fausse renvoie la correction attendue', () => {
    const r = checkAnswer('je vais au travail', acc);
    expect(r.verdict).toBe('wrong');
    expect(acc).toContain(r.expected);
  });
});

describe('checkTiles', () => {
  it('compare l’ordre des étiquettes', () => {
    expect(checkTiles(['Je', "m'appelle", 'Momo'], ["Je m'appelle Momo."]).verdict).toBe('correct');
    expect(checkTiles(["m'appelle", 'Je', 'Momo'], ["Je m'appelle Momo."]).verdict).toBe('wrong');
  });
});

describe('shuffle', () => {
  it('est déterministe et conserve les éléments', () => {
    const a = shuffle([1, 2, 3, 4, 5], 42);
    expect(shuffle([1, 2, 3, 4, 5], 42)).toEqual(a);
    expect([...a].sort()).toEqual([1, 2, 3, 4, 5]);
  });
});
