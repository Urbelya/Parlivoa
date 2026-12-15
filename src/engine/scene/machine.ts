/**
 * Moteur de scènes — machine à états pure (aucune dépendance UI, testable, déterministe).
 * Une scène est une donnée (SceneDef) ; ajouter une scène ne modifie jamais ce moteur.
 */
import type { CharacterAction, CharacterId, Effect, NextRef, SceneChoice, SceneDef, SceneNode, Translations } from '../../content/types';
import { checkAnswer } from '../exercises/check';

export type Vars = Record<string, number | boolean | string>;

export interface SceneLogEntry {
  nodeId: string;
  kind: 'choice' | 'input' | 'pay';
  given: string;
  grade: 'correct' | 'minor' | 'wrong';
  knowledge: string[];
  /** Pour une réponse fausse : la bonne réponse de référence. */
  expected?: string;
  attempt: number;
}

export interface Reaction {
  speaker: CharacterId;
  fr: string;
  tr: Translations;
  action: CharacterAction;
}

export interface SceneState {
  sceneId: string;
  nodeId: string;
  vars: Vars;
  status: 'playing' | 'ended';
  attempts: Record<string, number>;
  /** Options déjà essayées sans succès (désactivées, mais l'apprenant n'est jamais bloqué). */
  triedWrong: Record<string, string[]>;
  reaction: Reaction | null;
  feedback: { grade: 'minor' | 'wrong'; text: Translations & { fr?: string } } | null;
  hintVisible: boolean;
  hintsUsed: number;
  log: SceneLogEntry[];
  expressions: string[];
  repeats: number;
}

export type SceneEventIn =
  | { type: 'ADVANCE' }
  | { type: 'CHOOSE'; optionId: string }
  | { type: 'INPUT'; text: string }
  | { type: 'PAY'; cents: number }
  | { type: 'HINT' }
  | { type: 'REPEAT' }
  | { type: 'DISMISS' };

export function getNode(def: SceneDef, id: string): SceneNode {
  const n = def.nodes.find((x) => x.id === id);
  if (!n) throw new Error(`Scène ${def.id} : nœud introuvable « ${id} »`);
  return n;
}

export function resolveNext(next: NextRef, vars: Vars): string {
  if (typeof next === 'string') return next;
  for (const branch of next) {
    if (vars[branch.if.var] === branch.if.eq) return branch.to;
  }
  // La dernière branche sert de valeur par défaut (validée par le validateur de contenu).
  const last = next[next.length - 1];
  if (!last) throw new Error('Embranchement vide');
  return last.to;
}

export function applyEffects(vars: Vars, effects: Effect[] | undefined): Vars {
  if (!effects?.length) return vars;
  const v = { ...vars };
  for (const e of effects) {
    if ('set' in e) v[e.set] = e.value;
    else v[e.add] = Number(v[e.add] ?? 0) + e.value;
  }
  return v;
}

export function interpolate(text: string, vars: Vars, fmt: (name: string, v: number | boolean | string) => string = (_n, v) => String(v)): string {
  return text.replace(/\{(\w+)\}/g, (_m, name: string) => (name in vars ? fmt(name, vars[name]!) : `{${name}}`));
}

export function initScene(def: SceneDef): SceneState {
  const s: SceneState = {
    sceneId: def.id,
    nodeId: def.start,
    vars: { ...def.vars },
    status: 'playing',
    attempts: {},
    triedWrong: {},
    reaction: null,
    feedback: null,
    hintVisible: false,
    hintsUsed: 0,
    log: [],
    expressions: [],
    repeats: 0,
  };
  return enter(def, s, def.start);
}

function enter(def: SceneDef, s: SceneState, nodeId: string): SceneState {
  const node = getNode(def, nodeId);
  const next: SceneState = { ...s, nodeId, reaction: null, hintVisible: false, feedback: s.feedback };
  if (node.type === 'end') return { ...next, status: 'ended' };
  if (node.type === 'line' && node.expressions?.length) {
    next.expressions = [...new Set([...s.expressions, ...node.expressions])];
  }
  return next;
}

function wrongAttempt(def: SceneDef, s: SceneState, node: SceneChoice | Extract<SceneNode, { type: 'pay' }>, entry: Omit<SceneLogEntry, 'attempt' | 'nodeId'>, reaction: Reaction | null, feedback: SceneState['feedback']): SceneState {
  const attempt = (s.attempts[node.id] ?? 0) + 1;
  return {
    ...s,
    attempts: { ...s.attempts, [node.id]: attempt },
    log: [...s.log, { ...entry, nodeId: node.id, attempt }],
    reaction,
    feedback,
    // Après deux essais, Momo propose spontanément son indice.
    hintVisible: s.hintVisible || attempt >= 2,
    hintsUsed: s.hintsUsed + (!s.hintVisible && attempt >= 2 ? 1 : 0),
  };
  void def;
}

export function sceneReducer(def: SceneDef, s: SceneState, ev: SceneEventIn): SceneState {
  if (s.status === 'ended') return s;
  const node = getNode(def, s.nodeId);

  switch (ev.type) {
    case 'HINT':
      return s.hintVisible ? s : { ...s, hintVisible: true, hintsUsed: s.hintsUsed + 1 };
    case 'REPEAT':
      return { ...s, repeats: s.repeats + 1 };
    case 'DISMISS':
      return { ...s, reaction: null, feedback: null };
    case 'ADVANCE': {
      if (node.type !== 'line') return s;
      const vars = applyEffects(s.vars, node.effects);
      return enter(def, { ...s, vars, feedback: null }, resolveNext(node.next, vars));
    }
    case 'CHOOSE': {
      if (node.type !== 'choice') return s;
      const opt = node.options.find((o) => o.id === ev.optionId);
      if (!opt) return s;
      const attempt = (s.attempts[node.id] ?? 0) + 1;
      if (opt.grade === 'wrong') {
        const correct = node.options.find((o) => o.grade === 'correct');
        const speaker = def.characters.find((c) => c.id !== 'momo')?.id ?? 'momo';
        return {
          ...wrongAttempt(
            def,
            s,
            node,
            { kind: 'choice', given: opt.fr, grade: 'wrong', knowledge: node.knowledge, expected: correct?.fr },
            opt.reaction ? { speaker, fr: opt.reaction.fr, tr: opt.reaction.tr, action: opt.reaction.action ?? 'confused' } : null,
            opt.feedback ? { grade: 'wrong', text: opt.feedback } : null,
          ),
          triedWrong: { ...s.triedWrong, [node.id]: [...(s.triedWrong[node.id] ?? []), opt.id] },
        };
      }
      const vars = applyEffects(s.vars, opt.effects);
      const logged: SceneState = {
        ...s,
        vars,
        attempts: { ...s.attempts, [node.id]: attempt },
        log: [...s.log, { nodeId: node.id, kind: 'choice', given: opt.fr, grade: opt.grade, knowledge: node.knowledge, attempt }],
        feedback: opt.grade === 'minor' && opt.feedback ? { grade: 'minor', text: opt.feedback } : null,
      };
      return enter(def, logged, resolveNext(opt.next!, vars));
    }
    case 'INPUT': {
      if (node.type !== 'choice' || !node.freeInput) return s;
      const res = checkAnswer(ev.text, node.freeInput.accepted);
      const attempt = (s.attempts[node.id] ?? 0) + 1;
      if (res.verdict === 'wrong') {
        return wrongAttempt(def, s, node, { kind: 'input', given: ev.text, grade: 'wrong', knowledge: node.knowledge, expected: res.expected }, null, {
          grade: 'wrong',
          text: node.hint,
        });
      }
      const vars = applyEffects(s.vars, node.freeInput.effects);
      return enter(
        def,
        {
          ...s,
          vars,
          attempts: { ...s.attempts, [node.id]: attempt },
          log: [...s.log, { nodeId: node.id, kind: 'input', given: ev.text, grade: res.verdict, knowledge: node.knowledge, attempt, expected: res.expected }],
          feedback: null,
        },
        resolveNext(node.freeInput.next, vars),
      );
    }
    case 'PAY': {
      if (node.type !== 'pay') return s;
      const expected = Number(s.vars[node.amountVar] ?? 0);
      if (ev.cents !== expected) {
        return wrongAttempt(def, s, node, { kind: 'pay', given: String(ev.cents), grade: 'wrong', knowledge: node.knowledge, expected: String(expected) }, null, {
          grade: 'wrong',
          text: node.hint,
        });
      }
      const attempt = (s.attempts[node.id] ?? 0) + 1;
      return enter(
        def,
        { ...s, attempts: { ...s.attempts, [node.id]: attempt }, log: [...s.log, { nodeId: node.id, kind: 'pay', given: String(ev.cents), grade: 'correct', knowledge: node.knowledge, attempt }], feedback: null },
        resolveNext(node.next, s.vars),
      );
    }
  }
}

/** Résumé de fin de scène, à partir de données réelles du journal. */
export function summarize(s: SceneState) {
  const byNode = new Map<string, SceneLogEntry[]>();
  for (const e of s.log) byNode.set(e.nodeId, [...(byNode.get(e.nodeId) ?? []), e]);
  const successes = s.log.filter((e) => e.grade !== 'wrong');
  const errors = s.log.filter((e) => e.grade === 'wrong');
  const firstTry = [...byNode.values()].filter((list) => list[0]?.grade !== 'wrong').length;
  const toReview = [...new Set(errors.flatMap((e) => e.knowledge))];
  return { successes, errors, firstTry, interactions: byNode.size, toReview, expressions: s.expressions, unaided: errors.length === 0 && s.hintsUsed === 0 };
}
