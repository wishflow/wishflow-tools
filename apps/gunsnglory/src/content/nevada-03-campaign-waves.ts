import type { CampaignSpawnPoolDefinition, CampaignWaveDefinition } from '../game';
import { nevada03SpawnPointIdByActionId } from './nevada-03-routes';

function createSpawnPool(
  actionId: number,
  intervalMs: number,
  requestCounts: readonly number[],
  bossCount = 0,
  docCount = 0,
): CampaignSpawnPoolDefinition {
  const spawnPointId = nevada03SpawnPointIdByActionId[actionId];
  if (spawnPointId === undefined) throw new Error(`Reno has no route for APK action ID ${actionId}`);
  if (requestCounts.length !== 8) throw new Error('Reno APK addToWave data must contain eight ordinary request types');
  return Object.freeze({
    spawnPointId,
    intervalMs,
    requests: Object.freeze([...requestCounts, bossCount, docCount]),
  });
}

function createWave(wave: CampaignWaveDefinition): CampaignWaveDefinition {
  return Object.freeze({
    ...wave,
    spawnPools: Object.freeze(wave.spawnPools.map((pool) => Object.freeze(pool))),
  });
}

/** Source-ordered waves for global campaign Level 43, from GameDesignWaves.setWaves(i == 43). */
export const nevada03CampaignWaves: readonly CampaignWaveDefinition[] = Object.freeze([
  createWave({
    number: 1,
    delayMs: 15_000,
    hitPointMultiplierPercent: 125,
    speedMultiplierPercent: 125,
    spawnPools: [
      createSpawnPool(1, 2_000, [1, 2, 3, 5, 3, 1, 0, 0]),
    ],
  }),
  createWave({
    number: 2,
    delayMs: 15_000,
    hitPointMultiplierPercent: 125,
    speedMultiplierPercent: 125,
    spawnPools: [
      createSpawnPool(2, 3_000, [0, 2, 0, 4, 3, 2, 0, 0]),
      createSpawnPool(3, 3_000, [1, 0, 3, 0, 3, 2, 1, 0]),
    ],
  }),
  createWave({
    number: 3,
    delayMs: 15_000,
    hitPointMultiplierPercent: 140,
    speedMultiplierPercent: 130,
    spawnPools: [
      createSpawnPool(0, 3_000, [1, 2, 3, 4, 1, 1, 1, 0]),
      createSpawnPool(2, 3_000, [1, 2, 3, 4, 1, 1, 1, 0]),
    ],
  }),
  createWave({
    number: 4,
    delayMs: 15_000,
    hitPointMultiplierPercent: 130,
    speedMultiplierPercent: 135,
    spawnPools: [
      createSpawnPool(0, 3_500, [2, 1, 2, 1, 1, 1, 2, 0]),
      createSpawnPool(1, 3_500, [2, 2, 3, 1, 1, 1, 1, 0]),
      createSpawnPool(2, 3_500, [2, 2, 3, 1, 1, 1, 1, 1]),
      createSpawnPool(3, 3_500, [2, 1, 2, 1, 1, 2, 1, 0]),
    ],
  }),
  createWave({
    number: 5,
    delayMs: 15_000,
    hitPointMultiplierPercent: 180,
    speedMultiplierPercent: 140,
    spawnPools: [
      createSpawnPool(0, 3_000, [0, 0, 1, 2, 4, 1, 2, 0]),
      createSpawnPool(1, 3_000, [0, 0, 1, 2, 4, 1, 1, 1]),
      createSpawnPool(2, 3_000, [0, 0, 1, 2, 3, 1, 1, 1]),
      createSpawnPool(3, 3_000, [0, 0, 1, 2, 3, 2, 2, 1]),
    ],
  }),
  createWave({
    number: 6,
    delayMs: 20_000,
    hitPointMultiplierPercent: 160,
    speedMultiplierPercent: 140,
    spawnPools: [
      createSpawnPool(1, 3_000, [0, 0, 0, 0, 0, 0, 0, 0], 1),
      createSpawnPool(2, 3_000, [0, 0, 0, 0, 0, 0, 0, 2]),
      createSpawnPool(3, 3_000, [0, 0, 0, 0, 3, 1, 0, 0]),
    ],
  }),
]);

export const nevada03CampaignSpawnRequestCount = nevada03CampaignWaves.reduce(
  (count, wave) => count + wave.spawnPools.length,
  0,
);
