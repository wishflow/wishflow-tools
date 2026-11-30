import type {
  CampaignUnitPoolDefinition,
  CampaignUnitSpawnLocationDefinition,
  SpawnLocationType,
} from '../game';
import { createActiveFortKaboomUnit } from './fort-kaboom-unit-designs';
import { createActiveGunslinger, createActiveMexicanUnit } from './new-mexico-unit-entities';
import map from './nevada-03.json';

const spawnLocationsByCode = Object.freeze({
  112: { id: 'saloon', spawnLocationType: 1 as const },
  113: { id: 'fort', spawnLocationType: 2 as const },
});

const spawnLocations: CampaignUnitSpawnLocationDefinition[] = map.originalTileGrid.flatMap((row, y) => (
  row.flatMap<CampaignUnitSpawnLocationDefinition>((code, x) => {
    const source = spawnLocationsByCode[code as keyof typeof spawnLocationsByCode];
    return source ? [{ ...source, id: `${source.id}-${x}-${y}`, cell: { x, y } }] : [];
  })
));

const expectedSpawnLocations = [
  { marker: 112, id: 'saloon-9-5', spawnLocationType: 1, x: 9, y: 5 },
  { marker: 113, id: 'fort-23-20', spawnLocationType: 2, x: 23, y: 20 },
] as const;

if (spawnLocations.length !== expectedSpawnLocations.length
  || expectedSpawnLocations.some((expected) => !spawnLocations.some(({ id, spawnLocationType, cell }) => (
    id === expected.id && spawnLocationType === expected.spawnLocationType
      && cell.x === expected.x && cell.y === expected.y
  )))) {
  throw new Error('Reno unit pool must use its APK Saloon and Fort spawn locations');
}

if (expectedSpawnLocations.some(({ marker, x, y }) => map.originalTileGrid[y]?.[x] !== marker)) {
  throw new Error('Reno unit pool locations must remain attached to their APK TDM markers');
}

const spawnCell = (spawnLocationType: SpawnLocationType) => {
  const location = spawnLocations.find((entry) => entry.spawnLocationType === spawnLocationType);
  if (!location) throw new Error(`Reno is missing spawn location type ${spawnLocationType}`);
  return location.cell;
};

const poolTypeToSpawnLocationType = Object.freeze({ 1: 1, 2: 1, 3: 2 } as const);
const waveOneValues = Object.freeze([1, 2, 3, 4].map((poolType) => Object.freeze({ poolType, count: 0 })));
const waveOneMaximums = Object.freeze([1, 2, 3, 4].map((poolType, index) => Object.freeze({
  poolType,
  count: index < 3 ? 4 : 0,
})));

/** Reno's pool templates are spawn designs, not additional starting map units. */
export const nevada03CampaignUnitPool: CampaignUnitPoolDefinition = Object.freeze({
  intervalMs: 15_000,
  units: Object.freeze([
    Object.freeze({
      poolType: 1, unitType: 'gunslinger', spawnLocationType: poolTypeToSpawnLocationType[1] as SpawnLocationType,
      template: createActiveGunslinger(spawnCell(1), 4301),
    }),
    Object.freeze({
      poolType: 2, unitType: 'mexican', spawnLocationType: poolTypeToSpawnLocationType[2] as SpawnLocationType,
      template: createActiveMexicanUnit(spawnCell(1), 4302),
    }),
    Object.freeze({
      poolType: 3, unitType: 'cannon', spawnLocationType: poolTypeToSpawnLocationType[3] as SpawnLocationType,
      template: createActiveFortKaboomUnit('cannon', spawnCell(2), 4303),
    }),
  ]),
  spawnLocations: Object.freeze(spawnLocations.map((location) => Object.freeze({
    ...location,
    cell: Object.freeze({ ...location.cell }),
  }))),
  actions: Object.freeze([
    Object.freeze({ action: 'set' as const, waveNumber: 1, values: waveOneValues }),
    Object.freeze({ action: 'set-max' as const, waveNumber: 1, values: waveOneMaximums }),
  ]),
});
