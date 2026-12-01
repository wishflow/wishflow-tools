import type { CampaignUnitSpawnLocationDefinition, SpawnLocationType } from '../game';
import map from './nevada-05.json';

const spawnLocationByCode: Readonly<Record<number, { id: string; spawnLocationType: SpawnLocationType }>> = Object.freeze({
  112: { id: 'saloon', spawnLocationType: 1 },
  113: { id: 'fort', spawnLocationType: 2 },
  114: { id: 'tipi', spawnLocationType: 3 },
});

/** Railroad Crossing's three APK building markers and their unit-pool categories. */
export const nevada05CampaignSpawnLocations: readonly CampaignUnitSpawnLocationDefinition[] = Object.freeze(
  map.originalTileGrid.flatMap((row, y) => row.flatMap<CampaignUnitSpawnLocationDefinition>((code, x) => {
    const source = spawnLocationByCode[code];
    return source ? [{ id: `${source.id}-${x}-${y}`, spawnLocationType: source.spawnLocationType, cell: { x, y } }] : [];
  })).map((location) => Object.freeze({ ...location, cell: Object.freeze({ ...location.cell }) })),
);
