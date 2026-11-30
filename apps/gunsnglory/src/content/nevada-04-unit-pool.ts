import type { CampaignUnitPoolDefinition } from '../game';
import { createActiveFortKaboomUnit } from './fort-kaboom-unit-designs';
import { nevada04CampaignSpawnLocations } from './nevada-04-spawn-locations';

const poolTemplateCell = { x: 0, y: 0 };
const spawnLocations = nevada04CampaignSpawnLocations;
const expectedLocations = [
  { id: 'fort-6-21', spawnLocationType: 2, x: 6, y: 21 },
  { id: 'tipi-1-2', spawnLocationType: 3, x: 1, y: 2 },
] as const;

if (spawnLocations.length !== expectedLocations.length
  || expectedLocations.some((expected) => !spawnLocations.some(({ id, spawnLocationType, cell }) => (
    id === expected.id && spawnLocationType === expected.spawnLocationType
      && cell.x === expected.x && cell.y === expected.y
  )))) {
  throw new Error('Hoover Valley unit pools must use its APK Fort and Tipi locations');
}

/** The map has no Saloon, so only Cannon/Fort and Indian/Tipi pools can dispatch. */
export const nevada04CampaignUnitPool: CampaignUnitPoolDefinition = Object.freeze({
  intervalMs: 15_000,
  units: Object.freeze([
    Object.freeze({
      poolType: 3,
      unitType: 'cannon',
      spawnLocationType: 2,
      template: createActiveFortKaboomUnit('cannon', poolTemplateCell, 4403),
    }),
    Object.freeze({
      poolType: 4,
      unitType: 'indian',
      spawnLocationType: 3,
      template: createActiveFortKaboomUnit('indian', poolTemplateCell, 4404),
    }),
  ]),
  spawnLocations,
  actions: Object.freeze([
    // APK (wave=1, action=1) clears the four original unit-pool slots.
    Object.freeze({
      waveNumber: 1,
      action: 'set' as const,
      values: Object.freeze([1, 2, 3, 4].map((poolType) => Object.freeze({ poolType, count: 0 }))),
    }),
    // APK (wave=1, action=3) sets the lifetime cap of each pool to four.
    Object.freeze({
      waveNumber: 1,
      action: 'set-max' as const,
      values: Object.freeze([1, 2, 3, 4].map((poolType) => Object.freeze({ poolType, count: 4 }))),
    }),
  ]),
});
