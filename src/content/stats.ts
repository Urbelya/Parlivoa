/** Inventaire de toutes les traductions du contenu, avec leur statut (pour À propos et l'admin). */
import { VOCAB } from './vocab';
import { NOTES } from './notes';
import { LESSONS, CHAPTERS } from './lessons';
import { BAKERY_1, BAKERY_2 } from './scenes/bakery';
import { MISSIONS } from './missions';
import type { HelpLocale, TranslationStatus, Translations } from './types';

export interface TrRow {
  key: string;
  fr: string;
  tr: Translations;
}

export function allTranslations(): TrRow[] {
  const rows: TrRow[] = [];
  const add = (key: string, fr: string, tr: Translations | undefined) => tr && rows.push({ key, fr, tr });
  for (const v of VOCAB) add(v.id, v.fr, v.tr);
  for (const n of NOTES) {
    add(`${n.id}.title`, n.title.fr, n.title.tr);
    add(`${n.id}.body`, n.body.fr, n.body);
    if (n.contrast) add(`${n.id}.contrast`, '', n.contrast);
  }
  for (const l of LESSONS) {
    add(`${l.id}.title`, l.title.fr, l.title.tr);
    add(`${l.id}.momo`, l.intro.momo.fr, l.intro.momo);
    l.objectives.forEach((o, i) => add(`${l.id}.obj${i}`, o.fr, o.tr));
    for (const e of l.exercises) {
      if (e.explain) add(`${e.id}.explain`, e.explain.fr ?? '', e.explain);
      if (e.type === 'build_sentence' || e.type === 'fill_blank') add(`${e.id}.prompt`, '', e.prompt);
      if (e.type === 'translate_to_fr') add(`${e.id}.source`, e.accepted[0] ?? '', e.source);
      if (e.type === 'situation_choice') add(`${e.id}.situation`, e.situation.fr, e.situation.tr);
    }
  }
  for (const c of CHAPTERS) add(`${c.id}.title`, c.title.fr, c.title.tr);
  for (const s of [BAKERY_1, BAKERY_2]) {
    add(`${s.id}.title`, s.title.fr, s.title.tr);
    for (const n of s.nodes) {
      if (n.type === 'line') add(`${s.id}/${n.id}`, n.fr, n.tr);
      if (n.type === 'choice') n.options.forEach((o) => add(`${s.id}/${n.id}/${o.id}`, o.fr, o.tr));
    }
  }
  for (const m of MISSIONS) add(`${m.id}.title`, m.title.fr, m.title.tr);
  return rows;
}

export function translationStats(): Record<HelpLocale, Record<TranslationStatus, number>> {
  const zero = (): Record<TranslationStatus, number> => ({ draft: 0, machine: 0, review: 0, validated: 0, needs_fix: 0 });
  const out = { ne: zero(), bo: zero() };
  for (const r of allTranslations()) for (const l of ['ne', 'bo'] as const) if (r.tr[l]) out[l][r.tr[l]!.status]++;
  return out;
}
