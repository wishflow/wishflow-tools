import type { CampaignSpawnPoolDefinition, CampaignWaveDefinition } from '../game';
import { nevada04SpawnPointIdByActionId } from './nevada-04-routes';

function createSpawnPool(
  actionId: number,
  intervalMs: number,
  requestCounts: readonly number[],
): CampaignSpawnPoolDefinition {
  const spawnPointId = nevada04SpawnPointIdByActionId[actionId];
  if (spawnPointId === undefined) throw new Error(`Hoover Valley has no route for APK action ID ${actionId}`);
  if (requestCounts.length !== 10) throw new Error('Hoover Valley APK requests must preserve all ten count slots');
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

/** Source-ordered Level 44 waves; abbreviated APK overloads have trailing zero slots. */
export const nevada04CampaignWaves: readonly CampaignWaveDefinition[] = Object.freeze([
  createWave({
    number: 1,
    delayMs: 15_000,
    hitPointMultiplierPercent: 100,
    speedMultiplierPercent: 120,
    spawnPools: [
      createSpawnPool(0, 2_500, [1, 1, 3, 2, 1, 2, 0, 0, 0, 0]),
    ],
  }),
  createWave({
    number: 2,
    delayMs: 15_000,
    hitPointMultiplierPercent: 120,
    speedMultiplierPercent: 120,
    spawnPools: [
      createSpawnPool(3, 2_500, [0, 0, 2, 1, 2, 1, 1, 0, 0, 0]),
    ],
  }),
  createWave({
    number: 3,
    delayMs: 20_000,
    hitPointMultiplierPercent: 130,
    speedMultiplierPercent: 125,
    spawnPools: [
      createSpawnPool(0, 3_500, [0, 0, 2, 3, 1, 1, 0, 0, 0, 0]),
      createSpawnPool(3, 3_500, [0, 0, 2, 1, 2, 1, 0, 0, 0, 0]),
      createSpawnPool(4, 3_500, [0, 0, 3, 3, 2, 1, 0, 0, 0, 0]),
    ],
  }),
  createWave({
    number: 4,
    delayMs: 20_000,
    hitPointMultiplierPercent: 140,
    speedMultiplierPercent: 125,
    spawnPools: [
      createSpawnPool(0, 4_000, [0, 0, 1, 2, 0, 1, 0, 0, 0, 0]),
      createSpawnPool(1, 3_500, [0, 0, 2, 1, 2, 1, 0, 0, 0, 0]),
      createSpawnPool(3, 3_500, [0, 0, 3, 3, 2, 1, 0, 0, 0, 0]),
      createSpawnPool(4, 3_500, [0, 0, 2, 2, 1, 0, 1, 1, 0, 0]),
    ],
  }),
  createWave({
    number: 5,
    delayMs: 20_000,
    hitPointMultiplierPercent: 135,
    speedMultiplierPercent: 130,
    spawnPools: [
      createSpawnPool(0, 3_000, [0, 0, 2, 3, 1, 1, 0, 0, 0, 0]),
      createSpawnPool(1, 3_500, [0, 0, 1, 2, 0, 1, 0, 0, 0, 0]),
      createSpawnPool(4, 3_250, [0, 0, 2, 1, 2, 1, 0, 1, 0, 0]),
      createSpawnPool(3, 3_000, [0, 0, 3, 3, 2, 1, 0, 0, 0, 0]),
    ],
  }),
  createWave({
    number: 6,
    delayMs: 20_000,
    hitPointMultiplierPercent: 145,
    speedMultiplierPercent: 135,
    spawnPools: [
      createSpawnPool(0, 3_000, [0, 1, 2, 3, 1, 1, 1, 0, 0, 0]),
      createSpawnPool(1, 3_000, [0, 0, 2, 3, 1, 1, 0, 0, 0, 0]),
      createSpawnPool(3, 3_500, [0, 0, 1, 2, 0, 1, 0, 0, 0, 0]),
      createSpawnPool(4, 3_250, [0, 0, 2, 1, 2, 1, 0, 1, 0, 0]),
      createSpawnPool(5, 3_000, [0, 0, 3, 3, 2, 1, 1, 1, 0, 0]),
    ],
  }),
  createWave({
    number: 7,
    delayMs: 15_000,
    hitPointMultiplierPercent: 155,
    speedMultiplierPercent: 140,
    spawnPools: [
      createSpawnPool(0, 3_000, [0, 1, 2, 3, 2, 1, 1, 0, 0, 0]),
      createSpawnPool(1, 3_000, [0, 0, 3, 3, 1, 1, 0, 0, 0, 0]),
      createSpawnPool(3, 3_500, [0, 0, 2, 3, 0, 1, 1, 1, 0, 0]),
      createSpawnPool(4, 3_250, [0, 0, 3, 2, 2, 1, 0, 0, 0, 0]),
      createSpawnPool(5, 3_000, [0, 0, 3, 4, 2, 2, 1, 0, 0, 0]),
    ],
  }),
  createWave({
    number: 8,
    delayMs: 15_000,
    hitPointMultiplierPercent: 170,
    speedMultiplierPercent: 145,
    spawnPools: [
      createSpawnPool(0, 3_000, [0, 1, 3, 3, 2, 1, 1, 1, 0, 0]),
      createSpawnPool(1, 3_000, [0, 0, 2, 3, 1, 1, 0, 1, 0, 0]),
      createSpawnPool(3, 3_500, [0, 0, 2, 3, 0, 1, 0, 0, 0, 0]),
      createSpawnPool(4, 3_250, [0, 0, 3, 2, 2, 1, 1, 1, 0, 0]),
      createSpawnPool(5, 3_000, [0, 0, 3, 3, 2, 2, 1, 0, 0, 0]),
    ],
  }),
  createWave({
    number: 9,
    delayMs: 25_000,
    hitPointMultiplierPercent: 155,
    speedMultiplierPercent: 135,
    spawnPools: [
      createSpawnPool(1, 3_000, [0, 0, 2, 0, 0, 0, 0, 0, 1, 0]),
      createSpawnPool(4, 3_000, [0, 0, 0, 0, 5, 0, 0, 2, 0, 0]),
    ],
  }),
]);

export const nevada04CampaignSpawnRequestCount = nevada04CampaignWaves.reduce(
  (count, wave) => count + wave.spawnPools.length,
  0,
);
