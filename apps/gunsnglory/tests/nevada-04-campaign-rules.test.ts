import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceCampaignUnitPool, applyCampaignUnitPoolActions, createCampaignUnitPoolRuntime, queueCampaignUnitForSpawn } from '../src/game/campaign-unit-pool';
import { nevada04CampaignSpawnRequestCount, nevada04CampaignWaves } from '../src/content/nevada-04-campaign-waves';
import {
  nevada04BonusCratePool,
  nevada04CampaignAwesomeEnemyTypeThreshold,
  nevada04BaseEnemy,
  nevada04EnemyByType,
  nevada04LevelParameters,
  nevada04LevelParametersRaw,
  nevada04MaxUpgrades,
  nevada04PreviewWave,
} from '../src/content/nevada-04-campaign-rules';
import { nevada04CampaignUnitPool } from '../src/content/nevada-04-unit-pool';
import { nevada04RouteDefinitions, nevada04SpawnPointIdByActionId } from '../src/content/nevada-04-routes';
import { createNevada04MapScene } from '../src/content/nevada-04-scene';
import { createNevada04MapUnits } from '../src/content/nevada-04-units';
import type { CampaignWaveDefinition, ScenarioContent } from '../src/game';
import { createGame } from '../src/game';

interface ExpectedWave {
  delayMs: number;
  hitPointMultiplierPercent: number;
  speedMultiplierPercent: number;
  pools: readonly (readonly [actionId: number, intervalMs: number, requests: readonly number[]])[];
}

// Independent transcription of the APK GameDesignWaves i == 0x2c calls.
const expectedWaveRows: readonly ExpectedWave[] = [
  { delayMs: 15_000, hitPointMultiplierPercent: 100, speedMultiplierPercent: 120, pools: [
    [0, 2_500, [1, 1, 3, 2, 1, 2, 0, 0, 0, 0]],
  ] },
  { delayMs: 15_000, hitPointMultiplierPercent: 120, speedMultiplierPercent: 120, pools: [
    [3, 2_500, [0, 0, 2, 1, 2, 1, 1, 0, 0, 0]],
  ] },
  { delayMs: 20_000, hitPointMultiplierPercent: 130, speedMultiplierPercent: 125, pools: [
    [0, 3_500, [0, 0, 2, 3, 1, 1, 0, 0, 0, 0]],
    [3, 3_500, [0, 0, 2, 1, 2, 1, 0, 0, 0, 0]],
    [4, 3_500, [0, 0, 3, 3, 2, 1, 0, 0, 0, 0]],
  ] },
  { delayMs: 20_000, hitPointMultiplierPercent: 140, speedMultiplierPercent: 125, pools: [
    [0, 4_000, [0, 0, 1, 2, 0, 1, 0, 0, 0, 0]],
    [1, 3_500, [0, 0, 2, 1, 2, 1, 0, 0, 0, 0]],
    [3, 3_500, [0, 0, 3, 3, 2, 1, 0, 0, 0, 0]],
    [4, 3_500, [0, 0, 2, 2, 1, 0, 1, 1, 0, 0]],
  ] },
  { delayMs: 20_000, hitPointMultiplierPercent: 135, speedMultiplierPercent: 130, pools: [
    [0, 3_000, [0, 0, 2, 3, 1, 1, 0, 0, 0, 0]],
    [1, 3_500, [0, 0, 1, 2, 0, 1, 0, 0, 0, 0]],
    [4, 3_250, [0, 0, 2, 1, 2, 1, 0, 1, 0, 0]],
    [3, 3_000, [0, 0, 3, 3, 2, 1, 0, 0, 0, 0]],
  ] },
  { delayMs: 20_000, hitPointMultiplierPercent: 145, speedMultiplierPercent: 135, pools: [
    [0, 3_000, [0, 1, 2, 3, 1, 1, 1, 0, 0, 0]],
    [1, 3_000, [0, 0, 2, 3, 1, 1, 0, 0, 0, 0]],
    [3, 3_500, [0, 0, 1, 2, 0, 1, 0, 0, 0, 0]],
    [4, 3_250, [0, 0, 2, 1, 2, 1, 0, 1, 0, 0]],
    [5, 3_000, [0, 0, 3, 3, 2, 1, 1, 1, 0, 0]],
  ] },
  { delayMs: 15_000, hitPointMultiplierPercent: 155, speedMultiplierPercent: 140, pools: [
    [0, 3_000, [0, 1, 2, 3, 2, 1, 1, 0, 0, 0]],
    [1, 3_000, [0, 0, 3, 3, 1, 1, 0, 0, 0, 0]],
    [3, 3_500, [0, 0, 2, 3, 0, 1, 1, 1, 0, 0]],
    [4, 3_250, [0, 0, 3, 2, 2, 1, 0, 0, 0, 0]],
    [5, 3_000, [0, 0, 3, 4, 2, 2, 1, 0, 0, 0]],
  ] },
  { delayMs: 15_000, hitPointMultiplierPercent: 170, speedMultiplierPercent: 145, pools: [
    [0, 3_000, [0, 1, 3, 3, 2, 1, 1, 1, 0, 0]],
    [1, 3_000, [0, 0, 2, 3, 1, 1, 0, 1, 0, 0]],
    [3, 3_500, [0, 0, 2, 3, 0, 1, 0, 0, 0, 0]],
    [4, 3_250, [0, 0, 3, 2, 2, 1, 1, 1, 0, 0]],
    [5, 3_000, [0, 0, 3, 3, 2, 2, 1, 0, 0, 0]],
  ] },
  { delayMs: 25_000, hitPointMultiplierPercent: 155, speedMultiplierPercent: 135, pools: [
    [1, 3_000, [0, 0, 2, 0, 0, 0, 0, 0, 1, 0]],
    [4, 3_000, [0, 0, 0, 0, 5, 0, 0, 2, 0, 0]],
  ] },
];

const expectedActionToSpawnPoint = { 0: 0, 1: 1, 5: 2, 4: 3, 3: 4 } as const;

function expectedWaveShapes() {
  return expectedWaveRows.map(({ delayMs, hitPointMultiplierPercent, speedMultiplierPercent, pools }, index) => ({
    number: index + 1,
    delayMs,
    hitPointMultiplierPercent,
    speedMultiplierPercent,
    spawnPools: pools.map(([actionId, intervalMs, requests]) => (
      [expectedActionToSpawnPoint[actionId as keyof typeof expectedActionToSpawnPoint], intervalMs, [...requests]] as const
    )),
  }));
}

function waveShape(wave: CampaignWaveDefinition) {
  return {
    number: wave.number,
    delayMs: wave.delayMs,
    hitPointMultiplierPercent: wave.hitPointMultiplierPercent,
    speedMultiplierPercent: wave.speedMultiplierPercent,
    spawnPools: wave.spawnPools.map(({ spawnPointId, intervalMs, requests }) => (
      [spawnPointId, intervalMs, requests] as const
    )),
  };
}

function createRulesScenario(id: string): ScenarioContent {
  return {
    id,
    formalSettlementSupported: true,
    title: { en: 'Hoover Valley rules check', zh: '胡佛谷规则检查' },
    map: createNevada04MapScene(),
    originalTileGrid: createNevada04MapScene().originalTileGrid,
    units: createNevada04MapUnits(() => false),
    maxUpgrades: nevada04MaxUpgrades,
    previewWave: nevada04PreviewWave,
    campaignWaveCount: nevada04CampaignWaves.length,
    campaignWaves: nevada04CampaignWaves,
    campaignUnitPool: nevada04CampaignUnitPool,
    campaignBonusCratePool: nevada04BonusCratePool,
    campaignAwesomeEnemyTypeThreshold: nevada04CampaignAwesomeEnemyTypeThreshold,
    campaignEnemy: nevada04BaseEnemy,
    campaignEnemyByType: nevada04EnemyByType,
  };
}

test('Hoover Valley preserves the Level 44 raw parameter row and confirmed field semantics', () => {
  assert.deepEqual(nevada04LevelParametersRaw, [
    130, 25, 999, 25_000, 3, 30_000, 5, 15, 75, 100, 150, 119_000,
  ]);
  assert.deepEqual(nevada04LevelParameters, {
    initialCash: 130,
    initialLives: 25,
    maxChests: 999,
    chestIntervalMs: 25_000,
    maxUpgrades: 3,
    reservedParameter5: 30_000,
    awesomeMessageUnit: 5,
    maxChestsPlayfield: 15,
    enemyHitPointMultiplierPercentByDifficulty: { easy: 75, medium: 100, hard: 150 },
    gamblerCooldownMs: 119_000,
  });
  assert.equal(nevada04MaxUpgrades, 3);
  assert.equal(nevada04CampaignAwesomeEnemyTypeThreshold, 5);
  assert.deepEqual(nevada04BonusCratePool, {
    totalCount: 999, intervalMs: 25_000, simultaneousLimit: 15, rewardTypeCount: 7,
  });
});

test('Hoover Valley transcribes nine waves and all 30 ten-slot request rows', () => {
  assert.deepEqual(nevada04SpawnPointIdByActionId, expectedActionToSpawnPoint);
  assert.deepEqual(nevada04CampaignWaves.map(waveShape), expectedWaveShapes());
  assert.equal(nevada04CampaignWaves.length, 9);
  assert.equal(nevada04CampaignSpawnRequestCount, 30);
  assert.deepEqual(nevada04CampaignWaves.map(({ spawnPools }) => spawnPools.length), [1, 1, 3, 4, 4, 5, 5, 5, 2]);
  assert.ok(nevada04CampaignWaves.every(({ spawnPools }) => spawnPools.every(({ requests }) => requests.length === 10)));
});

test('Hoover Valley unit pool preserves Wave 1 actions and only dispatches through real Fort and Tipi locations', () => {
  assert.deepEqual(nevada04CampaignUnitPool.units.map(({ poolType, unitType, spawnLocationType }) => (
    [poolType, unitType, spawnLocationType]
  )), [
    [3, 'cannon', 2],
    [4, 'indian', 3],
  ]);
  assert.deepEqual(nevada04CampaignUnitPool.spawnLocations.map(({ id, spawnLocationType, cell }) => (
    [id, spawnLocationType, cell.x, cell.y]
  )), [
    ['tipi-1-2', 3, 1, 2],
    ['fort-6-21', 2, 6, 21],
  ]);
  assert.deepEqual(nevada04CampaignUnitPool.actions, [
    { waveNumber: 1, action: 'set', values: [1, 2, 3, 4].map((poolType) => ({ poolType, count: 0 })) },
    { waveNumber: 1, action: 'set-max', values: [1, 2, 3, 4].map((poolType) => ({ poolType, count: 4 })) },
  ]);

  const runtime = createCampaignUnitPoolRuntime(nevada04CampaignUnitPool)!;
  applyCampaignUnitPoolActions(runtime, nevada04CampaignUnitPool, 1);
  assert.deepEqual(runtime.pending.slice(1, 5), [0, 0, 0, 0]);
  assert.deepEqual(runtime.maximum.slice(1, 5), [4, 4, 4, 4]);

  for (const [unitType, poolType, expectedCell] of [
    ['cannon', 3, { x: 6, y: 21 }],
    ['indian', 4, { x: 1, y: 2 }],
  ] as const) {
    const unitRuntime = createCampaignUnitPoolRuntime(nevada04CampaignUnitPool)!;
    applyCampaignUnitPoolActions(unitRuntime, nevada04CampaignUnitPool, 1);
    queueCampaignUnitForSpawn(unitRuntime, nevada04CampaignUnitPool, unitType);
    unitRuntime.remainingMs = 0;
    const random = { nextInt: (bound: number) => (bound === 37 ? poolType : 0) };
    assert.deepEqual(advanceCampaignUnitPool(unitRuntime, nevada04CampaignUnitPool, 1, random, () => false), []);
    assert.equal(unitRuntime.locations.find(({ spawnLocationType }) => spawnLocationType === (poolType - 1))?.poolType, poolType);
    const spawned = advanceCampaignUnitPool(unitRuntime, nevada04CampaignUnitPool, 1_001, random, () => false);
    assert.equal(spawned.length, 1);
    assert.equal(spawned[0]?.unitType, unitType);
    assert.deepEqual(spawned[0]?.cell, expectedCell);
  }
});

test('Hoover Valley GameSession starts with source economy and spawns Wave 1 from APK action 0', async () => {
  const scenario = createRulesScenario('hoover-valley-rule-session');
  const session = await createGame({ scenarios: { [scenario.id]: scenario } }).open({
    scenarioId: scenario.id,
    mode: 'free',
    difficulty: 'medium',
    randomSeed: 44_001,
  });

  try {
    let view = session.observe();
    assert.equal(view.wave?.number, 1);
    assert.equal(view.wave?.totalWaves, 9);
    assert.equal(view.wave?.cash, 130);
    assert.equal(view.wave?.lives, 25);
    assert.equal(view.wave?.maxLives, 25);
    assert.deepEqual(view.bonusCratePool && {
      remainingCount: view.bonusCratePool.remainingCount,
      remainingMs: view.bonusCratePool.remainingMs,
    }, { remainingCount: 999, remainingMs: 25_000 });

    let firstSpawn: Extract<(typeof view.events)[number], { type: 'enemy-group-spawned' }> | undefined;
    for (let frame = 0; frame < 500 && firstSpawn === undefined; frame += 1) {
      view = session.advance({ deltaMs: 100 });
      firstSpawn = view.events.find((event) => event.type === 'enemy-group-spawned');
    }
    assert.ok(firstSpawn, 'Wave 1 dispatches its first APK request during a short session');
    assert.equal(firstSpawn.spawnPointId, expectedActionToSpawnPoint[0]);
    assert.ok([2, 3, 4, 5, 6, 7].includes(firstSpawn.requestType));
    assert.ok(firstSpawn.enemyIds.length > 0);
  } finally {
    session.close();
  }
});

test('Hoover Valley difficulty multipliers change a real first-wave enemy without changing its request', async () => {
  const scenario = createRulesScenario('hoover-valley-difficulty-session');
  const results: { difficulty: 'easy' | 'medium' | 'hard'; requestType: number; hitPoints: number }[] = [];

  for (const difficulty of ['easy', 'medium', 'hard'] as const) {
    const session = await createGame({ scenarios: { [scenario.id]: scenario } }).open({
      scenarioId: scenario.id,
      mode: 'free',
      difficulty,
      randomSeed: 44_101,
    });

    try {
      let view = session.observe();
      let firstSpawn: Extract<(typeof view.events)[number], { type: 'enemy-group-spawned' }> | undefined;
      for (let frame = 0; frame < 500 && firstSpawn === undefined; frame += 1) {
        view = session.advance({ deltaMs: 100 });
        firstSpawn = view.events.find((event) => event.type === 'enemy-group-spawned');
      }
      assert.ok(firstSpawn);
      const enemy = view.enemies.find(({ id }) => firstSpawn!.enemyIds.includes(id));
      assert.ok(enemy);
      results.push({ difficulty, requestType: firstSpawn.requestType, hitPoints: enemy.maxHitPoints });
    } finally {
      session.close();
    }
  }

  assert.equal(new Set(results.map(({ requestType }) => requestType)).size, 1);
  assert.ok(results[0]!.hitPoints < results[1]!.hitPoints);
  assert.ok(results[1]!.hitPoints < results[2]!.hitPoints);
});

test('Hoover Valley final-wave Boss count remains in slot nine and spawns as a Boss', async () => {
  const sourceWave = nevada04CampaignWaves[8]!;
  const sourceBossPool = sourceWave.spawnPools[0]!;
  assert.equal(sourceBossPool.requests[8], 1);
  assert.equal(sourceBossPool.requests[9], 0);
  const bossWave: CampaignWaveDefinition = {
    ...sourceWave,
    number: 1,
    delayMs: 0,
    spawnPools: [{ ...sourceBossPool, requests: sourceBossPool.requests.map((_, index) => index === 8 ? 1 : 0) }],
  };
  const scenario: ScenarioContent = {
    ...createRulesScenario('hoover-valley-boss-session'),
    campaignWaveCount: 1,
    campaignWaves: [bossWave],
  };
  const session = await createGame({ scenarios: { [scenario.id]: scenario } }).open({
    scenarioId: scenario.id,
    mode: 'free',
    difficulty: 'medium',
    randomSeed: 44_109,
  });

  try {
    let view = session.observe();
    let bossSpawn: Extract<(typeof view.events)[number], { type: 'enemy-group-spawned' }> | undefined;
    for (let frame = 0; frame < 500 && bossSpawn === undefined; frame += 1) {
      view = session.advance({ deltaMs: 100 });
      bossSpawn = view.events.find((event) => event.type === 'enemy-group-spawned');
    }
    assert.ok(bossSpawn);
    assert.equal(bossSpawn.requestType, 7);
    assert.equal(bossSpawn.spawnPointId, expectedActionToSpawnPoint[1]);
    assert.ok(view.enemies.some(({ id, type, asset }) => bossSpawn!.enemyIds.includes(id) && type === 7 && asset === 'boss'));
  } finally {
    session.close();
  }
});
