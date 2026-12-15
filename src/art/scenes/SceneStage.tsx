/** Choisit le décor animé correspondant au lieu de la scène. Ajouter un lieu = ajouter un décor ici. */
import type { SceneSetting } from '../../content/types';
import { BakeryStage } from './BakeryStage';
import { CafeStage } from './CafeStage';
import { StationStage } from './StationStage';
import type { StageProps } from './stage';

export function SceneStage({ setting, ...props }: StageProps & { setting: SceneSetting }) {
  switch (setting) {
    case 'cafe':
      return <CafeStage {...props} />;
    case 'station':
      return <StationStage {...props} />;
    case 'bakery':
    default:
      return <BakeryStage {...props} />;
  }
}
