/**
 * Validation automatique du contenu pédagogique (exécutée par `npm run validate:content`, au build et dans les tests).
 * Erreurs bloquantes : références cassées, réponses absentes, embranchements invalides, scènes impossibles à terminer.
 * Avertissements : traductions non validées humainement, enregistrements audio humains manquants.
 */
import { HELP_LOCALES, type Exercise, type NextRef, type SceneDef, type Translations } from './types';
import { VOCAB, VOCAB_BY_ID } from './vocab';
import { NOTES, NOTES_BY_ID } from './notes';
import { LESSONS, CHAPTERS } from './lessons';
import { MISSIONS } from './missions';
import { ALL_SCENES } from './scenes';
import { AUDIO_MANIFEST } from '../audio/manifest';

export interface Report {
  errors: string[];
  warnings: string[];
  stats: Record<string, number>;
}

function nextTargets(n: NextRef | undefined): string[] {
  if (!n) return [];
  return typeof n === 'string' ? [n] : n.map((b) => b.to);
}

function checkTr(where: string, tr: Translations | undefined, r: Report, stats: Record<string, number>) {
  for (const loc of HELP_LOCALES) {
    const t = tr?.[loc];
    if (!t || !t.text.trim()) r.errors.push(`${where} : traduction « ${loc} » manquante`);
    else {
      stats[`tr.${loc}.${t.status}`] = (stats[`tr.${loc}.${t.status}`] ?? 0) + 1;
    }
  }
}

export function validateScene(def: SceneDef, knowledge: Set<string>, r: Report, stats: Record<string, number>) {
  const ids = new Set<string>();
  for (const n of def.nodes) {
    if (ids.has(n.id)) r.errors.push(`${def.id} : nœud dupliqué ${n.id}`);
    ids.add(n.id);
  }
  if (!ids.has(def.start)) r.errors.push(`${def.id} : nœud de départ inconnu ${def.start}`);
  const edges = new Map<string, string[]>();
  const add = (from: string, to: string[]) => edges.set(from, [...(edges.get(from) ?? []), ...to]);

  for (const n of def.nodes) {
    const where = `${def.id}/${n.id}`;
    switch (n.type) {
      case 'line':
        checkTr(where, n.tr, r, stats);
        add(n.id, nextTargets(n.next));
        for (const e of n.expressions ?? []) if (!knowledge.has(e)) r.errors.push(`${where} : expression inconnue ${e}`);
        if (typeof n.next !== 'string' && n.next.length === 0) r.errors.push(`${where} : embranchement vide`);
        // Narration non lue à voix haute ; répliques avec {total} : un fichier par montant (scripts/generate-voices.ts).
        if (n.speaker !== 'narrator' && !n.fr.includes('{') && !AUDIO_MANIFEST[n.fr]) r.warnings.push(`${where} : pas d’enregistrement (synthèse vocale utilisée)`);
        break;
      case 'choice': {
        checkTr(`${where}/hint`, n.hint, r, stats);
        if (!n.options.some((o) => o.grade === 'correct')) r.errors.push(`${where} : aucune réponse correcte`);
        for (const o of n.options) {
          checkTr(`${where}/${o.id}`, o.tr, r, stats);
          if (o.grade !== 'wrong') {
            if (!o.next) r.errors.push(`${where}/${o.id} : réponse acceptée sans suite`);
            add(n.id, nextTargets(o.next));
          }
          if (o.grade === 'wrong' && !o.reaction && !o.feedback) r.errors.push(`${where}/${o.id} : erreur sans réaction ni explication`);
          if (o.feedback) checkTr(`${where}/${o.id}/feedback`, o.feedback, r, stats);
        }
        if (n.freeInput) {
          if (!n.freeInput.accepted.length) r.errors.push(`${where} : saisie libre sans réponse acceptée`);
          add(n.id, nextTargets(n.freeInput.next));
        }
        for (const k of n.knowledge) if (!knowledge.has(k)) r.errors.push(`${where} : connaissance inconnue ${k}`);
        break;
      }
      case 'pay': {
        checkTr(`${where}/hint`, n.hint, r, stats);
        add(n.id, nextTargets(n.next));
        if (!(n.amountVar in def.vars)) r.errors.push(`${where} : variable ${n.amountVar} absente`);
        const g = n.coins.reduce((a, b) => gcd(a, b), 0);
        const candidates = possibleValues(def, n.amountVar);
        for (const c of candidates) if (g === 0 || c % g !== 0 || c <= 0) r.errors.push(`${where} : montant ${c} impossible à payer avec ${n.coins.join(',')}`);
        for (const k of n.knowledge) if (!knowledge.has(k)) r.errors.push(`${where} : connaissance inconnue ${k}`);
        break;
      }
      case 'end':
        break;
    }
  }
  for (const [from, tos] of edges) for (const t of tos) if (!ids.has(t)) r.errors.push(`${def.id}/${from} : suite vers nœud inexistant ${t}`);

  // Atteignabilité depuis le départ
  const reach = new Set<string>([def.start]);
  const stack = [def.start];
  while (stack.length) {
    const cur = stack.pop()!;
    for (const t of edges.get(cur) ?? []) if (!reach.has(t) && ids.has(t)) (reach.add(t), stack.push(t));
  }
  for (const id of ids) if (!reach.has(id)) r.errors.push(`${def.id} : nœud ${id} jamais atteint`);
  // Chaque nœud atteignable doit pouvoir mener à une fin (scène toujours terminable)
  const ends = def.nodes.filter((n) => n.type === 'end').map((n) => n.id);
  if (!ends.length) r.errors.push(`${def.id} : aucune fin`);
  const canFinish = new Set(ends);
  let changed = true;
  while (changed) {
    changed = false;
    for (const [from, tos] of edges) if (!canFinish.has(from) && tos.some((t) => canFinish.has(t))) (canFinish.add(from), (changed = true));
  }
  for (const id of reach) if (!canFinish.has(id)) r.errors.push(`${def.id} : impossible de terminer depuis ${id}`);
  for (const v of def.variants ?? []) if (!ALL_SCENES.some((s) => s.id === v)) r.errors.push(`${def.id} : variante inconnue ${v}`);
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/** Valeurs possibles d'une variable numérique : valeur initiale combinée aux effets « add »/« set ». */
function possibleValues(def: SceneDef, v: string): number[] {
  const base = Number(def.vars[v] ?? 0);
  const adds: number[] = [];
  const sets: number[] = [];
  const visit = (effects?: { set?: string; add?: string; value: unknown }[]) => {
    for (const e of effects ?? []) {
      if ('add' in e && e.add === v) adds.push(Number(e.value));
      if ('set' in e && e.set === v) sets.push(Number(e.value));
    }
  };
  for (const n of def.nodes) {
    if (n.type === 'line') visit(n.effects as never);
    if (n.type === 'choice') {
      for (const o of n.options) visit(o.effects as never);
      visit(n.freeInput?.effects as never);
    }
  }
  const out = new Set<number>([base, ...sets]);
  // toutes les sous-sommes d'ajouts (petits ensembles)
  for (let mask = 1; mask < 1 << adds.length; mask++) {
    let s = base;
    adds.forEach((a, i) => (mask & (1 << i) ? (s += a) : 0));
    out.add(s);
  }
  return [...out];
}

function exerciseRefs(ex: Exercise): string[] {
  switch (ex.type) {
    case 'picture_choice':
      return [ex.target, ...ex.options];
    case 'match_pairs':
      return ex.pairs;
    default:
      return [];
  }
}

export function validateAll(): Report {
  const stats: Record<string, number> = {};
  const r: Report = { errors: [], warnings: [], stats };
  const knowledge = new Set([...VOCAB.map((x) => x.id), ...NOTES.map((n) => n.id)]);

  const vocabIds = new Set<string>();
  for (const v of VOCAB) {
    if (vocabIds.has(v.id)) r.errors.push(`vocabulaire dupliqué ${v.id}`);
    vocabIds.add(v.id);
    checkTr(v.id, v.tr, r, stats);
    if (v.pos === 'noun' && !v.gender) r.errors.push(`${v.id} : nom sans genre`);
    for (const ex of v.examples ?? []) checkTr(`${v.id}/exemple`, ex.tr, r, stats);
    if (!AUDIO_MANIFEST[v.fr]) r.warnings.push(`${v.id} : pas d’enregistrement humain`);
  }
  for (const n of NOTES) {
    checkTr(`${n.id}/titre`, n.title.tr, r, stats);
    checkTr(`${n.id}/texte`, n.body, r, stats);
  }

  const exIds = new Set<string>();
  for (const l of LESSONS) {
    checkTr(`${l.id}/titre`, l.title.tr, r, stats);
    checkTr(`${l.id}/intro`, l.intro.momo, r, stats);
    for (const o of l.objectives) checkTr(`${l.id}/objectif`, o.tr, r, stats);
    for (const id of l.vocab) if (!VOCAB_BY_ID.has(id)) r.errors.push(`${l.id} : vocabulaire inconnu ${id}`);
    for (const id of l.notes) if (!NOTES_BY_ID.has(id)) r.errors.push(`${l.id} : note inconnue ${id}`);
    if (l.sceneId && !ALL_SCENES.some((s) => s.id === l.sceneId)) r.errors.push(`${l.id} : scène inconnue ${l.sceneId}`);
    if (l.exercises.length < 6) r.errors.push(`${l.id} : moins de 6 exercices`);
    for (const ex of l.exercises) {
      const where = `${l.id}/${ex.id}`;
      if (exIds.has(ex.id)) r.errors.push(`${where} : id d’exercice dupliqué`);
      exIds.add(ex.id);
      for (const k of ex.knowledge) if (!knowledge.has(k)) r.errors.push(`${where} : connaissance inconnue ${k}`);
      for (const ref of exerciseRefs(ex)) if (!VOCAB_BY_ID.has(ref)) r.errors.push(`${where} : référence inconnue ${ref}`);
      if (ex.type === 'picture_choice' && !ex.options.includes(ex.target)) r.errors.push(`${where} : la cible n’est pas dans les options`);
      if (ex.type === 'listen_choice' && !ex.options.includes(ex.answer)) r.errors.push(`${where} : réponse absente des options`);
      if ((ex.type === 'listen_write' || ex.type === 'translate_to_fr' || ex.type === 'fill_blank' || ex.type === 'build_sentence') && !ex.accepted.length) r.errors.push(`${where} : aucune réponse acceptée`);
      if (ex.type === 'build_sentence') {
        for (const a of ex.accepted) {
          const pool = [...ex.tiles];
          for (const w of a.split(' ')) {
            const i = pool.indexOf(w);
            if (i < 0) r.errors.push(`${where} : étiquette manquante « ${w} » pour « ${a} »`);
            else pool.splice(i, 1);
          }
        }
        checkTr(`${where}/consigne`, ex.prompt, r, stats);
      }
      if (ex.type === 'fill_blank') {
        checkTr(`${where}/consigne`, ex.prompt, r, stats);
        if (ex.choices && !ex.accepted.some((a) => ex.choices!.includes(a))) r.errors.push(`${where} : bonne réponse absente des choix`);
      }
      if (ex.type === 'situation_choice') {
        checkTr(`${where}/situation`, ex.situation.tr, r, stats);
        if (!ex.options.some((o) => o.correct)) r.errors.push(`${where} : aucune option correcte`);
      }
      if (ex.type === 'translate_to_fr') checkTr(`${where}/source`, ex.source, r, stats);
      if (ex.type === 'match_pairs' && ex.pairs.length < 3) r.errors.push(`${where} : au moins 3 paires`);
    }
  }
  for (const s of ALL_SCENES) validateScene(s, knowledge, r, stats);
  for (const c of CHAPTERS) {
    for (const d of c.districts) {
      for (const id of d.lessonIds) if (!LESSONS.some((l) => l.id === id)) r.errors.push(`${c.id}/${d.id} : leçon inconnue ${id}`);
      if (!c.available && (d.lessonIds.length || d.sceneIds.length)) r.errors.push(`${c.id} : chapitre indisponible mais contenu lié`);
    }
  }
  for (const mi of MISSIONS) {
    for (const p of mi.phrases) if (!VOCAB_BY_ID.has(p)) r.errors.push(`${mi.id} : phrase inconnue ${p}`);
    for (const l of mi.prepLessonIds) if (!LESSONS.some((x) => x.id === l)) r.errors.push(`${mi.id} : leçon inconnue ${l}`);
  }
  stats.vocab = VOCAB.length;
  stats.lessons = LESSONS.length;
  stats.exercises = exIds.size;
  stats.scenes = ALL_SCENES.length;
  const machine = Object.entries(stats).filter(([k]) => k.endsWith('.machine')).reduce((a, [, v]) => a + v, 0);
  if (machine) r.warnings.unshift(`${machine} traductions générées automatiquement, à faire relire par des locuteurs natifs`);
  return r;
}
