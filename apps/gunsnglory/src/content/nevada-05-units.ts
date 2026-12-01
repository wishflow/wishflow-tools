import type { ScenarioUnit } from '../game';
import { createCampaignTrainUnits } from './campaign-train-units';
import { createVerticalTrainPlacementGroups } from './campaign-map-unit-placements';
import { createNewMexicoMapUnits } from './new-mexico-unit-entities';
import type { CampaignMapUnitTypeId } from './campaign-map-unit-placements';
import map from './nevada-05.json';

/** Builds TDM map units and both vertical trains, applying the caller's APK unlock state. */
export function createNevada05MapUnits(
  isUnitUnlocked: (unitTypeId: CampaignMapUnitTypeId) => boolean,
): ScenarioUnit[] {
  const mapUnits = createNewMexicoMapUnits(map.originalTileGrid, isUnitUnlocked);
  const trains = createVerticalTrainPlacementGroups(map.originalTileGrid).flatMap((placements, index) => (
    createCampaignTrainUnits(placements, `nevada-05-vertical-train-${index + 1}`)
  ));
  return [...mapUnits, ...trains].sort((left, right) => left.cell.y - right.cell.y || left.cell.x - right.cell.x);
}
