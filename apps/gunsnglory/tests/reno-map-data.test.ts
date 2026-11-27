import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import map from '../src/content/nevada-03.json';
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

test('Reno map preserves the APK TDM and Nevada background/street rendering', () => {
  const fixture = readFileSync(path.join(appRoot, 'tests/fixtures/td_map_46.tdm'));
  const publicMap = readFileSync(path.join(appRoot, 'public/content/maps/td_map_46.tdm'));
  assert.equal(fixture.length, 770);
  assert.deepEqual([...fixture.subarray(0, 2)], [32, 24]);
  assert.deepEqual(publicMap, fixture, 'public map source and test fixture are byte-identical');

  const grid = gridFrom(fixture);
  assert.equal(grid.length, 24);
  assert.ok(grid.every((row) => row.length === 32));
  assert.deepEqual(map.originalTileGrid, grid, 'content grid retains every original APK TDM cell');
  assert.deepEqual({ width: map.map.width, height: map.map.height, tileSize: map.map.tileSize }, {
    width: 32, height: 24, tileSize: 32,
  });
  assert.equal(map.source.resource, 'res/raw/td_map_46.tdm');

  const expected = deriveOriginalTdmMapDrawCommands({ originalTileGrid: grid });
  assert.equal(map.map.background.length, 32 * 24);
  assert.deepEqual(map.map.background, expected.background);
  assert.deepEqual(map.map.streets, expected.streets);
  assert.deepEqual(createDakotaBackgroundCollisionCodes(map.map), deriveOriginalBackgroundCodesForTest(map));
});

test('Reno source markers have the reviewed counts and preview is the 81 by 75 menu image', () => {
  const cells = map.originalTileGrid.flat();
  const count = (code: number) => cells.filter((value) => value === code).length;
  assert.deepEqual({
    spawns: [40, 41, 42, 43].map(count),
    exits: count(48),
    saloon: count(112),
    fort: count(113),
    shacks: count(116),
    smallTipi: count(117),
    pyromaniacHires: count(130),
    salesmanHire: count(131),
    gambler: count(132),
    activePyromaniac: count(138),
  }, {
    spawns: [1, 1, 1, 1],
    exits: 4,
    saloon: 1,
    fort: 1,
    shacks: 4,
    smallTipi: 4,
    pyromaniacHires: 3,
    salesmanHire: 1,
    gambler: 1,
    activePyromaniac: 1,
  });

  const preview = readFileSync(path.join(appRoot, 'public/assets/menu/gng_levelmap_46.png'));
  assert.deepEqual([...preview.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.deepEqual([preview.readUInt32BE(16), preview.readUInt32BE(20)], [81, 75]);
});
