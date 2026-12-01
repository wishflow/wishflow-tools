import assert from 'node:assert/strict';
import test from 'node:test';
import { createBrowserGame } from '../src/bootstrap/browser';
import { officialCampaignStages } from '../src/content/official-campaign';
import { createActiveGunslinger } from '../src/content/new-mexico-unit-entities';
import map from '../src/content/nevada-04.json';
import { createNevada04Dynamite } from '../src/content/nevada-04-dynamite';
import { createNevada04MapScene } from '../src/content/nevada-04-scene';
import { nevada04CampaignSpawnLocations } from '../src/content/nevada-04-spawn-locations';
import { createNevada04SteamerUnits } from '../src/content/nevada-04-steamer';
import { createNevada04MapUnits } from '../src/content/nevada-04-units';
import { createGame, type ScenarioContent } from '../src/game';
import {
  createPlayerMapCollisionBoxes,
  PLAYER_UNIT_COLLIDER_FINE,
  PLAYER_STATIC_COLLISION_BOUNDS_BY_TDM_CODE,
} from '../src/game/player-collision-geometry';

const FINE_PER_CELL = 7_680;

function coordinatesForCode(code: number): number[][] {
  return map.originalTileGrid.flatMap((row, y) => row.flatMap((value, x) => value === code ? [[x, y]] : []));
}

async function openHooverValleyWithUnits(id: string, units: ScenarioContent['units']) {
  const scene = createNevada04MapScene();
  const content: ScenarioContent = {
    id,
    title: { en: 'Hoover Valley collision test', zh: '胡佛谷碰撞测试' },
    map: scene,
    originalTileGrid: map.originalTileGrid,
    units,
  };
  return createGame({ scenarios: { [id]: content } }).open({ scenarioId: id });
}

test('Hoover Valley uses the APK scenery assets at the original marker cells', () => {
  const scene = createNevada04MapScene();
  const expected = [
    [68, 'e_1x1_cactus_a', [[28, 4], [9, 7]]],
    [69, 'e_1x1_rocks_a', [[26, 0], [31, 0], [6, 7], [7, 14], [29, 16], [31, 20], [22, 23], [29, 23]]],
    [70, 'e_1x1_rocks_b', [[28, 1], [20, 15]]],
    [71, 'e_1x1_tree', [[1, 0], [16, 0], [29, 5], [21, 7], [15, 8], [0, 16], [9, 21], [31, 23]]],
    [72, 'b_1x1_stake', [[3, 1], [9, 1]]],
    [73, 'e_1x1_cactus_b', [[17, 1], [5, 4], [2, 14], [28, 15]]],
    [74, 'b_1x1_windmill', [[8, 20]]],
    [76, 'e_1x1_bush', [[20, 4], [19, 14], [8, 21]]],
    [77, 'e_1x2_bones', [[1, 7], [29, 20]]],
    [113, 'b_3x2_fort', [[6, 21]]],
    [114, 'b_2x1_tipi', [[1, 2]]],
    [116, 'b_2x1_shack', [[18, 21]]],
    [117, 'b_1x1_tipi_small', [[8, 0], [3, 2], [3, 6]]],
    [118, 'e_1x1_tree_stump', [[15, 5], [19, 7]]],
    [126, 'e_1x1_rocks_water', [[28, 8], [28, 12]]],
  ] as const;

  assert.equal(scene.decorations?.length, 42);
  for (const [code, asset, cells] of expected) {
    assert.deepEqual(coordinatesForCode(code), cells, `TDM code ${code} source cells`);
    assert.deepEqual(
      scene.decorations?.filter((decoration) => decoration.asset === asset).map(({ cell }) => [cell.x, cell.y]),
      cells,
      `TDM code ${code} maps to ${asset}`,
    );
  }
  assert.deepEqual([112, 113, 114].map((code) => coordinatesForCode(code).length), [0, 1, 1],
    'Hoover Valley has Fort and Tipi locations but no Saloon');
  assert.equal(scene.originalTileGrid, map.originalTileGrid);
});

test('Hoover Valley instantiates APK starting units with their source type, activity, and cell', () => {
  const units = createNevada04MapUnits(() => true);
  const expected = [
    ['gunslinger', 4, [[9, 6], [20, 6], [3, 14], [15, 21], [18, 23]]],
    ['mexican', 4, [[27, 5], [17, 7], [5, 14], [20, 14], [19, 21]]],
    ['cannon', 4, [[4, 20], [4, 22], [9, 23]]],
    ['indian', 4, [[2, 1], [6, 1], [2, 4], [7, 6]]],
    ['grandpa', 4, [[15, 1], [19, 15], [25, 15], [10, 20]]],
    ['sniper', 5, [[25, 6]]],
    ['pyromaniac', 4, [[20, 3], [7, 15], [24, 19]]],
    ['salesman', 4, [[28, 16]]],
  ] as const;

  assert.equal(units.length, 26);
  for (const [type, activity, cells] of expected) {
    assert.deepEqual(
      units.filter((unit) => unit.type === type && unit.activity === activity).map(({ cell }) => [cell.x, cell.y]),
      cells,
      `${type} activity ${activity} placements`,
    );
  }
  assert.equal(units.filter(({ type, activity }) => type === 'sniper' && activity === 4).length, 0,
    'the map contains one active sniper and no sleeping sniper marker');
});

test('Hoover Valley dynamite pair follows the unlock state and APK pairing cells', () => {
  const locked = createNevada04Dynamite(false);
  const unlocked = createNevada04Dynamite(true);
  assert.equal(locked.unlocked, false);
  assert.equal(unlocked.unlocked, true);
  assert.deepEqual(unlocked.pairs, [{
    id: 'dynamite-1', triggerCell: { x: 11, y: 7 }, boxCell: { x: 11, y: 9 },
  }]);

  const scene = createNevada04MapScene();
  const lockedBoxes = createPlayerMapCollisionBoxes(map.originalTileGrid, scene.decorations, locked);
  const unlockedBoxes = createPlayerMapCollisionBoxes(map.originalTileGrid, scene.decorations, unlocked);
  assert.equal(lockedBoxes.some(({ sourceTdmCode }) => sourceTdmCode === 102 || sourceTdmCode === 110), false);
  assert.deepEqual(
    unlockedBoxes.filter(({ sourceTdmCode }) => sourceTdmCode === 102 || sourceTdmCode === 110)
      .map(({ sourceTdmCode, sourceCell }) => [sourceTdmCode, sourceCell?.x, sourceCell?.y]),
    [[102, 11, 7], [110, 11, 9]],
  );
});

test('Hoover Valley exposes only its APK Fort and Tipi spawn locations', () => {
  assert.deepEqual(nevada04CampaignSpawnLocations.map(({ id, spawnLocationType, cell }) => [
    id, spawnLocationType, cell.x, cell.y,
  ]), [
    ['tipi-1-2', 3, 1, 2],
    ['fort-6-21', 2, 6, 21],
  ]);
});

test('Hoover Valley steamer has four contiguous APK components in one water movement group', () => {
  const units = createNevada04SteamerUnits();
  assert.deepEqual(units.map(({ type, activity, cell }) => [type, activity, cell.x, cell.y]), [
    ['steamer-30', 5, 27, 10],
    ['steamer-31', 5, 28, 10],
    ['steamer-32', 4, 29, 10],
    ['steamer-33', 5, 30, 10],
  ]);
  assert.equal(new Set(units.map(({ movementGroupId }) => movementGroupId)).size, 1);
  assert.ok(units.every((unit) => unit.movementAxis === 'horizontal' && unit.movementSurface === 'water'));
  assert.ok(units.every(({ collisionBoxFine }) => collisionBoxFine !== undefined));
});

test('Hoover Valley formal session includes the TDM steamer group', async () => {
  const stage = officialCampaignStages.find(({ globalLevel }) => globalLevel === 44);
  assert.ok(stage, 'Hoover Valley is registered as formal Level 44');
  const game = createBrowserGame(officialCampaignStages.map(({ scenarioId }) => scenarioId));
  const session = await game.open({
    scenarioId: stage.scenarioId,
    mode: 'formal',
    difficulty: 'easy',
    randomSeed: 44,
  });

  try {
    const steamer = session.observe().units.filter(({ movementGroupId }) => (
      movementGroupId === 'nevada-04-steamer-27-10'
    ));
    assert.deepEqual(steamer.map(({ type, cell }) => [type, cell.x, cell.y]), [
      ['steamer-30', 27, 10],
      ['steamer-31', 28, 10],
      ['steamer-32', 29, 10],
      ['steamer-33', 30, 10],
    ]);
  } finally {
    session.close();
  }
});

test('Hoover Valley static TDM markers generate their APK collision footprints', () => {
  const scene = createNevada04MapScene();
  const boxes = createPlayerMapCollisionBoxes(map.originalTileGrid, scene.decorations, createNevada04Dynamite(false));
  const expectedCounts = new Map([
    [68, 2], [69, 8], [70, 2], [71, 8], [72, 2], [73, 4], [74, 1], [76, 3], [77, 2],
    [113, 1], [114, 1], [116, 1], [117, 3], [118, 2], [126, 2],
  ]);
  const actualCounts = new Map<number, number>();
  for (const { sourceTdmCode } of boxes) {
    if (sourceTdmCode === undefined) continue;
    actualCounts.set(sourceTdmCode, (actualCounts.get(sourceTdmCode) ?? 0) + 1);
  }
  assert.deepEqual(
    [...actualCounts.entries()].sort(([left], [right]) => left - right),
    [...expectedCounts.entries()].sort(([left], [right]) => left - right),
  );

  for (const code of expectedCounts.keys()) {
    const actualCells = boxes.filter((box) => box.sourceTdmCode === code)
      .map((box) => [box.sourceCell!.x, box.sourceCell!.y]);
    assert.deepEqual(actualCells, coordinatesForCode(code), `raw${code} collision boxes stay on source cells`);
    const expectedBounds = PLAYER_STATIC_COLLISION_BOUNDS_BY_TDM_CODE[code]!;
    for (const box of boxes.filter((candidate) => candidate.sourceTdmCode === code)) {
      const cell = box.sourceCell!;
      assert.deepEqual({
        x: box.x - (cell.x * FINE_PER_CELL),
        y: box.y - (cell.y * FINE_PER_CELL),
        width: box.width,
        height: box.height,
      }, expectedBounds, `raw${code} uses the APK-derived collision footprint`);
    }
  }
});

test('Hoover Valley GameSession stops a player at the raw118 tree-stump collision edge', async () => {
  const mover = createActiveGunslinger({ x: 12, y: 5 }, 4401);
  const units = createNevada04MapUnits(() => true);
  const session = await openHooverValleyWithUnits('hoover-valley-tree-stump-collision', [mover, ...units]);
  assert.equal(session.submitIntent({ type: 'select-at', x: 12.5, y: 5.5 }), true);
  session.advance({ deltaMs: 0 });
  assert.equal(session.submitIntent({ type: 'move-unit', targetX: 19.5, targetY: 5.75 }), true);

  let view = session.observe();
  for (let frame = 0; frame < 50; frame += 1) view = session.advance({ deltaMs: 100 });

  const player = view.units.find(({ id }) => id === mover.id);
  assert.ok(player);
  const playerRight = player.positionFine.x + PLAYER_UNIT_COLLIDER_FINE.x + PLAYER_UNIT_COLLIDER_FINE.width;
  const stumpLeft = (15 * FINE_PER_CELL) + 1_920;
  assert.ok(player.positionFine.x > 12 * FINE_PER_CELL, 'player crosses the open path before the stump');
  assert.ok(playerRight <= stumpLeft, `raw118 tree stump blocks at its APK edge: ${playerRight} <= ${stumpLeft}`);
  assert.ok(stumpLeft - playerRight < 2_000, 'player reaches the tree-stump boundary');
});

test('Hoover Valley GameSession keeps the raw97 sleeping hire as a movement blocker', async () => {
  const mapUnits = createNevada04MapUnits(() => true);
  const sleepingMexican = mapUnits.find(({ type, activity, cell }) => (
    type === 'mexican' && activity === 4 && cell.x === 27 && cell.y === 5
  ));
  assert.ok(sleepingMexican);
  const player = createActiveGunslinger({ x: 24, y: 5 }, 4402);
  const session = await openHooverValleyWithUnits('hoover-valley-sleeping-hire-collision', [player, sleepingMexican]);
  assert.equal(session.submitIntent({ type: 'select-at', x: 24.5, y: 5.5 }), true);
  session.advance({ deltaMs: 0 });
  assert.equal(session.submitIntent({ type: 'move-unit', targetX: 30.5, targetY: 5.75 }), true);

  let view = session.observe();
  for (let frame = 0; frame < 50; frame += 1) view = session.advance({ deltaMs: 100 });

  const movedPlayer = view.units.find(({ id }) => id === player.id);
  const movedSleepingMexican = view.units.find(({ id }) => id === sleepingMexican.id);
  assert.ok(movedPlayer && movedSleepingMexican);
  const playerRight = movedPlayer.positionFine.x + PLAYER_UNIT_COLLIDER_FINE.x + PLAYER_UNIT_COLLIDER_FINE.width;
  const sleeperLeft = movedSleepingMexican.positionFine.x + PLAYER_UNIT_COLLIDER_FINE.x;
  assert.ok(playerRight <= sleeperLeft,
    `raw97 activity-4 unit blocks movement: ${playerRight} <= ${sleeperLeft}`);
  assert.ok(sleeperLeft - playerRight < 2_000, 'player reaches the sleeper collision boundary');
});
