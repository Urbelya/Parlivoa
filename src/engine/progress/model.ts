import type { ExerciseType, MasteryDimension, Skill, UiLocale } from '../../content/types';
import type { SrsState } from '../srs/fsrs';

export type Goal = 'live' | 'work' | 'study' | 'travel' | 'family' | 'friends' | 'pronunciation' | 'autonomy';
export type Situation = 'shops' | 'transport' | 'work' | 'admin' | 'health' | 'social' | 'phone' | 'housing';

export interface Profile {
  /** Identifiant aléatoire local — aucun lien avec l'identité réelle. */
  id: string;
  createdAt: number;
  updatedAt: number;
  uiLocale: UiLocale;
  /** Langue des explications (peut différer de l'interface). */
  helpLocale: 'ne' | 'bo';
  tibetanVariety: 'standard' | 'lhasa' | 'amdo' | 'kham';
  frenchLevel: 'none' | 'few' | 'basic' | 'more';
  latinAlphabet: 'no' | 'some' | 'yes';
  goals: Goal[];
  minutesPerDay: 5 | 10 | 15 | 20 | 30;
  situations: Situation[];
  weeklyTarget: number; // séances par semaine (souple)
  displayName?: string;
  onboardedAt?: number;
}

export interface Settings {
  updatedAt: number;
  reduceMotion: boolean;
  sound: boolean;
  speechRate: number; // 0.6–1.1
  showTranslit: boolean;
  showTranslationsByDefault: boolean;
  celebrations: boolean;
  textScale: 1 | 1.15 | 1.3;
  hideProgressFromFriends: boolean;
  analyticsOptIn: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  updatedAt: 0,
  reduceMotion: false,
  sound: true,
  speechRate: 0.9,
  showTranslit: true,
  showTranslationsByDefault: true,
  celebrations: true,
  textScale: 1,
  hideProgressFromFriends: true,
  analyticsOptIn: false,
};

export type Verdict = 'correct' | 'minor' | 'wrong';

export interface Attempt {
  id: string;
  at: number;
  source: 'lesson' | 'review' | 'scene' | 'placement' | 'practice';
  refId: string; // id de leçon / scène / séance
  exerciseId: string;
  exerciseType: ExerciseType | 'scene_choice' | 'scene_input' | 'scene_pay' | 'self_assessment';
  knowledge: string[];
  dimension: MasteryDimension;
  skill: Skill;
  verdict: Verdict;
  given?: string;
  expected?: string;
  /** Première tentative sur cet item dans la séance (les re-tentatives ne comptent pas dans les statistiques). */
  firstTry: boolean;
  hinted?: boolean;
  /** Auto-évaluation (prononciation, missions) : jamais présentée comme mesurée. */
  selfAssessed?: boolean;
}

export interface KnowledgeRecord {
  id: string;
  srs: SrsState;
  attempts: number;
  correct: number;
  errors: number;
  dims: Partial<Record<MasteryDimension, { ok: number; ko: number }>>;
  typesOk: string[];
  updatedAt: number;
}

export interface LedgerEntry {
  /** Clé d'idempotence : la même récompense ne peut jamais être comptée deux fois (synchro, import). */
  id: string;
  at: number;
  xp: number;
  shards: number;
  reason: string;
}

export interface LessonProgress {
  completedAt?: number;
  timesCompleted: number;
  bestScore: number; // 0–1, premières tentatives
  contentVersion: number;
}

export interface SceneProgress {
  completedAt?: number;
  timesCompleted: number;
  unaided: boolean;
}

export interface MissionReport {
  id: string;
  missionId: string;
  at: number;
  done: 'yes' | 'partly' | 'no' | 'virtual';
  neededHelp: boolean;
  understood: string;
  difficult: string;
  wish: string;
  confidence: 1 | 2 | 3 | 4 | 5;
}

export interface FeedbackEntry {
  id: string;
  at: number;
  category: 'translation' | 'pronunciation' | 'instruction' | 'difficulty' | 'graphics' | 'animation' | 'technical' | 'idea';
  context: string;
  message: string;
  locale: UiLocale;
}

export interface PlacementResult {
  at: number;
  scores: Partial<Record<Skill, { ok: number; total: number }>>;
  recommendedLessonId: string;
}

export interface Wallet {
  owned: string[];
  equipped: { scarf: string; hat: string | null; bag: string | null; glasses: string | null };
  updatedAt: number;
}

export interface AppData {
  schema: 1;
  deviceId: string;
  profile: Profile | null;
  settings: Settings;
  lessons: Record<string, LessonProgress>;
  scenes: Record<string, SceneProgress>;
  knowledge: Record<string, KnowledgeRecord>;
  attempts: Attempt[];
  ledger: LedgerEntry[];
  trophies: Record<string, number>;
  wallet: Wallet;
  missions: MissionReport[];
  feedback: FeedbackEntry[];
  placement: PlacementResult | null;
  /** Favoris du dictionnaire (ajouté sans changement de schéma : champ facultatif). */
  favorites?: string[];
}

export function emptyData(deviceId: string): AppData {
  return {
    schema: 1,
    deviceId,
    profile: null,
    settings: { ...DEFAULT_SETTINGS },
    lessons: {},
    scenes: {},
    knowledge: {},
    attempts: [],
    ledger: [],
    trophies: {},
    wallet: { owned: ['scarf.turquoise'], equipped: { scarf: 'scarf.turquoise', hat: null, bag: null, glasses: null }, updatedAt: 0 },
    missions: [],
    feedback: [],
    placement: null,
  };
}
