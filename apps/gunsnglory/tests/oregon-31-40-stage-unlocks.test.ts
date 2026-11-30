import assert from 'node:assert/strict';
import test from 'node:test';
import { createGame, type GameView, type ScenarioContent, type UnitView } from '../src/game';
import type { MississippiUnitUnlockContext } from '../src/content/mississippi-unit-unlocks';
import { createOregon11CampaignContent, createOregon11CampaignContentFromSnapshot } from '../src/content/oregon-11-campaign';
import { parseOregon11ReplayContentVersion } from '../src/content/oregon-11-content-version';
import { createDakota02CampaignContent, createDakota02CampaignContentFromSnapshot } from '../src/content/dakota-02-campaign';
import { parseDakota02ReplayContentVersion } from '../src/content/dakota-02-content-version';
import { createDakota03CampaignContent, createDakota03CampaignContentFromSnapshot } from '../src/content/dakota-03-campaign';
import { parseDakota03ReplayContentVersion } from '../src/content/dakota-03-content-version';
import { createDakota04CampaignContent, createDakota04CampaignContentFromSnapshot } from '../src/content/dakota-04-campaign';
import { parseDakota04ReplayContentVersion } from '../src/content/dakota-04-content-version';
import { createDakota05CampaignContent, createDakota05CampaignContentFromSnapshot } from '../src/content/dakota-05-campaign';
import { parseDakota05ReplayContentVersion } from '../src/content/dakota-05-content-version';
import { createDakota06CampaignContent, createDakota06CampaignContentFromSnapshot } from '../src/content/dakota-06-campaign';
import { parseDakota06ReplayContentVersion } from '../src/content/dakota-06-content-version';
import { createDakota07CampaignContent, createDakota07CampaignContentFromSnapshot } from '../src/content/dakota-07-campaign';
import { parseDakota07ReplayContentVersion } from '../src/content/dakota-07-content-version';
import { createDakota08CampaignContent, createDakota08CampaignContentFromSnapshot } from '../src/content/dakota-08-campaign';
import { parseDakota08ReplayContentVersion } from '../src/content/dakota-08-content-version';
import { createDakota09CampaignContent, createDakota09CampaignContentFromSnapshot } from '../src/content/dakota-09-campaign';
import { parseDakota09ReplayContentVersion } from '../src/content/dakota-09-content-version';
import { createDakota10CampaignContent, createDakota10CampaignContentFromSnapshot } from '../src/content/dakota-10-campaign';
import { parseDakota10ReplayContentVersion } from '../src/content/dakota-10-content-version';
import {
  createBrowserGameForOregon11Replay,
  createBrowserGameForDakota02Replay,
  createBrowserGameForDakota03Replay,
  createBrowserGameForDakota04Replay,
  createBrowserGameForDakota05Replay,
  createBrowserGameForDakota06Replay,
  createBrowserGameForDakota07Replay,
  createBrowserGameForDakota08Replay,
  createBrowserGameForDakota09Replay,
  createBrowserGameForDakota10Replay,
} from '../src/bootstrap/browser';
import map31 from '../src/content/oregon-11.json';
import map32 from '../src/content/dakota-02.json';
import map33 from '../src/content/dakota-03.json';
import map34 from '../src/content/dakota-04.json';
import map35 from '../src/content/dakota-05.json';
import map36 from '../src/content/dakota-06.json';
import map37 from '../src/content/dakota-07.json';
import map38 from '../src/content/dakota-08.json';
import map39 from '../src/content/dakota-09.json';
import map40 from '../src/content/dakota-10.json';

const zeroUnlocks = 'grandpa0-sniper0-pyro0-salesman0';

const stages: readonly {
  scenarioId: string;
  level: number;
  versionPrefix: string;
  grid: readonly (readonly number[])[];
  dynamite: boolean;
  build: (completedScenarioIds: readonly string[], context: MississippiUnitUnlockContext) => ScenarioContent;
  replay: (contentVersion: string) => ScenarioContent | undefined;
  browserReplay: (contentVersion: string) => ReturnType<typeof createBrowserGameForOregon11Replay>;
}[] = [
  {
    scenarioId: 'campaign-oregon-11', level: 31, versionPrefix: 'gng-free-1.8.6-oregon-11-formal-v1',
    grid: map31.originalTileGrid, dynamite: true,
    build: (completed, context) => createOregon11CampaignContent(completed, context),
    replay: (version) => {
      const parsed = parseOregon11ReplayContentVersion(version);
      return parsed && createOregon11CampaignContentFromSnapshot(parsed.snapshot);
    },
    browserReplay: createBrowserGameForOregon11Replay,
  },
  {
    scenarioId: 'campaign-dakota-02', level: 32, versionPrefix: 'gng-free-1.8.6-dakota-02-formal-v1',
    grid: map32.originalTileGrid, dynamite: false,
    build: (completed, context) => createDakota02CampaignContent(completed, context),
    replay: (version) => {
      const parsed = parseDakota02ReplayContentVersion(version);
      return parsed && createDakota02CampaignContentFromSnapshot(parsed.snapshot);
    },
    browserReplay: createBrowserGameForDakota02Replay,
  },
  {
    scenarioId: 'campaign-dakota-03', level: 33, versionPrefix: 'gng-free-1.8.6-dakota-03-formal-v1',
    grid: map33.originalTileGrid, dynamite: false,
    build: (completed, context) => createDakota03CampaignContent(completed, context),
    replay: (version) => {
      const parsed = parseDakota03ReplayContentVersion(version);
      return parsed && createDakota03CampaignContentFromSnapshot(parsed.snapshot);
    },
    browserReplay: createBrowserGameForDakota03Replay,
  },
  {
    scenarioId: 'campaign-dakota-04', level: 34, versionPrefix: 'gng-free-1.8.6-dakota-04-formal-v1',
    grid: map34.originalTileGrid, dynamite: true,
    build: (completed, context) => createDakota04CampaignContent(completed, context),
    replay: (version) => {
      const parsed = parseDakota04ReplayContentVersion(version);
      return parsed && createDakota04CampaignContentFromSnapshot(parsed.snapshot);
    },
    browserReplay: createBrowserGameForDakota04Replay,
  },
  {
    scenarioId: 'campaign-dakota-05', level: 35, versionPrefix: 'gng-free-1.8.6-dakota-05-formal-v1',
    grid: map35.originalTileGrid, dynamite: false,
    build: (completed, context) => createDakota05CampaignContent(completed, context),
    replay: (version) => {
      const parsed = parseDakota05ReplayContentVersion(version);
      return parsed && createDakota05CampaignContentFromSnapshot(parsed.snapshot);
    },
    browserReplay: createBrowserGameForDakota05Replay,
  },
  {
    scenarioId: 'campaign-dakota-06', level: 36, versionPrefix: 'gng-free-1.8.6-dakota-06-formal-v1',
    grid: map36.originalTileGrid, dynamite: true,
    build: (completed, context) => createDakota06CampaignContent(completed, context),
    replay: (version) => {
      const parsed = parseDakota06ReplayContentVersion(version);
      return parsed && createDakota06CampaignContentFromSnapshot(parsed.snapshot);
    },
    browserReplay: createBrowserGameForDakota06Replay,
  },
  {
    scenarioId: 'campaign-dakota-07', level: 37, versionPrefix: 'gng-free-1.8.6-dakota-07-formal-v1',
    grid: map37.originalTileGrid, dynamite: false,
    build: (completed, context) => createDakota07CampaignContent(completed, context),
    replay: (version) => {
      const parsed = parseDakota07ReplayContentVersion(version);
      return parsed && createDakota07CampaignContentFromSnapshot(parsed.snapshot);
    },
    browserReplay: createBrowserGameForDakota07Replay,
  },
  {
    scenarioId: 'campaign-dakota-08', level: 38, versionPrefix: 'gng-free-1.8.6-dakota-08-formal-v1',
    grid: map38.originalTileGrid, dynamite: true,
    build: (completed, context) => createDakota08CampaignContent(completed, context),
    replay: (version) => {
      const parsed = parseDakota08ReplayContentVersion(version);
      return parsed && createDakota08CampaignContentFromSnapshot(parsed.snapshot);
    },
    browserReplay: createBrowserGameForDakota08Replay,
  },
  {
    scenarioId: 'campaign-dakota-09', level: 39, versionPrefix: 'gng-free-1.8.6-dakota-09-formal-v1',
    grid: map39.originalTileGrid, dynamite: false,
    build: (completed, context) => createDakota09CampaignContent(completed, context),
    replay: (version) => {
      const parsed = parseDakota09ReplayContentVersion(version);
      return parsed && createDakota09CampaignContentFromSnapshot(parsed.snapshot);
    },
    browserReplay: createBrowserGameForDakota09Replay,
  },
  {
    scenarioId: 'campaign-dakota-10', level: 40, versionPrefix: 'gng-free-1.8.6-dakota-10-formal-v1',
    grid: map40.originalTileGrid, dynamite: true,
    build: (completed, context) => createDakota10CampaignContent(completed, context),
    replay: (version) => {
      const parsed = parseDakota10ReplayContentVersion(version);
      return parsed && createDakota10CampaignContentFromSnapshot(parsed.snapshot);
    },
    browserReplay: createBrowserGameForDakota10Replay,
  },
];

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

async function initialView(content: ScenarioContent, expectedContentVersion: string): Promise<GameView> {
  assert.equal(content.contentVersion, expectedContentVersion);
  const session = await createGame({ scenarios: { [content.id]: content } }).open({
    scenarioId: content.id,
    contentVersion: expectedContentVersion,
    randomSeed: 31,
    mode: 'formal',
  });
  const view = session.observe();
  session.close();
  return view;
}

test('Oregon level 31 and Dakota levels 32–40 expose every TDM hire at its availability threshold', async () => {
  for (const stage of stages) {
    const content = stage.build([], { globalLevel: stage.level });
    const version = content.contentVersion!;
    assert.ok(version.endsWith(`-level${stage.level}${stage.dynamite ? '-dynamite0' : ''}`),
      `${stage.scenarioId} records its stage level`);
    const view = await initialView(content, version);
    const hires = hiredUnits(view);

    for (const { code, type, threshold } of gatedMarkers) {
      const expected = stage.level >= threshold ? markerCount(stage.grid, code) : 0;
      assert.equal(hires.filter((unit) => unit.type === type).length, expected,
        `${stage.scenarioId} raw ${code} markers match the APK threshold`);
    }
    assert.equal(content.dynamite?.unlocked ?? false, false,
      `${stage.scenarioId} stage availability does not unlock Dynamite`);
    assert.equal(new Set(hires.map(({ id }) => id)).size, hires.length,
      `${stage.scenarioId} creates one unique unit per enabled TDM hire marker`);

    const replayContent = stage.replay(version);
    assert.ok(replayContent, `${stage.scenarioId} accepts its stage-aware content version`);
    const replayView = await initialView(replayContent!, version);
    assert.deepEqual(unitSnapshot(hiredUnits(replayView)), unitSnapshot(hires),
      `${stage.scenarioId} replay preserves its exact fresh hire set`);
  }
});

test('Oregon level 31 and Dakota levels 32–40 browser replay factories keep historical snapshots unchanged', async () => {
  for (const stage of stages) {
    const oldContent = stage.build([], {});
    const oldVersion = oldContent.contentVersion!;
    assert.equal(oldVersion, `${stage.versionPrefix}-${zeroUnlocks}${stage.dynamite ? '-dynamite0' : ''}`,
      `${stage.scenarioId} keeps the previous milestone-only content version`);
    const expected = await initialView(oldContent, oldVersion);
    const session = await stage.browserReplay(oldVersion).open({
      scenarioId: stage.scenarioId,
      contentVersion: oldVersion,
      mode: 'free',
      difficulty: 'medium',
      randomSeed: stage.level,
    });

    try {
      assert.deepEqual(unitSnapshot(hiredUnits(session.observe())), unitSnapshot(hiredUnits(expected)),
        `${stage.scenarioId} browser replay does not inherit current availability`);
    } finally {
      session.close();
    }
  }
});
