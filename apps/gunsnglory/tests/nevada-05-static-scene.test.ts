import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import map from '../src/content/nevada-05.json';
import { createNevada05MapScene } from '../src/content/nevada-05-scene';
import { nevada05CampaignSpawnLocations } from '../src/content/nevada-05-spawn-locations';
import { createNevada05MapUnits } from '../src/content/nevada-05-units';
import { createGame, type GameView, type ScenarioContent } from '../src/game';
import { createDakotaBackgroundCollisionCodes } from '../src/content/dakota-background-collision';
import { createPlayerMapCollisionBoxes } from '../src/game/player-collision-geometry';
import { PLAYER_STATIC_COLLISION_BOUNDS_BY_TDM_CODE } from '../src/game/player-collision-geometry';
import { drawGame, type GameImages } from '../src/render/canvas-renderer';
import { deriveOriginalBackgroundCodesForTest, deriveOriginalTdmMapDrawCommands } from './helpers/terrain-render-reference';
import { nevada04PreviewWave } from '../src/content/nevada-04-campaign-rules';

const appRoot = path.resolve(import.meta.dirname, '..');

function coordinatesForCode(grid: readonly (readonly number[])[], code: number): number[][] {
  return grid.flatMap((row, y) => row.flatMap((value, x) => value === code ? [[x, y]] : []));
}

function recordProductionDraws(view: GameView): string[] {
  const assetByImage = new WeakMap<object, string>();
  const imageByAsset = new Map<string, HTMLImageElement>();
  const images = new Proxy({} as GameImages, {
    get(_target, key) {
      if (typeof key !== 'string') return undefined;
      let image = imageByAsset.get(key);
      if (!image) {
        image = { naturalWidth: 2_048, naturalHeight: 2_048 } as HTMLImageElement;
        imageByAsset.set(key, image);
        assetByImage.set(image, key);
      }
      return image;
    },
  });
  const draws: string[] = [];
  const context = new Proxy({} as CanvasRenderingContext2D, {
    get(_target, key) {
      if (key === 'canvas') return { width: 1_024, height: 576 };
      if (key === 'globalAlpha') return 1;
      if (key === 'drawImage') return (image: object) => draws.push(assetByImage.get(image) ?? '<unknown>');
      if (key === 'measureText') return (text: string) => ({ width: text.length * 6 });
      return () => undefined;
    },
    set() { return true; },
  });
  drawGame(context, view, images, 1, undefined, true);
  return draws;
}

function createSceneScenario(): ScenarioContent {
  return {
    id: 'railroad-crossing-static-scene-test',
    formalSettlementSupported: true,
    title: { en: 'Railroad Crossing static scene test', zh: '铁路交叉口静态场景测试' },
    map: createNevada05MapScene(),
    originalTileGrid: map.originalTileGrid,
    units: createNevada05MapUnits(() => true),
    previewWave: nevada04PreviewWave,
  };
}

test('Railroad Crossing retains all APK TDM cells and Nevada terrain/street commands', () => {
  const fixture = readFileSync(path.join(appRoot, 'tests/fixtures/td_map_48.tdm'));
  const publicMap = readFileSync(path.join(appRoot, 'public/content/maps/td_map_48.tdm'));
  assert.deepEqual(publicMap, fixture, 'the public TDM is copied byte-for-byte from the test fixture');
  assert.deepEqual([...fixture.subarray(0, 2)], [32, 24]);
  const raw = Array.from({ length: 24 }, (_, y) => Array.from(fixture.subarray(2 + y * 32, 2 + (y + 1) * 32)));
  assert.deepEqual(map.originalTileGrid, raw);
  assert.deepEqual({ width: map.map.width, height: map.map.height, tileSize: map.map.tileSize }, {
    width: 32, height: 24, tileSize: 32,
  });

  const expected = deriveOriginalTdmMapDrawCommands({ originalTileGrid: raw });
  assert.deepEqual(map.map.background, expected.background);
  assert.deepEqual(map.map.streets, expected.streets);
  assert.equal(map.map.background.length, 768);
  assert.equal(map.map.streets.length, 118);
  const scene = createNevada05MapScene();
  assert.deepEqual(scene.backgroundCollisionCodes, deriveOriginalBackgroundCodesForTest(map));
  assert.deepEqual(scene.backgroundCollisionCodes, createDakotaBackgroundCollisionCodes(map.map));

  const collisionBoxes = createPlayerMapCollisionBoxes(map.originalTileGrid, scene.decorations, undefined);
  for (const code of [68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 94, 95, 112, 113, 114, 116, 117, 118]) {
    assert.equal(
      collisionBoxes.filter(({ sourceTdmCode }) => sourceTdmCode === code).length,
      coordinatesForCode(map.originalTileGrid, code).length,
      `raw ${code} static object collision count matches its TDM count`,
    );
  }

  const referencedAssets = new Set([
    ...map.map.background.map(({ asset }) => asset),
    ...map.map.streets.map(({ asset }) => asset),
    ...(scene.decorations ?? []).map(({ asset }) => asset),
  ]);
  for (const asset of referencedAssets) {
    assert.ok(existsSync(path.join(appRoot, `public/assets/hdpi/${asset}.png`)), `missing APK-derived asset ${asset}`);
  }
  const expectedDecorationAssetByCode: Readonly<Record<number, string>> = {
    68: 'e_1x1_cactus_a', 69: 'e_1x1_rocks_a', 70: 'e_1x1_rocks_b', 71: 'e_1x1_tree',
    72: 'b_1x1_stake', 73: 'e_1x1_cactus_b', 74: 'b_1x1_windmill', 75: 'b_1x1_watertower',
    76: 'e_1x1_bush', 77: 'e_1x2_bones', 112: 'b_3x2_saloon', 113: 'b_3x2_fort',
    114: 'b_2x1_tipi', 116: 'b_2x1_shack', 117: 'b_1x1_tipi_small', 118: 'e_1x1_tree_stump',
  };
  for (const [codeText, asset] of Object.entries(expectedDecorationAssetByCode)) {
    const code = Number(codeText);
    const decorations = scene.decorations?.filter(({ cell }) => map.originalTileGrid[cell.y]?.[cell.x] === code) ?? [];
    assert.deepEqual(decorations.map(({ asset: actual, cell }) => `${actual}@${cell.x},${cell.y}`),
      coordinatesForCode(map.originalTileGrid, code).map(([x, y]) => `${asset}@${x},${y}`),
      `raw ${code} maps every marker to the APK-derived object asset and source cell`);
  }
  assert.equal(scene.decorations?.length, 43);
  assert.equal(scene.decorations?.some(({ cell }) => map.originalTileGrid[cell.y]?.[cell.x] === 78), false,
    'unmapped raw 78 remains default background data, not a fabricated object');
  assert.deepEqual(scene.decorations?.find(({ cell }) => cell.x === 30 && cell.y === 21), {
    asset: 'b_3x2_saloon', cell: { x: 30, y: 21 }, anchorOffsetY: -0.3,
  });
  assert.deepEqual(scene.decorations?.find(({ cell }) => cell.x === 29 && cell.y === 2), {
    asset: 'b_3x2_fort', cell: { x: 29, y: 2 }, anchorOffsetY: -0.3,
  });
  assert.deepEqual(scene.decorations?.find(({ cell }) => cell.x === 1 && cell.y === 2), {
    asset: 'b_2x1_tipi', cell: { x: 1, y: 2 }, anchorOffsetX: -0.5, anchorOffsetY: -0.3,
  });
  assert.deepEqual(scene.decorations?.find(({ cell }) => cell.x === 5 && cell.y === 22), {
    asset: 'b_2x1_shack', cell: { x: 5, y: 22 }, anchorOffsetX: -0.5,
    fieldBlockBounds: { left: -1, right: 1, top: 0, bottom: 0 },
  });
  assert.deepEqual(scene.decorations?.find(({ cell }) => cell.x === 17 && cell.y === 1), {
    asset: 'e_1x2_bones', cell: { x: 17, y: 1 }, fieldBlockBounds: { left: 0, right: 0, top: -1, bottom: 0 },
  });
  for (const code of [112, 113, 114, 116]) {
    const [x, y] = coordinatesForCode(map.originalTileGrid, code)[0]!;
    const box = collisionBoxes.find(({ sourceTdmCode, sourceCell }) => (
      sourceTdmCode === code && sourceCell?.x === x && sourceCell.y === y
    ));
    const expectedBounds = PLAYER_STATIC_COLLISION_BOUNDS_BY_TDM_CODE[code]!;
    assert.deepEqual({
      x: box?.x, y: box?.y, width: box?.width, height: box?.height,
    }, {
      x: x * 7_680 + expectedBounds.x,
      y: y * 7_680 + expectedBounds.y,
      width: expectedBounds.width,
      height: expectedBounds.height,
    }, `raw ${code} building retains the shared APK collision footprint`);
  }
  const preview = readFileSync(path.join(appRoot, 'public/assets/menu/gng_levelmap_48.png'));
  assert.deepEqual([preview.readUInt32BE(16), preview.readUInt32BE(20)], [91, 84]);
});

test('Railroad Crossing static objects, spawn buildings and both vertical trains follow TDM markers', () => {
  const grid = map.originalTileGrid;
  assert.deepEqual([40, 41, 42, 43].map((code) => coordinatesForCode(grid, code)), [
    [[15, 0]], [[16, 0]], [[15, 23]], [[16, 23]],
  ]);
  assert.deepEqual(coordinatesForCode(grid, 48), [[0, 10], [0, 11], [31, 11], [31, 12]]);
  assert.deepEqual(coordinatesForCode(grid, 80), [[15, 7], [16, 7], [28, 8], [2, 14], [15, 15], [16, 15]]);
  assert.deepEqual(coordinatesForCode(grid, 112), [[30, 21]]);
  assert.deepEqual(coordinatesForCode(grid, 113), [[29, 2]]);
  assert.deepEqual(coordinatesForCode(grid, 114), [[1, 2]]);
  assert.deepEqual(coordinatesForCode(grid, 108), [[22, 7]]);
  assert.deepEqual(coordinatesForCode(grid, 130), [[14, 5], [18, 7], [25, 16], [7, 17]]);
  assert.deepEqual(coordinatesForCode(grid, 96), [
    [7, 7], [25, 8], [5, 14], [27, 14], [8, 15], [23, 16], [28, 21], [13, 23],
  ]);
  assert.deepEqual(coordinatesForCode(grid, 97), [[13, 1], [31, 5], [13, 8], [1, 15], [18, 15]]);
  assert.deepEqual(coordinatesForCode(grid, 98), [[18, 1], [26, 1], [30, 9], [1, 22]]);
  assert.deepEqual(coordinatesForCode(grid, 99), [[3, 1], [6, 2], [1, 5], [18, 22]]);
  assert.deepEqual(coordinatesForCode(grid, 101), [[27, 2], [1, 19]]);
  assert.deepEqual(coordinatesForCode(grid, 131), [[13, 15]]);

  assert.deepEqual(nevada05CampaignSpawnLocations.map(({ id, spawnLocationType, cell }) => ({
    id, spawnLocationType, x: cell.x, y: cell.y,
  })), [
    { id: 'tipi-1-2', spawnLocationType: 3, x: 1, y: 2 },
    { id: 'fort-29-2', spawnLocationType: 2, x: 29, y: 2 },
    { id: 'saloon-30-21', spawnLocationType: 1, x: 30, y: 21 },
  ]);

  const units = createNevada05MapUnits(() => true);
  assert.equal(units.filter(({ type, activity }) => type === 'gunslinger' && activity === 4).length, 8);
  assert.equal(units.filter(({ type, activity }) => type === 'mexican' && activity === 4).length, 5);
  assert.equal(units.filter(({ type, activity }) => type === 'cannon' && activity === 4).length, 4);
  assert.equal(units.filter(({ type, activity }) => type === 'indian' && activity === 4).length, 4);
  assert.equal(units.filter(({ type, activity }) => type === 'grandpa' && activity === 4).length, 2);
  for (const [code, type] of [[96, 'gunslinger'], [97, 'mexican'], [98, 'cannon'], [99, 'indian'], [101, 'grandpa'], [130, 'pyromaniac'], [131, 'salesman']] as const) {
    assert.deepEqual(units.filter((unit) => unit.type === type && unit.activity === 4).map(({ cell }) => [cell.x, cell.y]),
      coordinatesForCode(grid, code), `raw ${code} creates the expected sleeping units`);
  }
  assert.equal(units.filter(({ type }) => type === 'pyromaniac').length, 4);
  assert.equal(units.filter(({ type }) => type === 'salesman').length, 1);
  assert.equal(units.filter(({ type }) => type === 'sniper').length, 1);
  assert.equal(units.filter(({ movementAxis, type }) => movementAxis === 'vertical' && type.startsWith('train-')).length, 10);
  assert.deepEqual([...new Set(units.filter(({ movementAxis }) => movementAxis === 'vertical').map(({ movementGroupId }) => movementGroupId))], [
    'nevada-05-vertical-train-1', 'nevada-05-vertical-train-2',
  ]);
  assert.equal(units.filter(({ type, activity }) => type === 'train-22' && activity === 4).length, 2);
  assert.deepEqual(units.filter(({ movementAxis }) => movementAxis === 'vertical').map(({ cell }) => [cell.x, cell.y]), [
    [12, 14], [19, 14], [12, 15], [19, 15], [12, 16],
    [19, 16], [12, 17], [19, 17], [12, 18], [19, 18],
  ]);
});

test('production GameSession view draws the Railroad Crossing scene and vertical train assets', async () => {
  const scenario = createSceneScenario();
  const game = createGame({ scenarios: { [scenario.id]: scenario } });
  const session = await game.open({ scenarioId: scenario.id, mode: 'free', difficulty: 'medium', randomSeed: 45 });
  try {
    const view = { ...session.observe(), route: undefined, routes: [] };
    const draws = recordProductionDraws(view);
    const expectedTerrainAssets = new Set([...scenario.map.background, ...scenario.map.streets].map(({ asset }) => asset));
    assert.deepEqual(new Set(draws.filter((asset) => expectedTerrainAssets.has(asset))), expectedTerrainAssets);
    assert.ok(draws.includes('lok_wagon_verti'));
    assert.ok(draws.includes('lok_verti_1of2'));
    assert.ok(draws.includes('lok_verti_2of2'));
    assert.ok(draws.includes('b_3x2_saloon'));
    assert.ok(draws.includes('b_3x2_fort'));
    assert.ok(draws.includes('b_2x1_tipi'));
  } finally {
    session.close();
  }
});
