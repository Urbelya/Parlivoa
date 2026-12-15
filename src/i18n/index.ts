import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import fr from './locales/fr';
import ne from './locales/ne';
import bo from './locales/bo';
import type { UiLocale } from '../content/types';

/**
 * Pour ajouter une langue d'interface : créer locales/xx.ts typé `Messages`, l'ajouter ici et dans UI_LOCALES.
 * Le statut de chaque traduction d'interface est déclaré dans UI_TRANSLATION_STATUS (jamais « validée » par défaut).
 */
export const UI_LOCALES: { code: UiLocale; native: string; latin: string }[] = [
  { code: 'ne', native: 'नेपाली', latin: 'Népali' },
  { code: 'bo', native: 'བོད་སྐད།', latin: 'Tibétain' },
  { code: 'fr', native: 'Français', latin: 'Français' },
];

export const UI_TRANSLATION_STATUS: Record<UiLocale, 'source' | 'machine' | 'validated'> = { fr: 'source', ne: 'machine', bo: 'machine' };

void i18n.use(initReactI18next).init({
  resources: { fr: { translation: fr }, ne: { translation: ne }, bo: { translation: bo } },
  lng: 'fr',
  fallbackLng: 'fr',
  interpolation: { escapeValue: false }, // React échappe déjà (protection XSS)
  returnObjects: true,
});

export function setUiLocale(l: UiLocale) {
  void i18n.changeLanguage(l);
  document.documentElement.lang = l;
}

export default i18n;
