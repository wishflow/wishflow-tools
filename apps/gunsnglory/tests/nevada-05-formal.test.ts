import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createBrowserGame,
  createBrowserGameForNevada05Replay,
  getBrowserScenarioContentVersion,
} from '../src/bootstrap/browser';
import { campaignCatalog, campaignLevelState } from '../src/content/campaign-catalog';
import { nevada04CampaignId } from '../src/content/nevada-04-identity';
import { nevada05CampaignCopy } from '../src/content/nevada-05-campaign-copy';
import { nevada05CampaignContentVersionPrefix, nevada05CampaignId } from '../src/content/nevada-05-identity';
import { createNevada05CampaignContent } from '../src/content/nevada-05-campaign';
import {
  nevada05ContentSnapshotFromCampaignContentVersion,
} from '../src/content/nevada-05-content-version';
import { officialCampaignStages } from '../src/content/official-campaign';
import type { GameView } from '../src/game';
import { createProgress } from '../src/progress';
import { createMemoryProfileRepository } from '../src/progress/memory-profile-repository';

function settlementFor(scenarioId: string, mode: 'formal' | 'free', sessionId: string) {
  return {
    settlementId: `${sessionId}:${scenarioId}:8`, sessionId, scenarioId, mode,
    waveNumber: 8, outcome: 'victory' as const, scoreBase: 2_100,
    displayScore: 2_100, highScoreCandidate: 2_100,
  };
}

function hiredUnits(view: GameView) {
  return view.units
    .filter(({ activity }) => activity === 4)
    .map(({ id, type, positionFine }) => ({ id, type, positionFine }));
}

test('Railroad Crossing registers as formal Level 45 after Hoover Valley', async () => {
  const stage = officialCampaignStages.find(({ scenarioId }) => scenarioId === nevada05CampaignId);
  assert.ok(stage);
  assert.deepEqual(stage, {
    scenarioId: nevada05CampaignId,
    contentVersion: createNevada05CampaignContent([]).contentVersion,
    title: { en: 'Railroad Crossing · Level 45', zh: '铁路道口 · 第 45 关' },
    globalLevel: 45,
    requiresCompletedScenarioIds: [nevada04CampaignId],
  });
  assert.equal(officialCampaignStages.length, 45);
  assert.deepEqual(campaignCatalog.find(({ level }) => level === 45), {
    level: 45, regionId: 'nevada', regionTitle: 'Nevada',
    title: nevada05CampaignCopy.title.en, mapFileNumber: 48, titleResourceNumber: 48,
  });
  assert.equal(campaignLevelState(45, undefined), 'unimplemented');
  assert.equal(getBrowserScenarioContentVersion(nevada05CampaignId, []), stage.contentVersion);

  const lockedProgress = createProgress(createMemoryProfileRepository(), officialCampaignStages);
  assert.equal(campaignLevelState(45, await lockedProgress.loadCampaign()), 'locked');
  const availableProgress = createProgress(
    createMemoryProfileRepository({ completedScenarios: [nevada04CampaignId] }),
    officialCampaignStages,
  );
  assert.equal(campaignLevelState(45, await availableProgress.loadCampaign()), 'available');
});

test('Railroad Crossing Free Play opens all difficulties without changing campaign progress', async () => {
  const contentVersion = getBrowserScenarioContentVersion(nevada05CampaignId, []);
  assert.ok(contentVersion);
  for (const [index, difficulty] of (['easy', 'medium', 'hard'] as const).entries()) {
    const session = await createBrowserGame([]).open({
      scenarioId: nevada05CampaignId,
      contentVersion,
      mode: 'free',
      difficulty,
      randomSeed: 45_000 + index,
    });
    try {
      assert.equal(session.startRecord.difficulty, difficulty);
      assert.equal(session.observe().scenarioId, nevada05CampaignId);
      assert.deepEqual([session.observe().map.width, session.observe().map.height], [32, 24]);
      assert.equal(session.observe().wave?.number, 1);
      assert.equal(session.observe().wave?.totalWaves, 8);
    } finally {
      session.close();
    }
  }

  const repository = createMemoryProfileRepository();
  const progress = createProgress(repository, officialCampaignStages);
  const before = await progress.exportProfileData();
  await assert.rejects(progress.applySettlement(
    settlementFor(nevada05CampaignId, 'free', 'free-railroad-crossing-must-not-settle'),
  ), /only accepts formal/i);
  assert.deepEqual(await progress.exportProfileData(), before);
});

test('Railroad Crossing formal victory records Level 45 completion and score', async () => {
  const repository = createMemoryProfileRepository({ completedScenarios: [nevada04CampaignId] });
  const progress = createProgress(repository, officialCampaignStages);
  const contentVersion = getBrowserScenarioContentVersion(nevada05CampaignId, [nevada04CampaignId]);
  assert.ok(contentVersion);

  const session = await createBrowserGame([nevada04CampaignId]).open({
    scenarioId: nevada05CampaignId,
    contentVersion,
    mode: 'formal',
    difficulty: 'medium',
    randomSeed: 45_450,
  });
  try {
    assert.equal(session.observe().wave?.totalWaves, 8);
  } finally {
    session.close();
  }

  await progress.applySettlement(settlementFor(nevada05CampaignId, 'formal', 'finish-railroad-crossing'));
  const campaign = await progress.loadCampaign();
  assert.equal(campaign.stages.find(({ globalLevel }) => globalLevel === 45)?.status, 'completed');
  assert.equal(campaign.stages.find(({ globalLevel }) => globalLevel === 45)?.highScore, 2_100);
});

test('Railroad Crossing replay restores its recorded Level 45 unit snapshot', async () => {
  const completedScenarioIds = ['campaign-oregon-10', 'campaign-dakota-10', 'campaign-mississippi-10'];
  const contentVersion = getBrowserScenarioContentVersion(nevada05CampaignId, completedScenarioIds);
  assert.ok(contentVersion?.startsWith(`${nevada05CampaignContentVersionPrefix}-`));
  assert.equal(nevada05ContentSnapshotFromCampaignContentVersion(contentVersion)?.globalLevel, 45);

  const original = await createBrowserGame(completedScenarioIds).open({
    scenarioId: nevada05CampaignId,
    contentVersion,
    mode: 'free',
    difficulty: 'hard',
    randomSeed: 45_550,
  });
  const replay = await createBrowserGameForNevada05Replay(contentVersion).open({
    scenarioId: nevada05CampaignId,
    contentVersion,
    mode: 'free',
    difficulty: 'hard',
    randomSeed: 45_550,
  });
  try {
    assert.deepEqual(hiredUnits(replay.observe()), hiredUnits(original.observe()));
    assert.equal(replay.startRecord.contentVersion, contentVersion);
  } finally {
    original.close();
    replay.close();
  }

  await assert.rejects(createBrowserGameForNevada05Replay('unknown-railroad-crossing-version').open({
    scenarioId: nevada05CampaignId,
    mode: 'free',
    difficulty: 'medium',
    randomSeed: 45_551,
  }));
});
