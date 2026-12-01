import assert from 'node:assert/strict';
import test from 'node:test';
import { createBrowserGame, getBrowserScenarioContentVersion } from '../src/bootstrap/browser';
import {
  fortKaboomCampaignEnemy,
  fortKaboomCampaignEnemyByType,
  fortKaboomContent,
  fortKaboomPreviewRedirects,
  fortKaboomPreviewWave,
  fortKaboomRouteDefinitions,
  fortKaboomSpawnPoints,
} from '../src/content/fort-kaboom';
import {
  fortKaboomLevelThreeContent,
  officialCampaignStages,
} from '../src/content/official-campaign';
import { fortKaboomCampaignWaves } from '../src/content/fort-kaboom-waves';

test('formal Fort Kaboom uses the researched level setup and every active enemy design', () => {
  assert.equal(fortKaboomLevelThreeContent.id, 'campaign-new-mexico-03');
  assert.equal(fortKaboomLevelThreeContent.contentVersion, 'gng-free-1.8.6-new-mexico-03-formal-v1');
  assert.equal(fortKaboomLevelThreeContent.formalSettlementSupported, true);
  assert.equal(fortKaboomLevelThreeContent.maxUpgrades, 0);
  assert.equal(fortKaboomLevelThreeContent.campaignWaveCount, 10);
  assert.deepEqual(fortKaboomLevelThreeContent.campaignWaves, fortKaboomCampaignWaves);
  assert.deepEqual(fortKaboomLevelThreeContent.previewWave, fortKaboomPreviewWave);
  assert.equal(fortKaboomLevelThreeContent.campaignUnitPool, fortKaboomContent.campaignUnitPool);
  assert.equal(fortKaboomLevelThreeContent.campaignBonusCratePool, fortKaboomContent.campaignBonusCratePool);

  assert.equal(fortKaboomPreviewWave.initialCash, 300);
  assert.equal(fortKaboomPreviewWave.initialLives, 50);
  assert.deepEqual(fortKaboomPreviewWave.enemyHitPointMultiplierPercentByDifficulty, {
    easy: 75,
    medium: 150,
    hard: 188,
  });
  assert.deepEqual(fortKaboomCampaignEnemy, {
    hitPoints: 18,
    cashReward: 1,
    penetration: { light: 100, fire: 50, heavy: 25, poison: 75 },
  });
  assert.deepEqual(fortKaboomCampaignEnemyByType, {
    3: { hitPoints: 60, cashReward: 2, penetration: { light: 100, fire: 50, heavy: 25, poison: 75 }, turningDurationMs: 100 },
    4: { hitPoints: 200, cashReward: 10, penetration: { light: 50, fire: 100, heavy: 66, poison: 100 }, turningDurationMs: 200 },
    5: { hitPoints: 300, cashReward: 15, penetration: { light: 50, fire: 100, heavy: 66, poison: 100 }, turningDurationMs: 100 },
    8: { hitPoints: 200, cashReward: 0, penetration: { light: 100, fire: 100, heavy: 100, poison: 100 }, turningDurationMs: 100 },
  });
});

test('formal Fort Kaboom route redirects retain all seven TDM branches', () => {
  assert.equal(fortKaboomPreviewWave.spawn.cell.x, fortKaboomSpawnPoints[0]!.cell.x);
  assert.equal(fortKaboomPreviewWave.spawn.cell.y, fortKaboomSpawnPoints[0]!.cell.y);
  assert.deepEqual(fortKaboomPreviewWave.additionalSpawns, fortKaboomSpawnPoints.slice(1));
  assert.deepEqual(fortKaboomPreviewWave.routes, fortKaboomRouteDefinitions);

  const redirectByCell = new Map(fortKaboomPreviewRedirects.map(({ cell, directions }) => [
    `${cell.x},${cell.y}`,
    directions,
  ]));
  assert.equal(redirectByCell.size, fortKaboomPreviewRedirects.length, 'merged redirects contain one entry per TDM cell');
  for (const route of fortKaboomRouteDefinitions) {
    for (const redirect of route.redirects) {
      const directions = redirectByCell.get(`${redirect.cell.x},${redirect.cell.y}`);
      assert.ok(directions, `redirect at ${redirect.cell.x},${redirect.cell.y} is present`);
      for (const direction of redirect.directions) assert.ok(directions.includes(direction));
    }
  }
  assert.deepEqual(redirectByCell.get('9,3'), ['north', 'east']);
  assert.deepEqual(fortKaboomPreviewWave.additionalExits, [{ x: 21, y: 15 }]);
});

test('browser registry starts the official ten-wave Fort Kaboom with original setup', async () => {
  assert.equal(getBrowserScenarioContentVersion(fortKaboomLevelThreeContent.id), fortKaboomLevelThreeContent.contentVersion);
  const session = await createBrowserGame().open({
    scenarioId: fortKaboomLevelThreeContent.id,
    mode: 'formal',
    difficulty: 'easy',
    randomSeed: 42,
  });

  try {
    let view = session.observe();
    assert.equal(view.wave?.number, 1);
    assert.equal(view.wave?.totalWaves, 10);
    assert.equal(view.wave?.lives, 50);
    assert.equal(view.wave?.cash, 300);
    assert.equal(view.units.length, 31);
    assert.ok(view.units.every(({ activity }) => activity === 4));
    assert.equal(view.routes?.length, 7);

    for (let frame = 0; frame < 151; frame += 1) view = session.advance({ deltaMs: 100 });
    assert.equal(view.elapsedMs, 15_100);
    assert.ok(view.enemies.length > 0, 'wave one begins spawning after its original delay');
  } finally {
    session.close();
  }
});

test('Fort Kaboom is New Mexico stage three and stays locked until Apache Valley is complete', () => {
  assert.deepEqual(officialCampaignStages.map(({ scenarioId, globalLevel, requiresCompletedScenarioIds }) => ({
    scenarioId,
    globalLevel,
    requiresCompletedScenarioIds,
  })), [
    { scenarioId: 'campaign-new-mexico-01', globalLevel: 1, requiresCompletedScenarioIds: [] },
    { scenarioId: 'campaign-new-mexico-02', globalLevel: 2, requiresCompletedScenarioIds: ['campaign-new-mexico-01'] },
    { scenarioId: 'campaign-new-mexico-03', globalLevel: 3, requiresCompletedScenarioIds: ['campaign-new-mexico-02'] },
    { scenarioId: 'campaign-new-mexico-04', globalLevel: 4, requiresCompletedScenarioIds: ['campaign-new-mexico-03'] },
    { scenarioId: 'campaign-new-mexico-05', globalLevel: 5, requiresCompletedScenarioIds: ['campaign-new-mexico-04'] },
    { scenarioId: 'campaign-new-mexico-06', globalLevel: 6, requiresCompletedScenarioIds: ['campaign-new-mexico-05'] },
    { scenarioId: 'campaign-new-mexico-07', globalLevel: 7, requiresCompletedScenarioIds: ['campaign-new-mexico-06'] },
    { scenarioId: 'campaign-new-mexico-08', globalLevel: 8, requiresCompletedScenarioIds: ['campaign-new-mexico-07'] },
    { scenarioId: 'campaign-new-mexico-09', globalLevel: 9, requiresCompletedScenarioIds: ['campaign-new-mexico-08'] },
    { scenarioId: 'campaign-new-mexico-10', globalLevel: 10, requiresCompletedScenarioIds: ['campaign-new-mexico-09'] },
    { scenarioId: 'campaign-mississippi-11', globalLevel: 11, requiresCompletedScenarioIds: ['campaign-new-mexico-10'] },
    { scenarioId: 'campaign-mississippi-12', globalLevel: 12, requiresCompletedScenarioIds: ['campaign-mississippi-11'] },
    { scenarioId: 'campaign-mississippi-13', globalLevel: 13, requiresCompletedScenarioIds: ['campaign-mississippi-12'] },
    { scenarioId: 'campaign-mississippi-14', globalLevel: 14, requiresCompletedScenarioIds: ['campaign-mississippi-13'] },
    { scenarioId: 'campaign-mississippi-15', globalLevel: 15, requiresCompletedScenarioIds: ['campaign-mississippi-14'] },
    { scenarioId: 'campaign-mississippi-16', globalLevel: 16, requiresCompletedScenarioIds: ['campaign-mississippi-15'] },
    { scenarioId: 'campaign-mississippi-17', globalLevel: 17, requiresCompletedScenarioIds: ['campaign-mississippi-16'] },
    { scenarioId: 'campaign-mississippi-18', globalLevel: 18, requiresCompletedScenarioIds: ['campaign-mississippi-17'] },
    { scenarioId: 'campaign-mississippi-19', globalLevel: 19, requiresCompletedScenarioIds: ['campaign-mississippi-18'] },
    { scenarioId: 'campaign-mississippi-20', globalLevel: 20, requiresCompletedScenarioIds: ['campaign-mississippi-19'] },
    { scenarioId: 'campaign-oregon-01', globalLevel: 21, requiresCompletedScenarioIds: ['campaign-mississippi-20'] },
    { scenarioId: 'campaign-oregon-02', globalLevel: 22, requiresCompletedScenarioIds: ['campaign-oregon-01'] },
    { scenarioId: 'campaign-oregon-03', globalLevel: 23, requiresCompletedScenarioIds: ['campaign-oregon-02'] },
    { scenarioId: 'campaign-oregon-04', globalLevel: 24, requiresCompletedScenarioIds: ['campaign-oregon-03'] },
    { scenarioId: 'campaign-oregon-05', globalLevel: 25, requiresCompletedScenarioIds: ['campaign-oregon-04'] },
    { scenarioId: 'campaign-oregon-06', globalLevel: 26, requiresCompletedScenarioIds: ['campaign-oregon-05'] },
    { scenarioId: 'campaign-oregon-07', globalLevel: 27, requiresCompletedScenarioIds: ['campaign-oregon-06'] },
    { scenarioId: 'campaign-oregon-08', globalLevel: 28, requiresCompletedScenarioIds: ['campaign-oregon-07'] },
    { scenarioId: 'campaign-oregon-09', globalLevel: 29, requiresCompletedScenarioIds: ['campaign-oregon-08'] },
    { scenarioId: 'campaign-oregon-10', globalLevel: 30, requiresCompletedScenarioIds: ['campaign-oregon-09'] },
    { scenarioId: 'campaign-oregon-11', globalLevel: 31, requiresCompletedScenarioIds: ['campaign-oregon-10'] },
    { scenarioId: 'campaign-dakota-02', globalLevel: 32, requiresCompletedScenarioIds: ['campaign-oregon-11'] },
    { scenarioId: 'campaign-dakota-03', globalLevel: 33, requiresCompletedScenarioIds: ['campaign-dakota-02'] },
    { scenarioId: 'campaign-dakota-04', globalLevel: 34, requiresCompletedScenarioIds: ['campaign-dakota-03'] },
    { scenarioId: 'campaign-dakota-05', globalLevel: 35, requiresCompletedScenarioIds: ['campaign-dakota-04'] },
    { scenarioId: 'campaign-dakota-06', globalLevel: 36, requiresCompletedScenarioIds: ['campaign-dakota-05'] },
    { scenarioId: 'campaign-dakota-07', globalLevel: 37, requiresCompletedScenarioIds: ['campaign-dakota-06'] },
    { scenarioId: 'campaign-dakota-08', globalLevel: 38, requiresCompletedScenarioIds: ['campaign-dakota-07'] },
    { scenarioId: 'campaign-dakota-09', globalLevel: 39, requiresCompletedScenarioIds: ['campaign-dakota-08'] },
    { scenarioId: 'campaign-dakota-10', globalLevel: 40, requiresCompletedScenarioIds: ['campaign-dakota-09'] },
    { scenarioId: 'campaign-nevada-01', globalLevel: 41, requiresCompletedScenarioIds: ['campaign-dakota-10'] },
    { scenarioId: 'campaign-nevada-02', globalLevel: 42, requiresCompletedScenarioIds: ['campaign-nevada-01'] },
    { scenarioId: 'campaign-nevada-03', globalLevel: 43, requiresCompletedScenarioIds: ['campaign-nevada-02'] },
    { scenarioId: 'campaign-nevada-04', globalLevel: 44, requiresCompletedScenarioIds: ['campaign-nevada-03'] },
    { scenarioId: 'campaign-nevada-05', globalLevel: 45, requiresCompletedScenarioIds: ['campaign-nevada-04'] },
  ]);
});
