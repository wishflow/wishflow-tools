import assert from 'node:assert/strict';
import test from 'node:test';
import { createGame, type GameView, type ScenarioContent, type UnitView } from '../src/game';
import {
  createBrowserGameForOregon01Replay,
  createBrowserGameForOregon02Replay,
  createBrowserGameForOregon03Replay,
  createBrowserGameForOregon04Replay,
  createBrowserGameForOregon05Replay,
  createBrowserGameForOregon06Replay,
  createBrowserGameForOregon07Replay,
  createBrowserGameForOregon08Replay,
  createBrowserGameForOregon09Replay,
  createBrowserGameForOregon10Replay,
} from '../src/bootstrap/browser';
import { createOregon01CampaignContent } from '../src/content/oregon-01-campaign';
import { parseOregon01ReplayContentVersion } from '../src/content/oregon-01-content-version';
import { createOregon02CampaignContent } from '../src/content/oregon-02-campaign';
import { parseOregon02ReplayContentVersion } from '../src/content/oregon-02-content-version';
import { createOregon03CampaignContent } from '../src/content/oregon-03-campaign';
import { parseOregon03ReplayContentVersion } from '../src/content/oregon-03-content-version';
import { createOregon04CampaignContent } from '../src/content/oregon-04-campaign';
import { parseOregon04ReplayContentVersion } from '../src/content/oregon-04-content-version';
import { createOregon05CampaignContent } from '../src/content/oregon-05-campaign';
import { parseOregon05ReplayContentVersion } from '../src/content/oregon-05-content-version';
import { createOregon06CampaignContent } from '../src/content/oregon-06-campaign';
import { parseOregon06ReplayContentVersion } from '../src/content/oregon-06-content-version';
import { createOregon07CampaignContentFromSnapshot } from '../src/content/oregon-07-campaign';
import { oregon07CampaignUnlockSnapshotFor, parseOregon07ReplayContentVersion } from '../src/content/oregon-07-content-version';
import { createOregon08CampaignContentFromSnapshot } from '../src/content/oregon-08-campaign';
import { oregon08CampaignUnlockSnapshotFor, parseOregon08ReplayContentVersion } from '../src/content/oregon-08-content-version';
import { createOregon09CampaignContentFromSnapshot } from '../src/content/oregon-09-campaign';
import { oregon09CampaignUnlockSnapshotFor, parseOregon09ReplayContentVersion } from '../src/content/oregon-09-content-version';
import { createOregon10CampaignContentFromSnapshot } from '../src/content/oregon-10-campaign';
import { oregon10CampaignUnlockSnapshotFor, parseOregon10ReplayContentVersion } from '../src/content/oregon-10-content-version';
import type { MississippiUnitUnlockContext } from '../src/content/mississippi-unit-unlocks';
import map01 from '../src/content/oregon-01.json';
import map02 from '../src/content/oregon-02.json';
import map03 from '../src/content/oregon-03.json';
import map04 from '../src/content/oregon-04.json';
import map05 from '../src/content/oregon-05.json';
import map06 from '../src/content/oregon-06.json';
import map07 from '../src/content/oregon-07.json';
import map08 from '../src/content/oregon-08.json';
import map09 from '../src/content/oregon-09.json';
import map10 from '../src/content/oregon-10.json';

const zeroUnlocks = 'grandpa0-sniper0-pyro0-salesman0';

const stages: readonly {
  scenarioId: string;
  level: number;
  versionPrefix: string;
  grid: readonly (readonly number[])[];
  dynamite: boolean;
  build: (completedScenarioIds: readonly string[], context: MississippiUnitUnlockContext) => ScenarioContent;
  replay: (contentVersion: string) => ScenarioContent | undefined;
}[] = [
  {
    scenarioId: 'campaign-oregon-01', level: 21, versionPrefix: 'gng-free-1.8.6-oregon-01-formal-v2',
    grid: map01.originalTileGrid, dynamite: false,
    build: createOregon01CampaignContent,
    replay: (version) => {
      const parsed = parseOregon01ReplayContentVersion(version);
      return parsed && createOregon01CampaignContent(parsed.completedScenarioIds, { globalLevel: parsed.globalLevel });
    },
  },
  {
    scenarioId: 'campaign-oregon-02', level: 22, versionPrefix: 'gng-free-1.8.6-oregon-02-formal-v1',
    grid: map02.originalTileGrid, dynamite: false,
    build: createOregon02CampaignContent,
    replay: (version) => {
      const parsed = parseOregon02ReplayContentVersion(version);
      return parsed && createOregon02CampaignContent(parsed.completedScenarioIds, { globalLevel: parsed.globalLevel });
    },
  },
  {
    scenarioId: 'campaign-oregon-03', level: 23, versionPrefix: 'gng-free-1.8.6-oregon-03-formal-v1',
    grid: map03.originalTileGrid, dynamite: false,
    build: createOregon03CampaignContent,
    replay: (version) => {
      const parsed = parseOregon03ReplayContentVersion(version);
      return parsed && createOregon03CampaignContent(parsed.completedScenarioIds, { globalLevel: parsed.globalLevel });
    },
  },
  {
    scenarioId: 'campaign-oregon-04', level: 24, versionPrefix: 'gng-free-1.8.6-oregon-04-formal-v1',
    grid: map04.originalTileGrid, dynamite: false,
    build: createOregon04CampaignContent,
    replay: (version) => {
      const parsed = parseOregon04ReplayContentVersion(version);
      return parsed && createOregon04CampaignContent(parsed.completedScenarioIds, { globalLevel: parsed.globalLevel });
    },
  },
  {
    scenarioId: 'campaign-oregon-05', level: 25, versionPrefix: 'gng-free-1.8.6-oregon-05-formal-v1',
    grid: map05.originalTileGrid, dynamite: true,
    build: createOregon05CampaignContent,
    replay: (version) => {
      const parsed = parseOregon05ReplayContentVersion(version);
      return parsed && createOregon05CampaignContent(parsed.completedScenarioIds, { globalLevel: parsed.globalLevel });
    },
  },
  {
    scenarioId: 'campaign-oregon-06', level: 26, versionPrefix: 'gng-free-1.8.6-oregon-06-formal-v1',
    grid: map06.originalTileGrid, dynamite: true,
    build: createOregon06CampaignContent,
    replay: (version) => {
      const parsed = parseOregon06ReplayContentVersion(version);
      return parsed && createOregon06CampaignContent(parsed.completedScenarioIds, { globalLevel: parsed.globalLevel });
    },
  },
  {
    scenarioId: 'campaign-oregon-07', level: 27, versionPrefix: 'gng-free-1.8.6-oregon-07-formal-v1',
    grid: map07.originalTileGrid, dynamite: true,
    build: (completed, context) => createOregon07CampaignContentFromSnapshot(oregon07CampaignUnlockSnapshotFor(completed, context)),
    replay: (version) => {
      const parsed = parseOregon07ReplayContentVersion(version);
      return parsed && createOregon07CampaignContentFromSnapshot(parsed.snapshot);
    },
  },
  {
    scenarioId: 'campaign-oregon-08', level: 28, versionPrefix: 'gng-free-1.8.6-oregon-08-formal-v1',
    grid: map08.originalTileGrid, dynamite: false,
    build: (completed, context) => createOregon08CampaignContentFromSnapshot(oregon08CampaignUnlockSnapshotFor(completed, context)),
    replay: (version) => {
      const parsed = parseOregon08ReplayContentVersion(version);
      return parsed && createOregon08CampaignContentFromSnapshot(parsed.snapshot);
    },
  },
  {
    scenarioId: 'campaign-oregon-09', level: 29, versionPrefix: 'gng-free-1.8.6-oregon-09-formal-v1',
    grid: map09.originalTileGrid, dynamite: true,
    build: (completed, context) => createOregon09CampaignContentFromSnapshot(oregon09CampaignUnlockSnapshotFor(completed, context)),
    replay: (version) => {
      const parsed = parseOregon09ReplayContentVersion(version);
      return parsed && createOregon09CampaignContentFromSnapshot(parsed.snapshot);
    },
  },
  {
    scenarioId: 'campaign-oregon-10', level: 30, versionPrefix: 'gng-free-1.8.6-oregon-10-formal-v1',
    grid: map10.originalTileGrid, dynamite: true,
    build: (completed, context) => createOregon10CampaignContentFromSnapshot(oregon10CampaignUnlockSnapshotFor(completed, context)),
    replay: (version) => {
      const parsed = parseOregon10ReplayContentVersion(version);
      return parsed && createOregon10CampaignContentFromSnapshot(parsed.snapshot);
    },
  },
];

const gatedMarkers = [
  { code: 100, type: 'sniper', threshold: 31 },
  { code: 101, type: 'grandpa', threshold: 21 },
  { code: 130, type: 'pyromaniac', threshold: 41 },
  { code: 131, type: 'salesman', threshold: 51 },
] as const;

const browserReplayFactories = [
  createBrowserGameForOregon01Replay,
  createBrowserGameForOregon02Replay,
  createBrowserGameForOregon03Replay,
  createBrowserGameForOregon04Replay,
  createBrowserGameForOregon05Replay,
  createBrowserGameForOregon06Replay,
  createBrowserGameForOregon07Replay,
  createBrowserGameForOregon08Replay,
  createBrowserGameForOregon09Replay,
  createBrowserGameForOregon10Replay,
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

async function initialView(content: ScenarioContent, expectedContentVersion: string): Promise<GameView> {
  assert.equal(content.contentVersion, expectedContentVersion);
  const session = await createGame({ scenarios: { [content.id]: content } }).open({
    scenarioId: content.id,
    contentVersion: expectedContentVersion,
    randomSeed: 21,
    mode: 'formal',
  });
  const view = session.observe();
  session.close();
  return view;
}

test('Oregon levels 21–30 expose TDM hires by stage threshold and preserve both replay generations', async () => {
  for (const stage of stages) {
    const currentContent = stage.build([], { globalLevel: stage.level });
    const currentVersion = currentContent.contentVersion!;
    assert.ok(currentVersion.endsWith(`-level${stage.level}${stage.dynamite ? '-dynamite0' : ''}`),
      `${stage.scenarioId} records its stage level`);

    const currentView = await initialView(currentContent, currentVersion);
    const hires = hiredUnits(currentView);
    for (const { code, type, threshold } of gatedMarkers) {
      const expected = stage.level >= threshold ? markerCount(stage.grid, code) : 0;
      assert.equal(hires.filter((unit) => unit.type === type).length, expected,
        `${stage.scenarioId} raw ${code} markers match the APK threshold`);
    }
    assert.equal(currentContent.dynamite?.unlocked ?? false, false,
      `${stage.scenarioId} stage availability does not unlock Dynamite`);

    const reconstructed = stage.replay(currentVersion);
    assert.ok(reconstructed, `${stage.scenarioId} accepts its new content version`);
    const replayView = await initialView(reconstructed!, currentVersion);
    assert.deepEqual(unitSnapshot(hiredUnits(replayView)), unitSnapshot(hires),
      `${stage.scenarioId} new replay preserves its exact hire set`);

    const oldContent = stage.build([], {});
    const oldVersion = oldContent.contentVersion!;
    assert.equal(oldVersion, `${stage.versionPrefix}-${zeroUnlocks}${stage.dynamite ? '-dynamite0' : ''}`);
    const oldView = await initialView(oldContent, oldVersion);
    const oldHires = hiredUnits(oldView);
    assert.equal(oldHires.some(({ type }) => type === 'grandpa'), false,
      `${stage.scenarioId} old content keeps its milestone-only Grandpa state`);
    assert.equal(oldHires.some(({ type }) => type === 'sniper'), false,
      `${stage.scenarioId} old content does not inherit a newer threshold`);

    const oldReplayContent = stage.replay(oldVersion);
    assert.ok(oldReplayContent, `${stage.scenarioId} accepts its historical content version`);
    const oldReplayView = await initialView(oldReplayContent!, oldVersion);
    assert.deepEqual(unitSnapshot(hiredUnits(oldReplayView)), unitSnapshot(oldHires),
      `${stage.scenarioId} historical replay reconstructs its exact legacy hire set`);
  }
});

test('Oregon levels 21–30 browser replay factories preserve historical milestone-only hires', async () => {
  for (const [index, stage] of stages.entries()) {
    const historicalContent = stage.build([], {});
    const version = historicalContent.contentVersion!;
    const expected = await initialView(historicalContent, version);
    const session = await browserReplayFactories[index]!(version).open({
      scenarioId: stage.scenarioId,
      contentVersion: version,
      mode: 'free',
      difficulty: 'medium',
      randomSeed: stage.level,
    });

    try {
      assert.deepEqual(
        unitSnapshot(hiredUnits(session.observe())),
        unitSnapshot(hiredUnits(expected)),
        `${stage.scenarioId} browser replay does not inherit newer profile availability`,
      );
      assert.equal(hiredUnits(session.observe()).some(({ type }) => type === 'grandpa'), false,
        `${stage.scenarioId} historical content does not gain the level 21 Grandpa threshold`);
    } finally {
      session.close();
    }
  }
});
