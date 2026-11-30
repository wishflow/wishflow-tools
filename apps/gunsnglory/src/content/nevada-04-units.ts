import type { ScenarioUnit } from '../game';
import { createNewMexicoMapUnits } from './new-mexico-unit-entities';
import type { CampaignMapUnitTypeId } from './campaign-map-unit-placements';
import map from './nevada-04.json';

/** Builds Hoover Valley's APK TDM units using the caller's recorded unlock state. */
export function createNevada04MapUnits(
  isUnitUnlocked: (unitTypeId: CampaignMapUnitTypeId) => boolean,
): ScenarioUnit[] {
  return createNewMexicoMapUnits(map.originalTileGrid, isUnitUnlocked);
}
