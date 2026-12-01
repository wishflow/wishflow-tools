import type { CampaignSpawnPoolDefinition, CampaignWaveDefinition } from '../game';
import { nevada05SpawnPointIdByActionId } from './nevada-05-routes';

function createSpawnPool(
  actionId: number,
  intervalMs: number,
  requestCounts: readonly number[],
): CampaignSpawnPoolDefinition {
  const spawnPointId = nevada05SpawnPointIdByActionId[actionId];
  if (spawnPointId === undefined) throw new Error(`Railroad Crossing has no route for APK action ID ${actionId}`);
  if (requestCounts.length !== 10) throw new Error('Railroad Crossing APK requests must preserve all ten count slots');
  return Object.freeze({
    spawnPointId,
    intervalMs,
    requests: Object.freeze([...requestCounts]),
  });
}

function createWave(wave: CampaignWaveDefinition): CampaignWaveDefinition {
  return Object.freeze({
    ...wave,
    spawnPools: Object.freeze(wave.spawnPools.map((pool) => Object.freeze(pool))),
  });
}

/** Source-ordered Level 45 waves from GameDesignWaves.setWaves(i == 45). */
export const nevada05CampaignWaves: readonly CampaignWaveDefinition[] = Object.freeze([
  createWave({
    number: 1, delayMs: 15_000, hitPointMultiplierPercent: 115, speedMultiplierPercent: 120,
    spawnPools: [
      createSpawnPool(0, 2_500, [2, 3, 4, 5, 3, 2, 0, 0, 0, 0]),
    ],
  }),
  createWave({
    number: 2, delayMs: 15_000, hitPointMultiplierPercent: 120, speedMultiplierPercent: 125,
    spawnPools: [
      createSpawnPool(0, 3_000, [2, 3, 3, 3, 3, 2, 1, 0, 0, 0]),
      createSpawnPool(2, 3_000, [0, 2, 3, 4, 3, 2, 0, 0, 0, 0]),
    ],
  }),
  createWave({
    number: 3, delayMs: 15_000, hitPointMultiplierPercent: 125, speedMultiplierPercent: 130,
    spawnPools: [
      createSpawnPool(0, 3_000, [2, 3, 4, 5, 3, 2, 0, 0, 0, 0]),
      createSpawnPool(2, 3_000, [2, 3, 4, 5, 3, 2, 1, 0, 0, 0]),
      createSpawnPool(1, 3_000, [0, 2, 3, 4, 3, 1, 0, 0, 0, 0]),
    ],
  }),
  createWave({
    number: 4, delayMs: 15_000, hitPointMultiplierPercent: 135, speedMultiplierPercent: 135,
    spawnPools: [
      createSpawnPool(0, 3_000, [2, 3, 4, 5, 3, 2, 1, 0, 0, 0]),
      createSpawnPool(1, 3_000, [2, 3, 4, 5, 3, 2, 1, 0, 0, 0]),
      createSpawnPool(2, 3_000, [2, 3, 4, 5, 3, 2, 1, 1, 0, 0]),
      createSpawnPool(3, 3_000, [0, 2, 3, 4, 3, 2, 1, 0, 0, 0]),
    ],
  }),
  createWave({
    number: 5, delayMs: 15_000, hitPointMultiplierPercent: 145, speedMultiplierPercent: 130,
    spawnPools: [
      createSpawnPool(0, 3_000, [2, 3, 4, 5, 3, 2, 2, 0, 0, 0]),
      createSpawnPool(1, 3_000, [2, 3, 4, 5, 3, 2, 1, 1, 0, 0]),
      createSpawnPool(2, 3_000, [2, 3, 4, 5, 3, 2, 1, 1, 0, 0]),
      createSpawnPool(3, 3_000, [2, 3, 4, 5, 3, 2, 2, 0, 0, 0]),
    ],
  }),
  createWave({
    number: 6, delayMs: 15_000, hitPointMultiplierPercent: 145, speedMultiplierPercent: 135,
    spawnPools: [
      createSpawnPool(0, 3_000, [2, 3, 4, 5, 3, 2, 2, 1, 0, 0]),
      createSpawnPool(1, 3_000, [2, 3, 4, 5, 3, 2, 2, 0, 0, 0]),
      createSpawnPool(2, 3_000, [2, 3, 4, 5, 3, 2, 2, 0, 0, 0]),
      createSpawnPool(3, 3_000, [2, 3, 4, 5, 3, 2, 2, 1, 0, 0]),
    ],
  }),
  createWave({
    number: 7, delayMs: 15_000, hitPointMultiplierPercent: 165, speedMultiplierPercent: 140,
    spawnPools: [
      createSpawnPool(0, 3_000, [2, 3, 4, 5, 3, 3, 2, 2, 0, 0]),
      createSpawnPool(1, 3_000, [2, 3, 4, 5, 3, 3, 2, 1, 0, 0]),
      createSpawnPool(2, 3_000, [2, 3, 4, 5, 3, 3, 2, 1, 0, 0]),
      createSpawnPool(3, 3_000, [2, 3, 4, 5, 3, 3, 2, 2, 0, 0]),
    ],
  }),
  createWave({
    number: 8, delayMs: 15_000, hitPointMultiplierPercent: 190, speedMultiplierPercent: 125,
    spawnPools: [
      createSpawnPool(1, 3_000, [0, 0, 0, 0, 0, 0, 0, 0, 1, 0]),
      createSpawnPool(2, 3_000, [0, 0, 0, 0, 5, 1, 1, 1, 0, 0]),
    ],
  }),
]);

/** Effective Level 45 enemy request rows; player-unit pool actions live in a separate module. */
export const nevada05CampaignSpawnRequestCount = nevada05CampaignWaves.reduce(
  (count, wave) => count + wave.spawnPools.length,
  0,
);
