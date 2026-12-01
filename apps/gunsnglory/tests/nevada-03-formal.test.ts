import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createBrowserGame,
  createBrowserGameForNevada03Replay,
  getBrowserScenarioContentVersion,
} from '../src/bootstrap/browser';
import { campaignCatalog, campaignLevelState } from '../src/content/campaign-catalog';
import { nevada02CampaignId } from '../src/content/nevada-02-identity';
import { nevada03CampaignCopy } from '../src/content/nevada-03-campaign-copy';
import { nevada03CampaignId } from '../src/content/nevada-03-identity';
import { officialCampaignStages, nevada03LevelFortyThreeCampaignContent } from '../src/content/official-campaign';
import { createProgress } from '../src/progress';
import { createMemoryProfileRepository } from '../src/progress/memory-profile-repository';

function settlementFor(scenarioId: string, mode: 'formal' | 'free', sessionId: string) {
  return {
    settlementId: `${sessionId}:${scenarioId}:10`,
    sessionId,
    scenarioId,
    mode,
    waveNumber: 10,
    outcome: 'victory' as const,
    scoreBase: 2_000,
    displayScore: 2_000,
    highScoreCandidate: 2_000,
  };
}

test('Reno is formal Nevada Level 43 after Bombington and remains locked until Level 42 is completed', async () => {
  const stage = officialCampaignStages.find(({ scenarioId }) => scenarioId === nevada03CampaignId);
  assert.deepEqual(stage, {
    scenarioId: nevada03CampaignId,
    contentVersion: nevada03LevelFortyThreeCampaignContent.contentVersion,
    title: { en: 'Reno · Level 43', zh: '雷诺 · 第 43 关' },
    globalLevel: 43,
    requiresCompletedScenarioIds: [nevada02CampaignId],
  });
  assert.equal(officialCampaignStages.length, 45);
  assert.deepEqual(campaignCatalog.find(({ level }) => level === 43), {
    level: 43,
    regionId: 'nevada',
    regionTitle: 'Nevada',
    title: nevada03CampaignCopy.title.en,
    mapFileNumber: 46,
    titleResourceNumber: 46,
  });
  assert.equal(campaignLevelState(43, undefined), 'unimplemented');
  assert.equal(getBrowserScenarioContentVersion(nevada03CampaignId, []), stage?.contentVersion);

  const progress = createProgress(createMemoryProfileRepository(), officialCampaignStages);
  assert.equal(campaignLevelState(43, await progress.loadCampaign()), 'locked');
  await progress.applySettlement(settlementFor(nevada02CampaignId, 'formal', 'finish-bombington-for-reno'));
  assert.equal(campaignLevelState(43, await progress.loadCampaign()), 'available');
  assert.equal(campaignLevelState(44, await progress.loadCampaign()), 'locked');
});

test('Reno Free Play starts at all difficulties and rejects campaign settlement', async () => {
  const contentVersion = getBrowserScenarioContentVersion(nevada03CampaignId, []);
  assert.ok(contentVersion);
  for (const [index, difficulty] of (['easy', 'medium', 'hard'] as const).entries()) {
    const session = await createBrowserGame([]).open({
      scenarioId: nevada03CampaignId,
      contentVersion,
      mode: 'free',
      difficulty,
      randomSeed: 43_300 + index,
    });
    try {
      assert.equal(session.startRecord.difficulty, difficulty);
      assert.equal(session.startRecord.contentVersion, contentVersion);
      assert.equal(session.observe().scenarioId, nevada03CampaignId);
      assert.equal(session.observe().map.width, 32);
      assert.equal(session.observe().map.height, 24);
      assert.equal(session.observe().wave?.number, 1);
      assert.equal(session.observe().wave?.totalWaves, 6);
    } finally {
      session.close();
    }
  }

  const repository = createMemoryProfileRepository({
    completedScenarios: [nevada02CampaignId],
    highScores: { [nevada02CampaignId]: 2_000 },
  });
  const progress = createProgress(repository, officialCampaignStages);
  const beforeFreePlay = await progress.exportProfileData();
  await assert.rejects(progress.applySettlement({
    ...settlementFor(nevada03CampaignId, 'free', 'free-reno-must-not-settle'),
  }), /only accepts formal/i);
  assert.deepEqual(await progress.exportProfileData(), beforeFreePlay);
});

test('Reno replay factory restores its recorded Salesman state and rejects unknown content versions', async () => {
  const contentVersion = getBrowserScenarioContentVersion(nevada03CampaignId, ['campaign-alaska-10']);
  assert.ok(contentVersion);
  const session = await createBrowserGameForNevada03Replay(contentVersion).open({
    scenarioId: nevada03CampaignId,
    contentVersion,
    mode: 'free',
    difficulty: 'hard',
    randomSeed: 43_350,
  });
  try {
    assert.equal(session.startRecord.contentVersion, contentVersion);
    assert.equal(session.observe().units.some(({ type }) => type === 'salesman'), true);
  } finally {
    session.close();
  }

  const unavailable = createBrowserGameForNevada03Replay('unknown-reno-version');
  await assert.rejects(unavailable.open({
    scenarioId: nevada03CampaignId,
    mode: 'free',
    difficulty: 'medium',
    randomSeed: 43_351,
  }));
});
