import assert from 'node:assert/strict';
import test from 'node:test';
import { createGame } from '../src/game';
import {
  createNevada05CampaignContent,
  createNevada05CampaignContentFromSnapshot,
} from '../src/content/nevada-05-campaign';
import {
  nevada05CampaignContentVersionFromSnapshot,
  nevada05ContentSnapshotFor,
  nevada05ContentSnapshotFromCampaignContentVersion,
} from '../src/content/nevada-05-content-version';
import { nevada05CampaignId } from '../src/content/nevada-05-identity';

test('Railroad Crossing builder assembles the complete APK-derived Level 45 scenario', () => {
  const scenario = createNevada05CampaignContent();

  assert.equal(scenario.id, nevada05CampaignId);
  assert.equal(scenario.title.en, 'Railroad Crossing');
  assert.equal(scenario.title.zh, '铁路道口');
  assert.equal(scenario.formalSettlementSupported, true);
  assert.equal(scenario.maxUpgrades, 3);
  assert.equal(scenario.previewWave?.initialCash, 350);
  assert.equal(scenario.previewWave?.initialLives, 25);
  assert.equal(scenario.campaignWaveCount, 8);
  assert.equal(scenario.campaignWaves?.length, 8);
  assert.equal(scenario.campaignUnitPool?.units.length, 4);
  assert.equal(scenario.campaignBonusCratePool?.totalCount, 999);
  assert.equal(scenario.campaignAwesomeEnemyTypeThreshold, 5);
  assert.equal(scenario.campaignEnemy?.hitPoints, 18);
  assert.equal(scenario.gambler, undefined, 'no Gambler is created without an APK TDM marker');
  assert.equal(scenario.dynamite, undefined, 'the Level 45 rules do not define a Dynamite object');
  assert.equal(scenario.originalTileGrid?.length, 24);
  assert.equal(scenario.map.width, 32);
  assert.equal(scenario.map.height, 24);
  assert.equal(scenario.map.decorations?.length, 43);

  const pyromaniacs = scenario.units.filter(({ type }) => type === 'pyromaniac');
  assert.deepEqual(pyromaniacs.map(({ activity, cell }) => [activity, cell.x, cell.y]), [
    [4, 14, 5],
    [4, 18, 7],
    [4, 25, 16],
    [4, 7, 17],
  ], 'Level 45 availability opens all four APK Pyromaniac hire markers');
  assert.equal(scenario.units.filter(({ type }) => type === 'salesman').length, 0,
    'Level 45 remains below Salesman availability Level 51');
  assert.equal(scenario.units.filter(({ id }) => id.startsWith('nevada-05-vertical-train-')).length, 10,
    'both APK vertical trains are assembled as moving train units');
});

test('Railroad Crossing content versions pin and round-trip the Level 45 unit unlock snapshot', () => {
  const snapshot = nevada05ContentSnapshotFor([]);
  const scenario = createNevada05CampaignContentFromSnapshot(snapshot);

  assert.deepEqual(snapshot, {
    grandpa: false,
    sniper: false,
    pyromaniac: false,
    salesman: false,
    globalLevel: 45,
  });
  assert.equal(scenario.contentVersion, 'gng-free-1.8.6-nevada-05-formal-v1-grandpa0-sniper0-pyro0-salesman0-level45');
  assert.deepEqual(nevada05ContentSnapshotFromCampaignContentVersion(scenario.contentVersion), snapshot);
  assert.equal(nevada05ContentSnapshotFromCampaignContentVersion(undefined), undefined);
  assert.equal(nevada05ContentSnapshotFromCampaignContentVersion(
    scenario.contentVersion?.replace('-level45', '-level44'),
  ), undefined);
  assert.throws(
    () => nevada05CampaignContentVersionFromSnapshot({ ...snapshot, globalLevel: 44 } as never),
    /global Level 45/,
  );
});

test('Level 45 campaign session uses the assembled scenario for wave, hire-pool, and combat state', async () => {
  const scenario = createNevada05CampaignContent();
  const game = createGame({ scenarios: { [scenario.id]: scenario } });
  const session = await game.open({
    scenarioId: scenario.id,
    contentVersion: scenario.contentVersion,
    mode: 'formal',
    difficulty: 'medium',
    randomSeed: 45_501,
  });

  try {
    let view = session.observe();
    assert.equal(session.startRecord.scenarioId, nevada05CampaignId);
    assert.equal(session.startRecord.mode, 'formal');
    assert.equal(view.wave?.number, 1);
    assert.equal(view.wave?.totalWaves, 8);
    assert.equal(view.wave?.cash, 350);
    assert.equal(view.wave?.lives, 25);
    assert.equal(view.bonusCratePool?.remainingCount, 999);
    assert.equal(view.bonusCratePool?.remainingMs, 25_000);

    const gunslinger = view.units.find(({ type, activity }) => type === 'gunslinger' && activity === 4);
    assert.ok(gunslinger, 'the Level 45 Gunslinger TDM marker is hireable');
    assert.equal(session.submitIntent({
      type: 'select-at',
      x: gunslinger.cell.x + 0.5,
      y: gunslinger.cell.y + 0.5,
    }), true);
    view = session.advance({ deltaMs: 100 });
    assert.equal(view.units.find(({ id }) => id === gunslinger.id)?.selected, true);
    assert.equal(session.submitIntent({ type: 'hire-map-unit', unitId: gunslinger.id, commandId: 'railroad-crossing-gunslinger-hire' }), true);
    view = session.advance({ deltaMs: 100 });
    assert.ok(view.events.some((event) => event.type === 'map-unit-hired' && event.unitType === 'gunslinger'));
    assert.equal(view.wave?.cash, 350 - (gunslinger.hirePrice ?? 0));

    let firstSpawn = view.events.find((event) => event.type === 'enemy-group-spawned');
    let hiredSpawn: typeof view.units[number] | undefined;
    let firstHit = view.events.find((event) => event.type === 'enemy-hit');
    for (let frame = 0; frame < 600 && (!firstSpawn || !hiredSpawn || !firstHit); frame += 1) {
      view = session.advance({ deltaMs: 100 });
      firstSpawn ??= view.events.find((event) => event.type === 'enemy-group-spawned');
      hiredSpawn ??= view.units.find(({ type, activity }) => type === 'gunslinger' && activity === 2);
      firstHit ??= view.events.find((event) => event.type === 'enemy-hit');
    }
    assert.ok(firstSpawn, 'the Level 45 wave releases enemies through the assembled scenario');
    if (firstSpawn?.type === 'enemy-group-spawned') assert.equal(firstSpawn.spawnPointId, 0);
    assert.ok(hiredSpawn, 'the hired Gunslinger is generated at the actual Saloon through the Level 45 pool');
    assert.ok(firstHit, 'the assembled Level 45 session applies damage to a wave enemy');
    assert.equal(session.terminalRecord(), undefined, 'the short probe does not settle or complete the campaign');
  } finally {
    session.close();
  }
});
