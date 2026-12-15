import type { Translations, TranslationStatus } from './types';

/**
 * Traduction générée automatiquement (par IA lors du développement), NON relue par un locuteur natif.
 * Statut « machine » : l'interface affiche toujours un avertissement. Voir docs/TRANSLATION_GUIDE.md.
 */
export function m(ne: string, bo: string, extra?: { neT?: string; boT?: string; neNote?: string; boNote?: string }): Translations {
  return {
    ne: { text: ne, status: 'machine' as TranslationStatus, ...(extra?.neT ? { translit: extra.neT } : {}), ...(extra?.neNote ? { note: extra.neNote } : {}) },
    bo: { text: bo, status: 'machine' as TranslationStatus, ...(extra?.boT ? { translit: extra.boT } : {}), ...(extra?.boNote ? { note: extra.boNote } : {}) },
  };
}

/** Variante avec texte français d'explication (pour les notes, indices et retours). */
export function mf(fr: string, ne: string, bo: string): Translations & { fr: string } {
  return { fr, ...m(ne, bo) };
}
