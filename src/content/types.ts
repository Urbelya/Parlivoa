/**
 * Modèles de contenu pédagogique Parlivoa.
 * Le français est la langue source ; les langues d'aide (ne, bo, …) sont des traductions avec statut.
 * Tous les identifiants sont STABLES : ne jamais renommer un id publié (la progression y est liée).
 */

export type UiLocale = 'fr' | 'ne' | 'bo';
/** Langues d'aide pour les explications. Ajouter une langue = ajouter un code ici + des traductions. */
export type HelpLocale = 'ne' | 'bo';
export const HELP_LOCALES: HelpLocale[] = ['ne', 'bo'];

export type TranslationStatus = 'draft' | 'machine' | 'review' | 'validated' | 'needs_fix';

export interface Tr {
  text: string;
  status: TranslationStatus;
  /** Translittération facultative, seulement quand elle a un intérêt pédagogique. */
  translit?: string;
  /** Note pour les relecteurs (variété dialectale, hésitation…). */
  note?: string;
}
export type Translations = Partial<Record<HelpLocale, Tr>>;

/** Texte français + traductions. */
export interface Text {
  fr: string;
  tr: Translations;
}

export type Cefr = 'preA1' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

/** Dimensions de maîtrise suivies séparément pour chaque connaissance. */
export type MasteryDimension =
  | 'recognition' // reconnaissance visuelle / écrite
  | 'listening' // compréhension orale
  | 'recall' // mémorisation active (sans propositions)
  | 'writing' // production écrite
  | 'speaking' // production orale (auto-évaluée tant qu'aucun moteur fiable n'existe)
  | 'context'; // utilisation dans un contexte nouveau (scènes)

export type Skill = 'vocabulary' | 'grammar' | 'listening' | 'reading' | 'speaking' | 'writing';

export interface VocabItem {
  id: string; // ex. "v.bonjour"
  fr: string;
  kind: 'word' | 'expression';
  pos?: 'noun' | 'verb' | 'adj' | 'adv' | 'expr' | 'num' | 'pron' | 'interj' | 'prep';
  gender?: 'm' | 'f';
  article?: string; // "une", "un", "le"…
  plural?: string;
  register?: 'formal' | 'neutral' | 'informal';
  definitionFr?: string;
  tr: Translations;
  /** Clé d'illustration dans la bibliothèque SVG (src/art/props). */
  image?: string;
  /** Prononciation simplifiée pour débutants (aide, pas de l'API stricte). */
  sayItLike?: string;
  examples?: Text[];
  synonyms?: string[];
  level: Cefr;
  tags: string[];
  version: number;
}

export interface GrammarNote {
  id: string; // ex. "g.vouvoiement"
  title: Text;
  body: Translations & { fr: string };
  examples: Text[];
  /** Comparaison avec la langue de l'apprenant — uniquement si linguistiquement vérifiée. */
  contrast?: Translations;
  version: number;
}

interface ExerciseBase {
  id: string; // stable : "ex.l1.03"
  /** Connaissances évaluées (ids de vocabulaire ou de notes). */
  knowledge: string[];
  dimension: MasteryDimension;
  skill: Skill;
  /** Explication affichée après une erreur, dans la langue de l'apprenant. */
  explain?: Translations & { fr?: string };
}

export type Exercise =
  | (ExerciseBase & { type: 'picture_choice'; target: string; options: string[] })
  | (ExerciseBase & { type: 'listen_choice'; audio: string; options: string[]; answer: string })
  | (ExerciseBase & { type: 'listen_write'; audio: string; accepted: string[] })
  | (ExerciseBase & { type: 'build_sentence'; prompt: Translations; tiles: string[]; accepted: string[] })
  | (ExerciseBase & { type: 'fill_blank'; before: string; after: string; accepted: string[]; prompt: Translations; choices?: string[] })
  | (ExerciseBase & { type: 'match_pairs'; pairs: string[] })
  | (ExerciseBase & {
      type: 'situation_choice';
      situation: Text;
      options: { fr: string; correct: boolean; why?: Translations }[];
    })
  | (ExerciseBase & { type: 'translate_to_fr'; source: Translations; accepted: string[] })
  | (ExerciseBase & { type: 'repeat'; text: string });

export type ExerciseType = Exercise['type'];

export interface Lesson {
  id: string; // "l.c1.01"
  chapterId: string;
  order: number;
  level: Cefr;
  title: Text;
  /** Objectifs mesurables ("être capable de…"). */
  objectives: Text[];
  intro: { setting: string; momo: Translations & { fr: string } };
  vocab: string[];
  notes: string[];
  exercises: Exercise[];
  /** Scène immersive débloquée en fin de leçon. */
  sceneId?: string;
  minutes: number;
  version: number;
}

export interface Chapter {
  id: string;
  order: number;
  level: string;
  title: Text;
  /** false = architecture prévue mais contenu non développé : jamais présenté comme disponible. */
  available: boolean;
  districts: District[];
}

export interface District {
  id: string;
  name: Text;
  /** Position sur la carte (0–100). */
  x: number;
  y: number;
  lessonIds: string[];
  sceneIds: string[];
  landmark: 'station' | 'cafe' | 'bakery' | 'market' | 'bus' | 'office' | 'park' | 'pharmacy' | 'school';
}

// ===================== Scènes =====================

export type CharacterId = 'camille' | 'thomas' | 'sarah' | 'alex' | 'nora' | 'lea' | 'daniel' | 'karim' | 'ines' | 'momo';

export type CharacterAction =
  | 'idle'
  | 'enter'
  | 'wave'
  | 'talk'
  | 'listen'
  | 'think'
  | 'smile'
  | 'confused'
  | 'happy'
  | 'show'
  | 'give'
  | 'point'
  | 'walk';

/** État d'un objet du décor (interprété par le décor de chaque lieu). */
export type PropState = 'shelf' | 'counter' | 'bag' | 'hidden' | 'customer' | 'table' | 'shown';

/** Lieux disposant d'un décor animé (src/art/scenes). */
export type SceneSetting = 'bakery' | 'cafe' | 'station';

/** Évènements visuels déclenchés par la scène (objets, caméra…). */
export type SceneEvent =
  | { kind: 'camera'; shot: 'wide' | 'medium' | 'close' }
  | { kind: 'prop'; prop: string; state: PropState }
  | { kind: 'price'; var: string }
  | { kind: 'sfx'; sound: 'bell' | 'paper' | 'coins' | 'register' };

export type Effect = { set: string; value: number | boolean | string } | { add: string; value: number };

export type Condition = { var: string; eq: number | boolean | string };

export type NextRef = string | { if: Condition; to: string }[];

export interface SceneLine {
  id: string;
  type: 'line';
  speaker: CharacterId | 'narrator';
  /** Texte français ; peut contenir {var} (ex. {total}). */
  fr: string;
  tr: Translations;
  action?: CharacterAction;
  events?: SceneEvent[];
  effects?: Effect[];
  /** Expressions à retenir rencontrées dans cette réplique. */
  expressions?: string[];
  next: NextRef;
}

export interface SceneChoiceOption {
  id: string;
  fr: string;
  tr: Translations;
  /** 'correct' | 'minor' (acceptable mais inadapté) | 'wrong' */
  grade: 'correct' | 'minor' | 'wrong';
  feedback?: Translations & { fr?: string };
  /** Réaction du personnage en cas d'erreur (reformulation). */
  reaction?: { fr: string; tr: Translations; action?: CharacterAction };
  effects?: Effect[];
  next?: NextRef; // obligatoire si grade !== 'wrong'
}

export interface SceneChoice {
  id: string;
  type: 'choice';
  prompt?: Translations;
  options: SceneChoiceOption[];
  /** Réponse libre facultative : l'utilisateur peut écrire au lieu de choisir. */
  freeInput?: { accepted: string[]; next: NextRef; effects?: Effect[] };
  /** Indice de Momo après une erreur. */
  hint: Translations & { fr?: string };
  knowledge: string[];
}

export interface ScenePay {
  id: string;
  type: 'pay';
  /** Variable contenant le montant attendu en centimes. */
  amountVar: string;
  coins: number[]; // valeurs en centimes disponibles
  hint: Translations & { fr?: string };
  knowledge: string[];
  next: NextRef;
}

export interface SceneEnd {
  id: string;
  type: 'end';
}

export type SceneNode = SceneLine | SceneChoice | ScenePay | SceneEnd;

export interface SceneDef {
  id: string;
  version: number;
  level: Cefr;
  title: Text;
  objectives: Text[];
  setting: SceneSetting;
  /** État initial des objets du décor. */
  stage?: Record<string, PropState>;
  characters: { id: CharacterId; position: 'left' | 'center' | 'right' }[];
  start: string;
  vars: Record<string, number | boolean | string>;
  nodes: SceneNode[];
  rewards: { xp: number; shards: number };
  /** Identifiant d'une scène variante proposée à la fin. */
  variantOf?: string;
  variants?: string[];
}

// ===================== Missions réelles =====================
export interface Mission {
  id: string;
  title: Text;
  prepLessonIds: string[];
  prepSceneId?: string;
  phrases: string[]; // vocab ids
  virtualAlternative: Translations & { fr: string };
}
