import type { ScenarioUnit } from '../game';
import { createActivePyromaniac, createNewMexicoMapUnits } from './new-mexico-unit-entities';
import type { CampaignMapUnitTypeId } from './campaign-map-unit-placements';
import {
  mississippiUnitUnlocked,
  mississippiUnitUnlockSnapshotFor,
  type MississippiUnitUnlockSnapshot,
} from './mississippi-unit-unlocks';
import map from './nevada-03.json';

export function nevada03UnitUnlocked(
  unitTypeId: CampaignMapUnitTypeId,
  unlocks: MississippiUnitUnlockSnapshot,
): boolean {
  // Reno is global Level 43: these original availability gates have been reached.
  if (unitTypeId === 5 || unitTypeId === 6 || unitTypeId === 9 || unitTypeId === 35) return true;
  return mississippiUnitUnlocked(unitTypeId, unlocks);
}

/** Builds Reno's fresh-game map units from the recorded milestone snapshot. */
export function createNevada03MapUnitsFromSnapshot(unlocks: MississippiUnitUnlockSnapshot): ScenarioUnit[] {
  const isUnlocked = (unitTypeId: CampaignMapUnitTypeId) => nevada03UnitUnlocked(unitTypeId, unlocks);
  const units = createNewMexicoMapUnits(map.originalTileGrid, isUnlocked);
  const activePyromaniacCells = map.originalTileGrid.flatMap((row, y) => row.flatMap((code, x) => (
    code === 138 ? [{ x, y }] : []
  )));

  if (activePyromaniacCells.length !== 1) {
    throw new Error(`Reno must contain one fresh-game Pyromaniac; found ${activePyromaniacCells.length}`);
  }
  units.push(...activePyromaniacCells.map((cell, index) => createActivePyromaniac(cell, index + 1)));
  return units.sort((left, right) => left.cell.y - right.cell.y || left.cell.x - right.cell.x);
}

/** Convenience entry point for a current profile; replay builders pass their recorded snapshot directly. */
export function createNevada03MapUnits(completedScenarioIds: readonly string[] = []): ScenarioUnit[] {
  return createNevada03MapUnitsFromSnapshot(mississippiUnitUnlockSnapshotFor(completedScenarioIds));
}
