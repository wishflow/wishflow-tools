import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advanceCampaignUnitPool,
  applyCampaignUnitPoolActions,
  createCampaignUnitPoolRuntime,
  queueCampaignUnitForSpawn,
} from '../src/game/campaign-unit-pool';
import {
  nevada05BonusCratePool,
  nevada05CampaignAwesomeEnemyTypeThreshold,
  nevada05BaseEnemy,
  nevada05EnemyByType,
  nevada05LevelParameters,
  nevada05LevelParametersRaw,
  nevada05MaxUpgrades,
  nevada05PreviewWave,
} from '../src/content/nevada-05-campaign-rules';
import {
  nevada05CampaignSpawnRequestCount,
  nevada05CampaignWaves,
} from '../src/content/nevada-05-campaign-waves';
import { nevada05CampaignUnitPool } from '../src/content/nevada-05-unit-pool';
import { nevada05CampaignSpawnLocations } from '../src/content/nevada-05-spawn-locations';
import { nevada05RouteDefinitions, nevada05SpawnPointIdByActionId } from '../src/content/nevada-05-routes';
import map from '../src/content/nevada-05.json';
import { createNevada05MapScene } from '../src/content/nevada-05-scene';
import { createNevada05MapUnits } from '../src/content/nevada-05-units';
import type { CampaignWaveDefinition, ScenarioContent } from '../src/game';
import { createGame } from '../src/game';

interface ExpectedWave {
  delayMs: number;
  hitPointMultiplierPercent: number;
  speedMultiplierPercent: number;
  pools: readonly (readonly [actionId: number, intervalMs: number, requests: readonly number[]])[];
}

// Independent transcription of GameDesignWaves.setWaves(i == 45).
const expectedWaveRows: readonly ExpectedWave[] = [
  { delayMs: 15_000, hitPointMultiplierPercent: 115, speedMultiplierPercent: 120, pools: [
    [0, 2_500, [2, 3, 4, 5, 3, 2, 0, 0, 0, 0]],
  ] },
  { delayMs: 15_000, hitPointMultiplierPercent: 120, speedMultiplierPercent: 125, pools: [
    [0, 3_000, [2, 3, 3, 3, 3, 2, 1, 0, 0, 0]],
    [2, 3_000, [0, 2, 3, 4, 3, 2, 0, 0, 0, 0]],
  ] },
  { delayMs: 15_000, hitPointMultiplierPercent: 125, speedMultiplierPercent: 130, pools: [
    [0, 3_000, [2, 3, 4, 5, 3, 2, 0, 0, 0, 0]],
    [2, 3_000, [2, 3, 4, 5, 3, 2, 1, 0, 0, 0]],
    [1, 3_000, [0, 2, 3, 4, 3, 1, 0, 0, 0, 0]],
  ] },
  { delayMs: 15_000, hitPointMultiplierPercent: 135, speedMultiplierPercent: 135, pools: [
    [0, 3_000, [2, 3, 4, 5, 3, 2, 1, 0, 0, 0]],
    [1, 3_000, [2, 3, 4, 5, 3, 2, 1, 0, 0, 0]],
    [2, 3_000, [2, 3, 4, 5, 3, 2, 1, 1, 0, 0]],
    [3, 3_000, [0, 2, 3, 4, 3, 2, 1, 0, 0, 0]],
  ] },
  { delayMs: 15_000, hitPointMultiplierPercent: 145, speedMultiplierPercent: 130, pools: [
    [0, 3_000, [2, 3, 4, 5, 3, 2, 2, 0, 0, 0]],
    [1, 3_000, [2, 3, 4, 5, 3, 2, 1, 1, 0, 0]],
    [2, 3_000, [2, 3, 4, 5, 3, 2, 1, 1, 0, 0]],
    [3, 3_000, [2, 3, 4, 5, 3, 2, 2, 0, 0, 0]],
  ] },
  { delayMs: 15_000, hitPointMultiplierPercent: 145, speedMultiplierPercent: 135, pools: [
    [0, 3_000, [2, 3, 4, 5, 3, 2, 2, 1, 0, 0]],
    [1, 3_000, [2, 3, 4, 5, 3, 2, 2, 0, 0, 0]],
    [2, 3_000, [2, 3, 4, 5, 3, 2, 2, 0, 0, 0]],
    [3, 3_000, [2, 3, 4, 5, 3, 2, 2, 1, 0, 0]],
  ] },
  { delayMs: 15_000, hitPointMultiplierPercent: 165, speedMultiplierPercent: 140, pools: [
    [0, 3_000, [2, 3, 4, 5, 3, 3, 2, 2, 0, 0]],
    [1, 3_000, [2, 3, 4, 5, 3, 3, 2, 1, 0, 0]],
    [2, 3_000, [2, 3, 4, 5, 3, 3, 2, 1, 0, 0]],
    [3, 3_000, [2, 3, 4, 5, 3, 3, 2, 2, 0, 0]],
  ] },
  { delayMs: 15_000, hitPointMultiplierPercent: 190, speedMultiplierPercent: 125, pools: [
    [1, 3_000, [0, 0, 0, 0, 0, 0, 0, 0, 1, 0]],
    [2, 3_000, [0, 0, 0, 0, 5, 1, 1, 1, 0, 0]],
  ] },
];

const actionToSpawnPoint = { 0: 0, 1: 1, 2: 2, 3: 3 } as const;

function expectedWaveShapes() {
  return expectedWaveRows.map(({ delayMs, hitPointMultiplierPercent, speedMultiplierPercent, pools }, index) => ({
    number: index + 1,
    delayMs,
    hitPointMultiplierPercent,
    speedMultiplierPercent,
    spawnPools: pools.map(([actionId, intervalMs, requests]) => (
      [actionToSpawnPoint[actionId as keyof typeof actionToSpawnPoint], intervalMs, [...requests]] as const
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
    title: { en: 'Railroad Crossing rules check', zh: '铁路交叉口规则检查' },
    map: createNevada05MapScene(),
    originalTileGrid: map.originalTileGrid,
    units: createNevada05MapUnits(() => true),
    maxUpgrades: nevada05MaxUpgrades,
    previewWave: nevada05PreviewWave,
    campaignWaveCount: nevada05CampaignWaves.length,
    campaignWaves: nevada05CampaignWaves,
    campaignUnitPool: nevada05CampaignUnitPool,
    campaignBonusCratePool: nevada05BonusCratePool,
    campaignAwesomeEnemyTypeThreshold: nevada05CampaignAwesomeEnemyTypeThreshold,
    campaignEnemy: nevada05BaseEnemy,
    campaignEnemyByType: nevada05EnemyByType,
  };
}

test('Railroad Crossing preserves the raw Level 45 parameter row and only names confirmed fields', () => {
  assert.deepEqual(nevada05LevelParametersRaw, [
    350, 25, 999, 25_000, 3, 30_000, 5, 15, 75, 100, 115, 118_000,
  ]);
  assert.deepEqual(nevada05LevelParameters, {
    initialCash: 350,
    initialLives: 25,
    maxChests: 999,
    chestIntervalMs: 25_000,
    maxUpgrades: 3,
    reservedParameter5: 30_000,
    awesomeMessageUnit: 5,
    maxChestsPlayfield: 15,
    enemyHitPointMultiplierPercentByDifficulty: { easy: 75, medium: 100, hard: 115 },
    gamblerCooldownMs: 118_000,
  });
  assert.equal(nevada05MaxUpgrades, 3);
  assert.equal(nevada05CampaignAwesomeEnemyTypeThreshold, 5);
  assert.deepEqual(nevada05BonusCratePool, {
    totalCount: 999, intervalMs: 25_000, simultaneousLimit: 15, rewardTypeCount: 7,
  });
  assert.deepEqual(nevada05BaseEnemy, {
    hitPoints: 18,
    cashReward: 1,
    penetration: { light: 100, fire: 50, heavy: 25, poison: 75 },
  });
});

test('Railroad Crossing transcribes all eight waves and 24 ten-slot APK request pools', () => {
  assert.deepEqual(nevada05SpawnPointIdByActionId, actionToSpawnPoint);
  assert.deepEqual(nevada05CampaignWaves.map(waveShape), expectedWaveShapes());
  assert.equal(nevada05CampaignWaves.length, 8);
  assert.equal(nevada05CampaignSpawnRequestCount, 24);
  assert.deepEqual(nevada05CampaignWaves.map(({ spawnPools }) => spawnPools.length), [1, 2, 3, 4, 4, 4, 4, 2]);
  assert.ok(nevada05CampaignWaves.every(({ spawnPools }) => (
    spawnPools.every(({ requests }) => requests.length === 10)
  )));
});

test('Railroad Crossing keeps player pool templates, buildings, and Wave 1 SET/MAX actions separate from enemies', () => {
  assert.equal(nevada05CampaignUnitPool.intervalMs, 15_000);
  assert.deepEqual(nevada05CampaignUnitPool.units.map(({ poolType, unitType, spawnLocationType }) => (
    [poolType, unitType, spawnLocationType]
  )), [
    [1, 'gunslinger', 1],
    [2, 'mexican', 1],
    [3, 'cannon', 2],
    [4, 'indian', 3],
  ]);
  assert.deepEqual(nevada05CampaignUnitPool.spawnLocations.map(({ id, spawnLocationType, cell }) => (
    [id, spawnLocationType, cell.x, cell.y]
  )), [
    ['tipi-1-2', 3, 1, 2],
    ['fort-29-2', 2, 29, 2],
    ['saloon-30-21', 1, 30, 21],
  ]);
  assert.deepEqual(nevada05CampaignSpawnLocations, nevada05CampaignUnitPool.spawnLocations);
  assert.deepEqual(nevada05CampaignUnitPool.actions, [
    { waveNumber: 1, action: 'set', values: [1, 2, 3, 4].map((poolType) => ({ poolType, count: 0 })) },
    { waveNumber: 1, action: 'set-max', values: [1, 2, 3, 4].map((poolType) => ({ poolType, count: 4 })) },
  ]);

  const runtime = createCampaignUnitPoolRuntime(nevada05CampaignUnitPool)!;
  applyCampaignUnitPoolActions(runtime, nevada05CampaignUnitPool, 1);
  assert.deepEqual(runtime.pending.slice(1, 5), [0, 0, 0, 0]);
  assert.deepEqual(runtime.maximum.slice(1, 5), [4, 4, 4, 4]);

  for (const [unitType, poolType, expectedCell] of [
    ['gunslinger', 1, { x: 30, y: 21 }],
    ['mexican', 2, { x: 30, y: 21 }],
    ['cannon', 3, { x: 29, y: 2 }],
    ['indian', 4, { x: 1, y: 2 }],
  ] as const) {
    const unitRuntime = createCampaignUnitPoolRuntime(nevada05CampaignUnitPool)!;
    applyCampaignUnitPoolActions(unitRuntime, nevada05CampaignUnitPool, 1);
    queueCampaignUnitForSpawn(unitRuntime, nevada05CampaignUnitPool, unitType);
    unitRuntime.remainingMs = 0;
    const random = { nextInt: (bound: number) => (bound === 37 ? poolType : 0) };
    assert.deepEqual(advanceCampaignUnitPool(unitRuntime, nevada05CampaignUnitPool, 1, random, () => false), []);
    const spawned = advanceCampaignUnitPool(unitRuntime, nevada05CampaignUnitPool, 1_001, random, () => false);
    assert.equal(spawned.length, 1);
    assert.equal(spawned[0]?.unitType, unitType);
    assert.deepEqual(spawned[0]?.cell, expectedCell);
  }
});

test('Railroad Crossing rule fixture starts with APK economy and dispatches a Wave 1 request', async () => {
  const scenario = createRulesScenario('railroad-crossing-rule-session');
  const session = await createGame({ scenarios: { [scenario.id]: scenario } }).open({
    scenarioId: scenario.id,
    mode: 'free',
    difficulty: 'medium',
    randomSeed: 45_001,
  });
  try {
    let view = session.observe();
    assert.equal(view.wave?.number, 1);
    assert.equal(view.wave?.totalWaves, 8);
    assert.equal(view.wave?.cash, 350);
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
    assert.ok(firstSpawn, 'Wave 1 emits an APK request during a short rules session');
    assert.equal(firstSpawn.spawnPointId, actionToSpawnPoint[0]);
    assert.ok([2, 3, 4, 5, 6].includes(firstSpawn.requestType));
    assert.ok(firstSpawn.enemyIds.length > 0);
  } finally {
    session.close();
  }
});

test('Railroad Crossing difficulty percentages affect first-wave enemy HP', async () => {
  const scenario = createRulesScenario('railroad-crossing-difficulty-check');
  const results: { difficulty: 'easy' | 'medium' | 'hard'; requestType: number; hitPoints: number }[] = [];

  for (const difficulty of ['easy', 'medium', 'hard'] as const) {
    const session = await createGame({ scenarios: { [scenario.id]: scenario } }).open({
      scenarioId: scenario.id,
      mode: 'free',
      difficulty,
      randomSeed: 45_101,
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
