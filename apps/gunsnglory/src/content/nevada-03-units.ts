import type { ScenarioUnit } from '../game';
import { createActivePyromaniac, createNewMexicoMapUnits } from './new-mexico-unit-entities';
import type { CampaignMapUnitTypeId } from './campaign-map-unit-placements';
import { nevada03ContentSnapshotFor, type Nevada03ContentSnapshot } from './nevada-03-content-version';
import map from './nevada-03.json';

export function nevada03UnitUnlocked(
  unitTypeId: CampaignMapUnitTypeId,
  unlocks: Nevada03ContentSnapshot,
): boolean {
  // Reno is global Level 43: every listed unit except the later Salesman is available.
  if (unitTypeId === 36) return unlocks.salesman;
  return unitTypeId === 1 || unitTypeId === 2 || unitTypeId === 3 || unitTypeId === 4
    || unitTypeId === 5 || unitTypeId === 6 || unitTypeId === 9 || unitTypeId === 35;
}

/** Builds Reno's fresh-game map units from the recorded milestone snapshot. */
export function createNevada03MapUnitsFromSnapshot(unlocks: Nevada03ContentSnapshot): ScenarioUnit[] {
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
  return createNevada03MapUnitsFromSnapshot(nevada03ContentSnapshotFor(completedScenarioIds));
}
