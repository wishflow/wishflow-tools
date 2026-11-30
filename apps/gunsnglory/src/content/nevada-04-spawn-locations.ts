import type { CampaignUnitSpawnLocationDefinition, SpawnLocationType } from '../game';
import map from './nevada-04.json';

const spawnLocationByCode: Readonly<Record<number, { id: string; spawnLocationType: SpawnLocationType }>> = Object.freeze({
  112: { id: 'saloon', spawnLocationType: 1 },
  113: { id: 'fort', spawnLocationType: 2 },
  114: { id: 'tipi', spawnLocationType: 3 },
});

/** Hoover Valley has a Fort and Tipi spawn point; its APK TDM contains no Saloon marker. */
export const nevada04CampaignSpawnLocations: readonly CampaignUnitSpawnLocationDefinition[] = Object.freeze(
  map.originalTileGrid.flatMap((row, y) => row.flatMap<CampaignUnitSpawnLocationDefinition>((code, x) => {
    const source = spawnLocationByCode[code];
    return source ? [{
      id: `${source.id}-${x}-${y}`,
      spawnLocationType: source.spawnLocationType,
      cell: { x, y },
    }] : [];
  })).map((location) => Object.freeze({
    ...location,
    cell: Object.freeze({ ...location.cell }),
  })),
);
