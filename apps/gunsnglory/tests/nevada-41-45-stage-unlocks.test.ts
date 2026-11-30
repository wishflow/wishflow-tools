import assert from 'node:assert/strict';
import test from 'node:test';
import { createGame, type GameView, type ScenarioContent, type UnitView } from '../src/game';
import { createBombingtonCampaignContent } from '../src/content/bombington-campaign';
import { nevada02CampaignContentVersionPrefix } from '../src/content/nevada-02-identity';
import { bombingtonUnlockSnapshotFromContentVersion } from '../src/content/bombington-content-version';
import { createNevada03CampaignContent } from '../src/content/nevada-03-campaign';
import { nevada03CampaignContentVersionPrefix } from '../src/content/nevada-03-identity';
import { nevada03ContentSnapshotFromCampaignContentVersion } from '../src/content/nevada-03-content-version';
import { createNevada04CampaignContent } from '../src/content/nevada-04-campaign';
import { nevada04CampaignContentVersionPrefix } from '../src/content/nevada-04-identity';
import { nevada04ContentSnapshotFromCampaignContentVersion } from '../src/content/nevada-04-content-version';
import { createNevada05MapUnits } from '../src/content/nevada-05-units';
import { mississippiUnitUnlockSnapshotFor, mississippiUnitUnlocked } from '../src/content/mississippi-unit-unlocks';
import map42 from '../src/content/nevada-02.json';
import map43 from '../src/content/nevada-03.json';
import map44 from '../src/content/nevada-04.json';
import map45 from '../src/content/nevada-05.json';
import { nevada01LevelFortyOneCampaignContent } from '../src/content/official-campaign';
import { nevada01CampaignContentVersion } from '../src/content/nevada-01-identity';
import {
  createBrowserGameForNevada01Replay,
  createBrowserGameForNevada02Replay,
  createBrowserGameForNevada03Replay,
  createBrowserGameForNevada04Replay,
} from '../src/bootstrap/browser';

const gatedMarkers = [
  { code: 100, type: 'sniper', threshold: 31 },
  { code: 101, type: 'grandpa', threshold: 21 },
  { code: 130, type: 'pyromaniac', threshold: 41 },
  { code: 131, type: 'salesman', threshold: 51 },
] as const;

function markerCount(grid: readonly (readonly number[])[], code: number): number {
  return grid.reduce((count, row) => count + row.filter((value) => value === code).length, 0);
}

function hiredUnits(view: GameView): readonly UnitView[] {
  return view.units.filter(({ activity }) => activity === 4);
}

function unitSnapshot(units: readonly UnitView[]) {
  return units.map(({ id, type, activity, positionFine }) => ({ id, type, activity, positionFine }));
}

async function initialView(content: ScenarioContent): Promise<GameView> {
  const session = await createGame({ scenarios: { [content.id]: content } }).open({
    scenarioId: content.id,
    contentVersion: content.contentVersion,
    randomSeed: 41,
    mode: 'formal',
  });
  try {
    return session.observe();
  } finally {
    session.close();
  }
}

const implementedStages = [
  {
    level: 42,
    scenarioId: 'campaign-nevada-02',
    prefix: nevada02CampaignContentVersionPrefix,
    map: map42,
    build: () => createBombingtonCampaignContent([]),
    replay: (version: string) => createBrowserGameForNevada02Replay(version),
  },
  {
    level: 43,
    scenarioId: 'campaign-nevada-03',
    prefix: nevada03CampaignContentVersionPrefix,
    map: map43,
    build: () => createNevada03CampaignContent([]),
    replay: (version: string) => createBrowserGameForNevada03Replay(version),
  },
  {
    level: 44,
    scenarioId: 'campaign-nevada-04',
    prefix: nevada04CampaignContentVersionPrefix,
    map: map44,
    build: () => createNevada04CampaignContent([]),
    replay: (version: string) => createBrowserGameForNevada04Replay(version),
  },
] as const;

test('Nevada levels 42–44 expose TDM hires by global level and replay the recorded unit set', async () => {
  for (const stage of implementedStages) {
    const content = stage.build();
    assert.ok(content.contentVersion?.startsWith(`${stage.prefix}-`));
    assert.ok(content.contentVersion?.includes(`-level${stage.level}`),
      `${stage.scenarioId} records its selected global level`);
    const view = await initialView(content);
    const hires = hiredUnits(view);

    for (const { code, type, threshold } of gatedMarkers) {
      const expected = stage.level >= threshold ? markerCount(stage.map.originalTileGrid, code) : 0;
      assert.equal(hires.filter((unit) => unit.type === type).length, expected,
        `${stage.scenarioId} raw ${code} markers match the availability threshold`);
    }
    assert.equal(content.dynamite?.unlocked ?? false, stage.level === 43,
      `${stage.scenarioId} preserves its level-specific Dynamite behavior`);
    assert.equal(new Set(hires.map(({ id }) => id)).size, hires.length,
      `${stage.scenarioId} creates unique hired-unit IDs`);

    const replay = await stage.replay(content.contentVersion!).open({
      scenarioId: stage.scenarioId,
      contentVersion: content.contentVersion,
      mode: 'free',
      difficulty: 'medium',
      randomSeed: stage.level,
    });
    try {
      assert.deepEqual(unitSnapshot(hiredUnits(replay.observe())), unitSnapshot(hires),
        `${stage.scenarioId} replay preserves the new stage-aware unit set`);
    } finally {
      replay.close();
    }
  }
});

test('historical Nevada 01–04 replay versions keep their previous content and hire snapshots', async () => {
  assert.equal(nevada01LevelFortyOneCampaignContent.contentVersion, nevada01CampaignContentVersion);
  const nevada01OriginalView = await initialView(nevada01LevelFortyOneCampaignContent);
  const nevada01Replay = await createBrowserGameForNevada01Replay(nevada01CampaignContentVersion).open({
    scenarioId: nevada01LevelFortyOneCampaignContent.id,
    contentVersion: nevada01CampaignContentVersion,
    mode: 'free',
    difficulty: 'medium',
    randomSeed: 41,
  });
  try {
    assert.deepEqual(unitSnapshot(hiredUnits(nevada01Replay.observe())),
      unitSnapshot(hiredUnits(nevada01OriginalView)));
  } finally {
    nevada01Replay.close();
  }

  const oldBombington = createBombingtonCampaignContent([], {});
  const oldReno = createNevada03CampaignContent([], {});
  const oldHoover = createNevada04CampaignContent([], {});
  for (const [content, replayFactory] of [
    [oldBombington, createBrowserGameForNevada02Replay],
    [oldReno, createBrowserGameForNevada03Replay],
    [oldHoover, createBrowserGameForNevada04Replay],
  ] as const) {
    assert.ok(content.contentVersion);
    const originalView = await initialView(content);
    const replay = await replayFactory(content.contentVersion).open({
      scenarioId: content.id,
      contentVersion: content.contentVersion,
      mode: 'free',
      difficulty: 'medium',
      randomSeed: 42,
    });
    try {
      assert.deepEqual(unitSnapshot(hiredUnits(replay.observe())), unitSnapshot(hiredUnits(originalView)),
        `${content.id} legacy version preserves the original hired-unit set`);
    } finally {
      replay.close();
    }
  }
});

test('Railroad Crossing static unit builder honors Level 45 availability without unlocking Salesman early', () => {
  const unlocks = mississippiUnitUnlockSnapshotFor([], 45);
  const units = createNevada05MapUnits((unitTypeId) => (
    unitTypeId === 9 || mississippiUnitUnlocked(unitTypeId, unlocks)
  ));
  const hires = units.filter(({ activity }) => activity === 4);

  for (const { code, type, threshold } of gatedMarkers) {
    const expected = 45 >= threshold ? markerCount(map45.originalTileGrid, code) : 0;
    assert.equal(hires.filter((unit) => unit.type === type).length, expected,
      `Railroad Crossing raw ${code} markers match Level 45 availability`);
  }
  assert.equal(unlocks.salesman, false, 'Level 45 does not reach the Level 51 Salesman threshold');
});

test('Nevada replay versions reject a stage context that belongs to another level', () => {
  assert.equal(bombingtonUnlockSnapshotFromContentVersion(
    `${nevada02CampaignContentVersionPrefix}-grandpa0-sniper0-pyro0-salesman0-level43-dynamite0`,
  ), undefined);
  assert.equal(nevada03ContentSnapshotFromCampaignContentVersion(
    `${nevada03CampaignContentVersionPrefix}-salesman0-level44`,
  ), undefined);
  assert.equal(nevada04ContentSnapshotFromCampaignContentVersion(
    `${nevada04CampaignContentVersionPrefix}-grandpa0-sniper0-pyro0-salesman0-level43-dynamite0`,
  ), undefined);
});
