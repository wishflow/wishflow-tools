import assert from 'node:assert/strict';
import test from 'node:test';
import {
  nevada04CampaignContentVersionForCompletedScenarioIds,
  nevada04CampaignContentVersionFromSnapshot,
  nevada04ContentSnapshotFromCampaignContentVersion,
  nevada04ContentSnapshotFor,
  nevada04CompletedScenarioIdsFromContentVersion,
} from '../src/content/nevada-04-content-version';
import { nevada04CampaignContentVersionPrefix } from '../src/content/nevada-04-identity';
import { createNevada04CampaignContentFromSnapshot } from '../src/content/nevada-04-campaign';
import { campaignCatalog } from '../src/content/campaign-catalog';

function scenarioIdForLevel(globalLevel: number): string {
  const entry = campaignCatalog.find(({ level }) => level === globalLevel);
  assert.ok(entry, `level ${globalLevel} exists in the catalog`);
  return `campaign-${entry.regionId}-${String(((globalLevel - 1) % 10) + 1).padStart(2, '0')}`;
}

test('Hoover Valley content version records all map-unit and Dynamite unlocks canonically', () => {
  assert.deepEqual(nevada04ContentSnapshotFor([]), {
    grandpa: false, sniper: false, pyromaniac: false, salesman: false, globalLevel: 44, dynamiteUnlocked: false,
  });
  assert.deepEqual(nevada04ContentSnapshotFor([scenarioIdForLevel(20)]), {
    grandpa: false, sniper: false, pyromaniac: false, salesman: false, globalLevel: 44, dynamiteUnlocked: true,
  });

  const allMilestones = [20, 30, 40, 50, 60].map(scenarioIdForLevel);
  const snapshot = nevada04ContentSnapshotFor(allMilestones);
  assert.deepEqual(snapshot, {
    grandpa: true, sniper: true, pyromaniac: true, salesman: true, globalLevel: 44, dynamiteUnlocked: true,
  });
  const version = nevada04CampaignContentVersionFromSnapshot(snapshot);
  assert.equal(version, `${nevada04CampaignContentVersionPrefix}-grandpa1-sniper1-pyro1-salesman1-level44-dynamite1`);
  assert.deepEqual(nevada04ContentSnapshotFromCampaignContentVersion(version), snapshot);
  assert.deepEqual(
    nevada04CompletedScenarioIdsFromContentVersion(version),
    [30, 40, 50, 60].map(scenarioIdForLevel),
  );

  assert.equal(nevada04ContentSnapshotFromCampaignContentVersion(undefined), undefined);
  assert.equal(nevada04ContentSnapshotFromCampaignContentVersion('unknown-version'), undefined);
  assert.deepEqual(nevada04ContentSnapshotFromCampaignContentVersion(
    `${nevada04CampaignContentVersionPrefix}-grandpa0-sniper0-pyro0-salesman0-dynamite0`,
  ), { grandpa: false, sniper: false, pyromaniac: false, salesman: false, dynamiteUnlocked: false },
  'the old milestone-only version remains readable');
  assert.equal(nevada04ContentSnapshotFromCampaignContentVersion(`${nevada04CampaignContentVersionPrefix}-grandpa1-sniper0-pyro0-salesman0-dynamite0`), undefined);
  assert.equal(nevada04ContentSnapshotFromCampaignContentVersion(`${nevada04CampaignContentVersionPrefix}-grandpa0-sniper0-pyro0-salesman0-dynamite2`), undefined);
  assert.equal(nevada04ContentSnapshotFromCampaignContentVersion(
    `${nevada04CampaignContentVersionPrefix}-grandpa0-sniper0-pyro0-salesman0-level61-dynamite0`,
  ), undefined);
  assert.throws(() => nevada04CampaignContentVersionFromSnapshot({ ...snapshot, dynamiteUnlocked: false }), /cannot unlock Grandpa/i);
});

test('Hoover Valley factory uses the recorded unlock snapshot for map units and Dynamite', () => {
  const locked = createNevada04CampaignContentFromSnapshot({
    grandpa: false, sniper: false, pyromaniac: false, salesman: false, dynamiteUnlocked: false,
  });
  const unlocked = createNevada04CampaignContentFromSnapshot({
    grandpa: true, sniper: true, pyromaniac: true, salesman: true, dynamiteUnlocked: true,
  });

  assert.equal(locked.id, 'campaign-nevada-04');
  assert.equal(locked.formalSettlementSupported, true);
  assert.deepEqual([locked.map?.width, locked.map?.height], [32, 24]);
  assert.equal(locked.campaignWaves?.length, 9);
  assert.equal(locked.campaignWaveCount, 9);
  assert.equal(locked.dynamite?.unlocked, false);
  assert.equal(unlocked.dynamite?.unlocked, true);
  for (const [type, isUnlocked] of [
    ['grandpa', true], ['pyromaniac', true], ['salesman', true],
  ] as const) {
    assert.equal(locked.units.some((unit) => unit.type === type && unit.activity === 4), false, `${type} hire is absent while locked`);
    assert.equal(unlocked.units.some((unit) => unit.type === type && unit.activity === 4), true, `${type} hire is present in the recorded snapshot`);
    assert.equal(isUnlocked, true);
  }
  assert.equal(locked.units.some((unit) => unit.type === 'sniper' && unit.activity === 5), true,
    'the pre-deployed sniper is present independently of the later Sniper unlock');
  assert.equal(locked.contentVersion, nevada04CampaignContentVersionFromSnapshot({
    grandpa: false, sniper: false, pyromaniac: false, salesman: false, dynamiteUnlocked: false,
  }));
});
