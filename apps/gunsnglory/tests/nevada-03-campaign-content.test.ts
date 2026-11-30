import assert from 'node:assert/strict';
import test from 'node:test';
import { createNevada03CampaignContent, createNevada03CampaignContentFromSnapshot } from '../src/content/nevada-03-campaign';
import {
  nevada03CampaignContentVersionForCompletedScenarioIds,
  nevada03CampaignContentVersionFromSnapshot,
  nevada03ContentSnapshotFromCampaignContentVersion,
  nevada03ContentSnapshotFor,
} from '../src/content/nevada-03-content-version';
import { nevada03CampaignId, nevada03CampaignContentVersionPrefix } from '../src/content/nevada-03-identity';
import { createGame } from '../src/game';

test('Reno content version round-trips only the Salesman milestone that changes this level', () => {
  assert.deepEqual(nevada03ContentSnapshotFor([]), { salesman: false, globalLevel: 43 });
  assert.deepEqual(nevada03ContentSnapshotFor(['campaign-alaska-10']), { salesman: true, globalLevel: 43 });
  assert.equal(nevada03CampaignContentVersionForCompletedScenarioIds([]),
    `${nevada03CampaignContentVersionPrefix}-salesman0-level43`);
  assert.equal(nevada03CampaignContentVersionForCompletedScenarioIds(['campaign-alaska-10']),
    `${nevada03CampaignContentVersionPrefix}-salesman1-level43`);
  assert.equal(nevada03CampaignContentVersionFromSnapshot({ salesman: false }),
    `${nevada03CampaignContentVersionPrefix}-salesman0`);
  assert.deepEqual(nevada03ContentSnapshotFromCampaignContentVersion(
    `${nevada03CampaignContentVersionPrefix}-salesman0-level43`,
  ), { salesman: false, globalLevel: 43 });
  assert.deepEqual(nevada03ContentSnapshotFromCampaignContentVersion(
    `${nevada03CampaignContentVersionPrefix}-salesman1-level43`,
  ), { salesman: true, globalLevel: 43 });
  assert.deepEqual(nevada03ContentSnapshotFromCampaignContentVersion(
    `${nevada03CampaignContentVersionPrefix}-salesman1`,
  ), { salesman: true }, 'the old Salesman-only version remains readable');
  assert.equal(nevada03ContentSnapshotFromCampaignContentVersion(undefined), undefined);
  assert.equal(nevada03ContentSnapshotFromCampaignContentVersion('old-reno-content'), undefined);
  assert.equal(nevada03ContentSnapshotFromCampaignContentVersion(
    `${nevada03CampaignContentVersionPrefix}-salesman2`,
  ), undefined);
  assert.equal(nevada03ContentSnapshotFromCampaignContentVersion(
    `${nevada03CampaignContentVersionPrefix}-salesman1-extra`,
  ), undefined);
  assert.equal(nevada03ContentSnapshotFromCampaignContentVersion(
    `${nevada03CampaignContentVersionPrefix}-salesman1-level61`,
  ), undefined);
  assert.throws(() => nevada03CampaignContentVersionFromSnapshot({ salesman: 1 } as never), TypeError);
});

test('Reno factory assembles the map46 campaign and reproduces recorded unit and Gambler unlocks', async () => {
  const withoutSalesman = createNevada03CampaignContentFromSnapshot({ salesman: false });
  const withSalesman = createNevada03CampaignContentFromSnapshot({ salesman: true });
  assert.equal(withoutSalesman.id, nevada03CampaignId);
  assert.equal(withoutSalesman.formalSettlementSupported, true);
  assert.equal(withoutSalesman.contentVersion, `${nevada03CampaignContentVersionPrefix}-salesman0`);
  assert.equal(withSalesman.contentVersion, `${nevada03CampaignContentVersionPrefix}-salesman1`);
  assert.deepEqual(withoutSalesman.title, { en: 'Reno', zh: '雷诺' });
  assert.deepEqual(withoutSalesman.map && [withoutSalesman.map.width, withoutSalesman.map.height], [32, 24]);
  assert.equal(withoutSalesman.campaignWaveCount, 6);
  assert.equal(withoutSalesman.campaignWaves?.length, 6);
  assert.equal(withoutSalesman.dynamite?.unlocked, true);
  assert.ok(withoutSalesman.units.some(({ type }) => type === 'gambler'));
  assert.equal(withoutSalesman.units.some(({ type }) => type === 'salesman'), false);
  assert.equal(withSalesman.units.some(({ type }) => type === 'salesman'), true);
  assert.equal(withoutSalesman.gambler?.unlockedPrizeUnitTypes.includes(36), false);
  assert.equal(withSalesman.gambler?.unlockedPrizeUnitTypes.includes(36), true);

  for (const [index, content] of [withoutSalesman, withSalesman].entries()) {
    const session = await createGame({ scenarios: { [content.id]: content } }).open({
      scenarioId: content.id,
      contentVersion: content.contentVersion,
      mode: 'free',
      difficulty: 'medium',
      randomSeed: 43_100 + index,
    });
    try {
      const view = session.observe();
      assert.equal(view.scenarioId, nevada03CampaignId);
      assert.equal(view.map.width, 32);
      assert.equal(view.map.height, 24);
      assert.equal(view.wave?.number, 1);
      assert.equal(view.wave?.totalWaves, 6);
      assert.equal(view.wave?.cash, 50);
      assert.equal(view.units.some(({ type }) => type === 'salesman'), content === withSalesman);
    } finally {
      session.close();
    }
  }
});

test('Reno current-profile factory and replay snapshot factory select the same content version', () => {
  const currentProfileContent = createNevada03CampaignContent(['campaign-alaska-10']);
  const replaySnapshot = nevada03ContentSnapshotFromCampaignContentVersion(currentProfileContent.contentVersion);
  assert.ok(replaySnapshot);
  assert.deepEqual(
    createNevada03CampaignContentFromSnapshot(replaySnapshot),
    currentProfileContent,
  );
});
