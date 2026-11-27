import assert from 'node:assert/strict';
import test from 'node:test';
import map from '../src/content/nevada-03.json';
import { createNevada03GamblerDefinition, nevada03GamblerPrizeTypes } from '../src/content/nevada-03-gambler';
import {
  nevada03BonusCratePool,
  nevada03CampaignAwesomeEnemyTypeThreshold,
  nevada03BaseEnemy,
  nevada03EnemyByType,
  nevada03LevelParameters,
  nevada03LevelParametersRaw,
  nevada03MaxUpgrades,
  nevada03PreviewWave,
} from '../src/content/nevada-03-campaign-rules';
import { nevada03CampaignSpawnRequestCount, nevada03CampaignWaves } from '../src/content/nevada-03-campaign-waves';
import { nevada03CampaignUnitPool } from '../src/content/nevada-03-unit-pool';
import { nevada03Dynamite } from '../src/content/nevada-03-dynamite';
import { nevada03SpawnPointIdByActionId } from '../src/content/nevada-03-routes';
import { createNevada03MapScene } from '../src/content/nevada-03-scene';
import { createNevada03MapUnitsFromSnapshot } from '../src/content/nevada-03-units';
import { createActiveGunslinger } from '../src/content/new-mexico-unit-entities';
import type { CampaignWaveDefinition, ScenarioContent, ScenarioUnit } from '../src/game';
import { createGame } from '../src/game';

interface ExpectedPool {
  actionId: number;
  intervalMs: number;
  counts: readonly number[];
  bossCount?: number;
  docCount?: number;
}

interface ExpectedWave {
  delayMs: number;
  hitPointMultiplierPercent: number;
  speedMultiplierPercent: number;
  pools: readonly ExpectedPool[];
}

// Independent transcription of the APK's Level 43 newWave/addToWave calls.
const expectedWaveRows: readonly ExpectedWave[] = [
  { delayMs: 15_000, hitPointMultiplierPercent: 125, speedMultiplierPercent: 125, pools: [
    { actionId: 1, intervalMs: 2_000, counts: [1, 2, 3, 5, 3, 1, 0, 0] },
  ] },
  { delayMs: 15_000, hitPointMultiplierPercent: 125, speedMultiplierPercent: 125, pools: [
    { actionId: 2, intervalMs: 3_000, counts: [0, 2, 0, 4, 3, 2, 0, 0] },
    { actionId: 3, intervalMs: 3_000, counts: [1, 0, 3, 0, 3, 2, 1, 0] },
  ] },
  { delayMs: 15_000, hitPointMultiplierPercent: 140, speedMultiplierPercent: 130, pools: [
    { actionId: 0, intervalMs: 3_000, counts: [1, 2, 3, 4, 1, 1, 1, 0] },
    { actionId: 2, intervalMs: 3_000, counts: [1, 2, 3, 4, 1, 1, 1, 0] },
  ] },
  { delayMs: 15_000, hitPointMultiplierPercent: 130, speedMultiplierPercent: 135, pools: [
    { actionId: 0, intervalMs: 3_500, counts: [2, 1, 2, 1, 1, 1, 2, 0] },
    { actionId: 1, intervalMs: 3_500, counts: [2, 2, 3, 1, 1, 1, 1, 0] },
    { actionId: 2, intervalMs: 3_500, counts: [2, 2, 3, 1, 1, 1, 1, 1] },
    { actionId: 3, intervalMs: 3_500, counts: [2, 1, 2, 1, 1, 2, 1, 0] },
  ] },
  { delayMs: 15_000, hitPointMultiplierPercent: 180, speedMultiplierPercent: 140, pools: [
    { actionId: 0, intervalMs: 3_000, counts: [0, 0, 1, 2, 4, 1, 2, 0] },
    { actionId: 1, intervalMs: 3_000, counts: [0, 0, 1, 2, 4, 1, 1, 1] },
    { actionId: 2, intervalMs: 3_000, counts: [0, 0, 1, 2, 3, 1, 1, 1] },
    { actionId: 3, intervalMs: 3_000, counts: [0, 0, 1, 2, 3, 2, 2, 1] },
  ] },
  { delayMs: 20_000, hitPointMultiplierPercent: 160, speedMultiplierPercent: 140, pools: [
    { actionId: 1, intervalMs: 3_000, counts: [0, 0, 0, 0, 0, 0, 0, 0], bossCount: 1 },
    { actionId: 2, intervalMs: 3_000, counts: [0, 0, 0, 0, 0, 0, 0, 2] },
    { actionId: 3, intervalMs: 3_000, counts: [0, 0, 0, 0, 3, 1, 0, 0] },
  ] },
];

function expectedWaveShapes() {
  return expectedWaveRows.map(({ delayMs, hitPointMultiplierPercent, speedMultiplierPercent, pools }, index) => ({
    number: index + 1,
    delayMs,
    hitPointMultiplierPercent,
    speedMultiplierPercent,
    spawnPools: pools.map(({ actionId, intervalMs, counts, bossCount = 0, docCount = 0 }) => (
      [({ 0: 0, 1: 1, 2: 2, 3: 3 } as const)[actionId as 0 | 1 | 2 | 3], intervalMs, [...counts, bossCount, docCount]] as const
    )),
  }));
}

const emptyUnlockSnapshot = Object.freeze({ grandpa: false, sniper: false, pyromaniac: false, salesman: false });

function createRulesScenario(
  id: string,
  waves: readonly CampaignWaveDefinition[] = nevada03CampaignWaves,
  units: readonly ScenarioUnit[] = createNevada03MapUnitsFromSnapshot(emptyUnlockSnapshot),
  unlocks = emptyUnlockSnapshot,
): ScenarioContent {
  return {
    id,
    formalSettlementSupported: true,
    title: { en: 'Reno rules check', zh: '雷诺规则检查' },
    map: createNevada03MapScene(),
    originalTileGrid: map.originalTileGrid,
    units,
    maxUpgrades: nevada03MaxUpgrades,
    previewWave: nevada03PreviewWave,
    campaignWaveCount: waves.length,
    campaignWaves: waves,
    campaignUnitPool: nevada03CampaignUnitPool,
    campaignBonusCratePool: nevada03BonusCratePool,
    campaignAwesomeEnemyTypeThreshold: nevada03CampaignAwesomeEnemyTypeThreshold,
    campaignEnemy: nevada03BaseEnemy,
    campaignEnemyByType: nevada03EnemyByType,
    dynamite: nevada03Dynamite,
    gambler: createNevada03GamblerDefinition(unlocks),
  };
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

test('Reno level row, difficulty, crate, upgrade and confirmed message fields match the APK data', () => {
  assert.deepEqual(nevada03LevelParametersRaw, [
    50, 25, 999, 25_000, 3, 30_000, 5, 15, 65, 85, 105, 89_000,
  ]);
  assert.deepEqual(nevada03LevelParameters, {
    initialCash: 50,
    initialLives: 25,
    maxChests: 999,
    chestIntervalMs: 25_000,
    maxUpgrades: 3,
    reservedParameter5: 30_000,
    awesomeMessageUnit: 5,
    maxChestsPlayfield: 15,
    enemyHitPointMultiplierPercentByDifficulty: { easy: 65, medium: 85, hard: 105 },
    gamblerCooldownMs: 89_000,
  });
  assert.deepEqual(nevada03PreviewWave.enemyHitPointMultiplierPercentByDifficulty, {
    easy: 65, medium: 85, hard: 105,
  });
  assert.equal(nevada03PreviewWave.initialCash, 50);
  assert.equal(nevada03PreviewWave.initialLives, 25);
  assert.equal(nevada03MaxUpgrades, 3);
  assert.equal(nevada03CampaignAwesomeEnemyTypeThreshold, 5);
  assert.deepEqual(nevada03BonusCratePool, {
    totalCount: 999, intervalMs: 25_000, simultaneousLimit: 15, rewardTypeCount: 7,
  });
});

test('Reno preserves all six APK waves, 16 action rows and ten-slot request vectors', () => {
  assert.deepEqual(nevada03SpawnPointIdByActionId, { 0: 0, 1: 1, 2: 2, 3: 3 });
  assert.deepEqual(nevada03CampaignWaves.map(waveShape), expectedWaveShapes());
  assert.equal(nevada03CampaignWaves.length, 6);
  assert.equal(nevada03CampaignSpawnRequestCount, 16);
  assert.ok(nevada03CampaignWaves.every(({ spawnPools }) => spawnPools.every(({ requests }) => requests.length === 10)));
  assert.ok(nevada03CampaignWaves.every(({ spawnPools }) => spawnPools.every(({ requests }) => requests[9] === 0)),
    'Reno does not request a Doc in any wave');
  assert.deepEqual(nevada03CampaignWaves[5]?.spawnPools[0]?.requests,
    [0, 0, 0, 0, 0, 0, 0, 0, 1, 0], 'Wave 6 keeps the Boss in request slot 9/index 8');
});

test('Reno GameSession starts with its source economy and dispatches a Wave 1 enemy from the mapped route', async () => {
  const scenario = createRulesScenario('reno-rule-session');
  const session = await createGame({ scenarios: { [scenario.id]: scenario } }).open({
    scenarioId: scenario.id,
    mode: 'free',
    difficulty: 'medium',
    randomSeed: 43_001,
  });

  try {
    let view = session.observe();
    assert.equal(view.wave?.number, 1);
    assert.equal(view.wave?.totalWaves, 6);
    assert.equal(view.wave?.cash, 50);
    assert.equal(view.wave?.lives, 25);
    assert.equal(view.wave?.maxLives, 25);
    assert.deepEqual(view.bonusCratePool && {
      remainingCount: view.bonusCratePool.remainingCount,
      remainingMs: view.bonusCratePool.remainingMs,
    }, { remainingCount: 999, remainingMs: 25_000 });
    assert.equal(view.units.find(({ type }) => type === 'gambler')?.gambler?.nextStake, 50);

    let firstSpawn: Extract<(typeof view.events)[number], { type: 'enemy-group-spawned' }> | undefined;
    for (let frame = 0; frame < 300 && firstSpawn === undefined; frame += 1) {
      view = session.advance({ deltaMs: 100 });
      firstSpawn = view.events.find((event) => event.type === 'enemy-group-spawned');
    }
    assert.ok(firstSpawn, 'the first source request creates an enemy group in a short session');
    assert.equal(firstSpawn.spawnPointId, nevada03SpawnPointIdByActionId[1]);
    assert.ok([2, 3, 4, 5, 6, 7].includes(firstSpawn.requestType));
    assert.ok(firstSpawn.enemyIds.length > 0);
  } finally {
    session.close();
  }
});

test('Reno Wave 6 dispatches its Boss from APK action 1 into the corresponding route', async () => {
  const sourceWave = nevada03CampaignWaves[5]!;
  const bossPool = sourceWave.spawnPools.find(({ requests }) => requests[8] === 1);
  assert.ok(bossPool);
  const bossWave = { ...sourceWave, number: 1, delayMs: 0, spawnPools: [bossPool] };
  const scenario = createRulesScenario('reno-boss-session', [bossWave]);
  const session = await createGame({ scenarios: { [scenario.id]: scenario } }).open({
    scenarioId: scenario.id,
    mode: 'free',
    difficulty: 'medium',
    randomSeed: 43_006,
  });

  try {
    let view = session.observe();
    assert.equal(view.wave?.spawnIndicators?.find(({ spawnPointId }) => spawnPointId === bossPool.spawnPointId)?.boss, true);
    for (let frame = 0; frame < 20 && !view.enemies.some(({ type }) => type === 7); frame += 1) {
      view = session.advance({ deltaMs: 100 });
    }
    const boss = view.enemies.find(({ type }) => type === 7);
    assert.ok(boss);
    assert.equal(boss.asset, 'boss');
    assert.ok(view.events.some((event) => event.type === 'enemy-group-spawned'
      && event.spawnPointId === nevada03SpawnPointIdByActionId[1]
      && event.requestType === 7));
  } finally {
    session.close();
  }
});

test('Reno Gambler uses the Level 43 cooldown, eligible prizes and an actual casino interaction', async () => {
  const gambler = createNevada03GamblerDefinition(emptyUnlockSnapshot);
  assert.deepEqual(gambler.unlockedPrizeUnitTypes, [1, 2, 3, 4, 5, 6, 35]);
  assert.equal(gambler.cooldownMs, 89_000);
  assert.deepEqual(Object.keys(gambler.prizeTemplates ?? {}).map(Number), gambler.unlockedPrizeUnitTypes);
  assert.equal(createNevada03GamblerDefinition({ ...emptyUnlockSnapshot, salesman: true })
    .unlockedPrizeUnitTypes.includes(36), true);
  assert.deepEqual(nevada03GamblerPrizeTypes, [1, 2, 3, 4, 5, 6, 35, 36]);

  const scenario = createRulesScenario('reno-gambler-session', undefined, undefined, emptyUnlockSnapshot);
  const session = await createGame({ scenarios: { [scenario.id]: scenario } }).open({
    scenarioId: scenario.id,
    mode: 'free',
    difficulty: 'medium',
    randomSeed: 43_009,
  });

  try {
    const gamblerUnit = session.observe().units.find(({ type }) => type === 'gambler');
    assert.ok(gamblerUnit?.gambler);
    assert.equal(session.submitIntent({
      type: 'select-at', x: gamblerUnit.cell.x + 0.5, y: gamblerUnit.cell.y + 0.5,
    }), true);
    session.advance({ deltaMs: 0 });
    assert.equal(session.submitIntent({ type: 'play-gambler', unitId: gamblerUnit.id, commandId: 'reno-gambler-1' }), true);
    const view = session.advance({ deltaMs: 100 });
    assert.ok(view.events.some((event) => event.type === 'gambler-round-played' && event.unitId === gamblerUnit.id));
    assert.equal(view.units.find(({ id }) => id === gamblerUnit.id)?.gambler?.cooldownRemainingMs, 89_000);
  } finally {
    session.close();
  }
});

test('Reno GameSession enforces the three-level upgrade cap', async () => {
  const active = createActiveGunslinger({ x: 11, y: 12 }, 43_050);
  assert.ok(active.weapon);
  const fourUpgradeRows = Array.from({ length: 4 }, () => ({
    price: 10,
    movementSpeedFinePer100Ms: active.movementSpeedFinePer100Ms,
    weapon: { ...active.weapon! },
  }));
  const scenario = createRulesScenario('reno-upgrade-cap-session', nevada03CampaignWaves, [
    ...createNevada03MapUnitsFromSnapshot(emptyUnlockSnapshot),
    { ...active, upgradeLevels: fourUpgradeRows },
  ]);
  const session = await createGame({ scenarios: { [scenario.id]: scenario } }).open({
    scenarioId: scenario.id,
    mode: 'free',
    difficulty: 'easy',
    randomSeed: 43_050,
  });

  try {
    assert.equal(session.submitIntent({ type: 'select-at', x: 11.5, y: 12.5 }), true);
    let view = session.advance({ deltaMs: 0 });
    for (let level = 1; level <= 3; level += 1) {
      assert.equal(session.submitIntent({
        type: 'upgrade-unit', unitId: active.id, commandId: `reno-upgrade-${level}`,
      }), true);
      view = session.advance({ deltaMs: 0 });
      assert.equal(view.units.find(({ id }) => id === active.id)?.upgradeLevel, level);
    }
    assert.equal(view.units.find(({ id }) => id === active.id)?.nextUpgrade, undefined);
    assert.equal(session.submitIntent({ type: 'upgrade-unit', unitId: active.id, commandId: 'reno-upgrade-4' }), false);
    assert.equal(view.wave?.cash, 20);
  } finally {
    session.close();
  }
});
