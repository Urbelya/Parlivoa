import type { CharacterAction, CharacterId, PropState } from '../../content/types';

/** Contrat commun à tous les décors de scène (boulangerie, café, gare…). */
export interface StageProps {
  shot: 'wide' | 'medium' | 'close';
  /** Personnage principal de la scène (celui qui parle à l'apprenant). */
  actor: { id: CharacterId; action: CharacterAction; talking: boolean };
  props: Record<string, PropState>;
  /** Montant affiché (caisse, guichet) en centimes, ou null. */
  price: number | null;
  /** Toucher un objet du décor → entendre le mot (id de vocabulaire). */
  onTapItem?: (vocabId: string) => void;
  paused?: boolean;
  title: string;
}

const SHOTS = { wide: 1, medium: 1.18, close: 1.36 };

/** Effet de profondeur : chaque plan (k = 0 fond … 1.35 premier plan) zoome plus ou moins. */
export function stageLayer(shot: StageProps['shot'], k: number) {
  const s = SHOTS[shot];
  return {
    transform: `scale(${1 + (s - 1) * k})`,
    transformOrigin: '200px 170px',
    transition: 'transform 900ms cubic-bezier(0.22,1,0.36,1)',
  } as const;
}

/** Rend un objet du décor « touchable » pour entendre son nom. */
export function tappable(onTapItem: StageProps['onTapItem'], id: string) {
  return onTapItem ? { onClick: () => onTapItem(id), style: { cursor: 'pointer' } as const, role: 'button', 'aria-label': id } : {};
}
