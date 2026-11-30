import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import map from '../src/content/nevada-04.json';
import { nevada04RouteDefinitions, nevada04SpawnPointIdByActionId } from '../src/content/nevada-04-routes';
import { createDakotaBackgroundCollisionCodes } from '../src/content/dakota-background-collision';
import { deriveOriginalBackgroundCodesForTest, deriveOriginalTdmMapDrawCommands } from './helpers/terrain-render-reference';

const appRoot = path.resolve(import.meta.dirname, '..');

function gridFrom(bytes: Buffer): number[][] {
  const width = bytes[0]!;
  const height = bytes[1]!;
  return Array.from({ length: height }, (_, y) => Array.from(
    bytes.subarray(2 + (y * width), 2 + ((y + 1) * width)),
  ));
}

function coordinatesForCode(grid: readonly (readonly number[])[], code: number): number[][] {
  return grid.flatMap((row, y) => row.flatMap((value, x) => value === code ? [[x, y]] : []));
}

test('Hoover Valley map preserves the APK TDM and source-derived Nevada terrain and roads', () => {
  const fixture = readFileSync(path.join(appRoot, 'tests/fixtures/td_map_47.tdm'));
  const publicMap = readFileSync(path.join(appRoot, 'public/content/maps/td_map_47.tdm'));
  assert.equal(fixture.length, 770);
  assert.deepEqual([...fixture.subarray(0, 2)], [32, 24]);
  assert.deepEqual(publicMap, fixture, 'public map source and test fixture are byte-identical');

  const grid = gridFrom(fixture);
  assert.equal(grid.length, 24);
  assert.ok(grid.every((row) => row.length === 32));
  assert.equal(map.source.resource, 'res/raw/td_map_47.tdm');
  assert.deepEqual(map.originalTileGrid, grid, 'content grid retains every original APK TDM cell');
  assert.deepEqual({ width: map.map.width, height: map.map.height, tileSize: map.map.tileSize }, {
    width: 32, height: 24, tileSize: 32,
  });

  const expected = deriveOriginalTdmMapDrawCommands({ originalTileGrid: grid });
  assert.equal(map.map.background.length, 32 * 24);
  assert.deepEqual(map.map.background, expected.background);
  assert.deepEqual(map.map.streets, expected.streets);
  assert.deepEqual(createDakotaBackgroundCollisionCodes(map.map), deriveOriginalBackgroundCodesForTest(map));
});

test('Hoover Valley routes stay on APK road or canyon-floor cells and preserve all source entrances and exits', () => {
  const grid = map.originalTileGrid;
  assert.deepEqual([40, 41, 42, 43, 44, 45, 46].map((code) => coordinatesForCode(grid, code).length), [1, 1, 0, 1, 1, 1, 0]);
  assert.deepEqual([40, 41, 43, 44, 45].map((code) => coordinatesForCode(grid, code)), [
    [[12, 0]], [[31, 3]], [[28, 23]], [[2, 23]], [[1, 23]],
  ]);
  assert.deepEqual(coordinatesForCode(grid, 48), [[0, 10], [0, 11], [0, 12]]);
  assert.deepEqual(Object.keys(nevada04SpawnPointIdByActionId).map(Number).sort((a, b) => a - b), [0, 1, 3, 4, 5]);
  assert.equal(nevada04RouteDefinitions.length, 7);

  const routePaths = nevada04RouteDefinitions.map((route) => [
    `${route.spawn.cell.x},${route.spawn.cell.y}:${route.spawn.direction}`,
    ...route.redirects.map(({ cell, directions }) => `${cell.x},${cell.y}:${directions.join('/')}`),
    `${route.exit.x},${route.exit.y}:exit`,
  ].join(' > '));
  assert.deepEqual(routePaths, [
    '12,0:south > 12,4:east > 18,4:north > 18,2:east > 22,2:south > 22,10:west > 0,10:exit',
    '31,3:west > 23,3:south > 23,10:west > 22,10:west > 0,10:exit',
    '31,3:west > 23,3:south > 23,10:south > 23,11:west > 0,11:exit',
    '1,23:north > 1,17:east > 8,17:north > 8,16:east > 17,16:south > 17,18:east > 22,18:north > 22,12:west > 0,12:exit',
    '2,23:north > 2,18:east > 9,18:north > 9,17:east > 16,17:south > 16,19:east > 22,19:north > 22,18:north > 22,12:west > 0,12:exit',
    '28,23:north > 28,21:west > 23,21:north > 23,12:north > 23,11:west > 0,11:exit',
    '28,23:north > 28,21:west > 23,21:north > 23,12:west > 22,12:west > 0,12:exit',
  ]);

  for (const route of nevada04RouteDefinitions) {
    const checkpoints = [route.spawn.cell, ...route.redirects.map(({ cell }) => cell), route.exit];
    for (let index = 0; index < checkpoints.length - 1; index += 1) {
      const from = checkpoints[index]!;
      const to = checkpoints[index + 1]!;
      assert.ok(from.x === to.x || from.y === to.y, 'every source route segment is axis aligned');
      const stepX = Math.sign(to.x - from.x);
      const stepY = Math.sign(to.y - from.y);
      for (let x = from.x + stepX, y = from.y + stepY; x !== to.x || y !== to.y; x += stepX, y += stepY) {
        const code = grid[y]?.[x];
        assert.ok(code === 16 || code === 32 || code === 80 || code === 88,
          `route ${route.spawn.cell.x},${route.spawn.cell.y} crosses non-road cell ${x},${y}: ${code}`);
        if (code === 80 || code === 88) {
          const bridgeAsset = code === 80 ? 'tiles_bridge_hori' : 'tiles_bridge_verti';
          assert.ok(map.map.streets.some((tile) => tile.asset === bridgeAsset
            && tile.x < x + 1 && tile.x + tile.width > x
            && tile.y < y + 1 && tile.y + tile.height > y),
          `raw ${code} route cell ${x},${y} has its matching bridge overlay`);
        }
      }
    }
    const spawnCode = grid[route.spawn.cell.y]?.[route.spawn.cell.x];
    assert.ok(spawnCode !== undefined && spawnCode >= 40 && spawnCode <= 46, 'route begins at an APK entrance marker');
    assert.equal(grid[route.exit.y]?.[route.exit.x], 48);
  }
});

test('Hoover Valley level icon matches the APK resource dimensions', () => {
  const preview = readFileSync(path.join(appRoot, 'public/assets/menu/gng_levelmap_47.png'));
  assert.deepEqual([...preview.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.deepEqual([preview.readUInt32BE(16), preview.readUInt32BE(20)], [91, 84]);
});
