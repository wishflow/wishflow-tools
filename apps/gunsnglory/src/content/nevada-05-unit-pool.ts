import type { CampaignUnitPoolDefinition, SpawnLocationType } from '../game';
import { createActiveFortKaboomUnit } from './fort-kaboom-unit-designs';
import { createActiveGunslinger, createActiveMexicanUnit } from './new-mexico-unit-entities';
import { nevada05CampaignSpawnLocations } from './nevada-05-spawn-locations';

const poolTemplateCell = { x: 0, y: 0 };
const poolTypeToSpawnLocationType = Object.freeze({ 1: 1, 2: 1, 3: 2, 4: 3 } as const satisfies Record<number, SpawnLocationType>);

/** Original player recruit templates; the map's sleeping units are separate TDM objects. */
export const nevada05CampaignUnitPool: CampaignUnitPoolDefinition = Object.freeze({
  // SpawnPoolManager owns this global cadence; it is not a Level 45 parameter.
  intervalMs: 15_000,
  units: Object.freeze([
    Object.freeze({
      poolType: 1,
      unitType: 'gunslinger',
      spawnLocationType: poolTypeToSpawnLocationType[1],
      template: createActiveGunslinger(poolTemplateCell, 4501),
    }),
    Object.freeze({
      poolType: 2,
      unitType: 'mexican',
      spawnLocationType: poolTypeToSpawnLocationType[2],
      template: createActiveMexicanUnit(poolTemplateCell, 4502),
    }),
    Object.freeze({
      poolType: 3,
      unitType: 'cannon',
      spawnLocationType: poolTypeToSpawnLocationType[3],
      template: createActiveFortKaboomUnit('cannon', poolTemplateCell, 4503),
    }),
    Object.freeze({
      poolType: 4,
      unitType: 'indian',
      spawnLocationType: poolTypeToSpawnLocationType[4],
      template: createActiveFortKaboomUnit('indian', poolTemplateCell, 4504),
    }),
  ]),
  spawnLocations: nevada05CampaignSpawnLocations,
  actions: Object.freeze([
    // APK Wave 1 action 1 clears player-unit pools 1–4.
    Object.freeze({
      waveNumber: 1,
      action: 'set' as const,
      values: Object.freeze([1, 2, 3, 4].map((poolType) => Object.freeze({ poolType, count: 0 }))),
    }),
    // APK Wave 1 action 3 sets the lifetime cap of player-unit pools 1–4 to four.
    Object.freeze({
      waveNumber: 1,
      action: 'set-max' as const,
      values: Object.freeze([1, 2, 3, 4].map((poolType) => Object.freeze({ poolType, count: 4 }))),
    }),
  ]),
});
