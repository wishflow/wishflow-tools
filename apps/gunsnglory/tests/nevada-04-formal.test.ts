import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createBrowserGame,
  createBrowserGameForNevada04Replay,
  getBrowserScenarioContentVersion,
} from '../src/bootstrap/browser';
import { campaignCatalog, campaignLevelState } from '../src/content/campaign-catalog';
import { nevada03CampaignId } from '../src/content/nevada-03-identity';
import { nevada04CampaignCopy } from '../src/content/nevada-04-campaign-copy';
import { nevada04CampaignId } from '../src/content/nevada-04-identity';
import { nevada04LevelFortyFourCampaignContent, officialCampaignStages } from '../src/content/official-campaign';
import { createProgress } from '../src/progress';
import { createMemoryProfileRepository } from '../src/progress/memory-profile-repository';

function settlementFor(scenarioId: string, mode: 'formal' | 'free', sessionId: string) {
  return {
    settlementId: `${sessionId}:${scenarioId}:9`, sessionId, scenarioId, mode,
    waveNumber: 9, outcome: 'victory' as const, scoreBase: 2_000,
    displayScore: 2_000, highScoreCandidate: 2_000,
  };
}

test('Hoover Valley is formal Level 44 after Reno and enters the canonical campaign directory', async () => {
  const stage = officialCampaignStages.find(({ scenarioId }) => scenarioId === nevada04CampaignId);
  assert.deepEqual(stage, {
    scenarioId: nevada04CampaignId,
    contentVersion: nevada04LevelFortyFourCampaignContent.contentVersion,
    title: { en: 'Hoover Valley · Level 44', zh: '胡佛谷 · 第 44 关' },
    globalLevel: 44,
    requiresCompletedScenarioIds: [nevada03CampaignId],
  });
  assert.equal(officialCampaignStages.length, 45);
  assert.deepEqual(campaignCatalog.find(({ level }) => level === 44), {
    level: 44, regionId: 'nevada', regionTitle: 'Nevada',
    title: nevada04CampaignCopy.title.en, mapFileNumber: 47, titleResourceNumber: 47,
  });
  assert.equal(campaignLevelState(44, undefined), 'unimplemented');
  assert.equal(getBrowserScenarioContentVersion(nevada04CampaignId, []), stage?.contentVersion);

  const progress = createProgress(createMemoryProfileRepository(), officialCampaignStages);
  assert.equal(campaignLevelState(44, await progress.loadCampaign()), 'locked');
  await progress.applySettlement(settlementFor(nevada03CampaignId, 'formal', 'finish-reno-for-hoover'));
  assert.equal(campaignLevelState(44, await progress.loadCampaign()), 'available');
});

test('Hoover Valley Free Play opens on all difficulties without campaign writes', async () => {
  const contentVersion = getBrowserScenarioContentVersion(nevada04CampaignId, []);
  assert.ok(contentVersion);
  for (const [index, difficulty] of (['easy', 'medium', 'hard'] as const).entries()) {
    const session = await createBrowserGame([]).open({
      scenarioId: nevada04CampaignId, contentVersion, mode: 'free', difficulty,
      randomSeed: 44_400 + index,
    });
    try {
      const view = session.observe();
      assert.equal(session.startRecord.difficulty, difficulty);
      assert.equal(view.scenarioId, nevada04CampaignId);
      assert.deepEqual([view.map.width, view.map.height], [32, 24]);
      assert.equal(view.wave?.number, 1);
      assert.equal(view.wave?.totalWaves, 9);
    } finally {
      session.close();
    }
  }

  const repository = createMemoryProfileRepository({ completedScenarios: [nevada03CampaignId] });
  const progress = createProgress(repository, officialCampaignStages);
  const before = await progress.exportProfileData();
  await assert.rejects(progress.applySettlement(
    settlementFor(nevada04CampaignId, 'free', 'free-hoover-must-not-settle'),
  ), /only accepts formal/i);
  assert.deepEqual(await progress.exportProfileData(), before);
});

test('formal Hoover Valley victory records completion and score after Reno', async () => {
  const completedScenarioIds = [
    'campaign-mississippi-10',
    'campaign-oregon-10',
    'campaign-dakota-10',
    nevada03CampaignId,
  ];
  const repository = createMemoryProfileRepository({ completedScenarios: completedScenarioIds });
  const progress = createProgress(repository, officialCampaignStages);
  assert.equal(campaignLevelState(44, await progress.loadCampaign()), 'available');

  const contentVersion = getBrowserScenarioContentVersion(nevada04CampaignId, completedScenarioIds);
  assert.ok(contentVersion);
  const session = await createBrowserGame(completedScenarioIds).open({
    scenarioId: nevada04CampaignId,
    contentVersion,
    mode: 'formal',
    difficulty: 'medium',
    randomSeed: 44_460,
  });
  try {
    assert.equal(session.observe().wave?.totalWaves, 9);
  } finally {
    session.close();
  }

  await progress.applySettlement(settlementFor(nevada04CampaignId, 'formal', 'finish-hoover-valley'));
  const campaign = await progress.loadCampaign();
  assert.equal(campaign.stages.find(({ globalLevel }) => globalLevel === 44)?.status, 'completed');
  assert.equal(campaign.stages.find(({ globalLevel }) => globalLevel === 44)?.highScore, 2_000);
});

test('Hoover Valley replay restores the recorded map-unit and Dynamite snapshot', async () => {
  const completedScenarioIds = ['campaign-oregon-10', 'campaign-dakota-10', 'campaign-mississippi-10'];
  const contentVersion = getBrowserScenarioContentVersion(nevada04CampaignId, completedScenarioIds);
  assert.ok(contentVersion);
  const session = await createBrowserGameForNevada04Replay(contentVersion).open({
    scenarioId: nevada04CampaignId, contentVersion, mode: 'free', difficulty: 'hard', randomSeed: 44_450,
  });
  try {
    assert.equal(session.startRecord.contentVersion, contentVersion);
    assert.equal(session.observe().units.some(({ type }) => type === 'grandpa'), true);
    assert.equal(session.observe().units.some(({ type }) => type === 'sniper'), true);
    assert.equal(session.observe().units.some(({ type }) => type === 'pyromaniac'), true,
      'global Level 44 makes Pyromaniac hires available before the Level 50 completion milestone');
    assert.equal(session.observe().units.some(({ type }) => type === 'salesman'), false);
  } finally {
    session.close();
  }

  await assert.rejects(createBrowserGameForNevada04Replay('unknown-hoover-version').open({
    scenarioId: nevada04CampaignId, mode: 'free', difficulty: 'medium', randomSeed: 44_451,
  }));
});
