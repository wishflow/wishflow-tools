import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import map from '../src/content/nevada-03.json';
import routeGraphData from './fixtures/reno-route-graph.json';
import { nevada03CampaignUnitPool } from '../src/content/nevada-03-unit-pool';
import { nevada03Dynamite } from '../src/content/nevada-03-dynamite';
import { nevada03RouteDefinitions, nevada03SpawnPointIdByActionId } from '../src/content/nevada-03-routes';
import { createNevada03MapScene } from '../src/content/nevada-03-scene';
import { createNevada03MapUnitsFromSnapshot } from '../src/content/nevada-03-units';
import { createGame, type Direction, type ScenarioContent, type ScenarioUnit } from '../src/game';
import { createCampaignUnitPoolRuntime, applyCampaignUnitPoolActions } from '../src/game/campaign-unit-pool';
import { createPlayerMapCollisionBoxes, PLAYER_UNIT_COLLIDER_FINE } from '../src/game/player-collision-geometry';
import { createActiveGunslinger } from '../src/content/new-mexico-unit-entities';
import { gameAssetRelativePath } from '../src/render/game-asset-path';

interface RouteNode { tile: number; x: number; y: number }
interface RouteEdge { from: RouteNode; direction: Direction; to: RouteNode; steps: number }
interface RouteGraphFixture {
  resource: string;
  dimensions: readonly [number, number];
  summary: {
    spawnCount: number;
    redirectCount: number;
    exitCount: number;
    uniqueDirectedEdgeCount: number;
    completeSpawnToExitPathCount: number;
    intermediateVisitsByRawTile: Record<string, number>;
  };
  spawns: readonly { actionId: number; tile: number; cell: readonly [number, number]; direction: Direction }[];
  exits: readonly (readonly [number, number])[];
  routesPerSpawnToExits: readonly (readonly number[])[];
  edges: readonly RouteEdge[];
}

const routeGraph = routeGraphData as unknown as RouteGraphFixture;
const appRoot = path.resolve(import.meta.dirname, '..');
const finePerCell = 7_680;
const vectors: Readonly<Record<Direction, readonly [number, number]>> = {
  north: [0, -1], south: [0, 1], west: [-1, 0], east: [1, 0],
};

function nodeKey(node: RouteNode): string {
  return `${node.tile}@${node.x},${node.y}`;
}

function edgeKey(edge: RouteEdge): string {
  return `${nodeKey(edge.from)}:${edge.direction}->${nodeKey(edge.to)}:${edge.steps}`;
}

function markerCells(marker: number): [number, number][] {
  return map.originalTileGrid.flatMap((row, y) => row.flatMap((code, x) => (
    code === marker ? [[x, y] as [number, number]] : []
  )));
}

function routeEdges(): RouteEdge[] {
  return nevada03RouteDefinitions.flatMap((route) => {
    const controls = [route.spawn, ...route.redirects.map(({ cell, directions }) => ({
      cell, direction: directions[0]!,
    })), { cell: route.exit, direction: undefined }];
    return controls.slice(0, -1).map((from, index) => {
      const to = controls[index + 1]!;
      const tile = map.originalTileGrid[from.cell.y]![from.cell.x]!;
      const targetTile = map.originalTileGrid[to.cell.y]![to.cell.x]!;
      const direction = from.direction!;
      return {
        from: { tile, ...from.cell },
        direction,
        to: { tile: targetTile, ...to.cell },
        steps: Math.abs(to.cell.x - from.cell.x) + Math.abs(to.cell.y - from.cell.y),
      };
    });
  });
}

const expectedDecorationCells: Readonly<Record<number, readonly (readonly [number, number])[]>> = {
  68: [[31, 1], [30, 3], [30, 13], [9, 15], [28, 18], [18, 22], [28, 22]],
  69: [[3, 1], [28, 4], [2, 8], [16, 22], [10, 23]],
  70: [[29, 0], [14, 2], [26, 14], [31, 16], [30, 22]],
  71: [[5, 3], [6, 7], [5, 17], [17, 17]],
  72: [[3, 19]],
  73: [[29, 1], [31, 12], [31, 19], [28, 21], [14, 23]],
  74: [[9, 1], [25, 1], [26, 17]],
  75: [[8, 2], [24, 2], [24, 17]],
  76: [[10, 1], [1, 3], [3, 6], [0, 7], [0, 12], [18, 12], [23, 13], [29, 14], [15, 20], [6, 22], [0, 23], [31, 23]],
  77: [[20, 20]],
  112: [[9, 5]],
  113: [[23, 20]],
  116: [[13, 5], [19, 6], [10, 13], [20, 14]],
  117: [[7, 16], [5, 19], [1, 20], [3, 21]],
  150: [[23, 5]],
};

const decorationAssetByCode: Readonly<Record<number, string>> = {
  68: 'e_1x1_cactus_a',
  69: 'e_1x1_rocks_a',
  70: 'e_1x1_rocks_b',
  71: 'e_1x1_tree',
  72: 'b_1x1_stake',
  73: 'e_1x1_cactus_b',
  74: 'b_1x1_windmill',
  75: 'b_1x1_watertower',
  76: 'e_1x1_bush',
  77: 'e_1x2_bones',
  112: 'b_3x2_saloon',
  113: 'b_3x2_fort',
  116: 'b_2x1_shack',
  117: 'b_1x1_tipi_small',
  150: 'b_3x2_casino',
};

function createRenoScenario(id: string, units: readonly ScenarioUnit[] = createNevada03MapUnitsFromSnapshot({
  grandpa: false, sniper: false, pyromaniac: false, salesman: false,
})): ScenarioContent {
  return {
    id,
    title: { en: 'Reno collision check', zh: '雷诺碰撞检查' },
    map: createNevada03MapScene(),
    originalTileGrid: map.originalTileGrid,
    units,
    dynamite: nevada03Dynamite,
    campaignUnitPool: nevada03CampaignUnitPool,
    gambler: { unlockedPrizeUnitTypes: [], cooldownMs: 89_000 },
  };
}

async function moveProbe(start: { x: number; y: number }, target: { x: number; y: number }) {
  const player = createActiveGunslinger(start, 43_001);
  const baseUnits = createNevada03MapUnitsFromSnapshot({
    grandpa: false, sniper: false, pyromaniac: false, salesman: false,
  });
  const sleeper = baseUnits.find(({ id }) => id === 'pyromaniac-hire-03');
  assert.ok(sleeper);
  const content = createRenoScenario(`reno-sleeping-collision-${start.x}-${start.y}`, [
    player,
    sleeper,
    ...baseUnits.filter(({ type }) => type === 'gambler'),
  ]);
  const session = await createGame({ scenarios: { [content.id]: content } }).open({
    scenarioId: content.id,
    randomSeed: 43_001,
  });
  try {
    assert.equal(session.submitIntent({ type: 'select-at', x: start.x + 0.5, y: start.y + 0.1 }), true);
    session.advance({ deltaMs: 0, tileSizePixels: 32 });
    assert.equal(session.submitIntent({ type: 'move-unit', targetX: target.x, targetY: target.y }), true);
    let view = session.observe();
    for (let frame = 0; frame < 60; frame += 1) view = session.advance({ deltaMs: 100, tileSizePixels: 32 });
    return view.units;
  } finally {
    session.close();
  }
}

test('Reno production routes match the independent APK TDM graph and stay on road or bridge cells', () => {
  assert.equal(routeGraph.resource, 'res/raw/td_map_46.tdm');
  assert.deepEqual(routeGraph.dimensions, [map.map.width, map.map.height]);
  assert.deepEqual(routeGraph.spawns.map(({ cell, direction, tile }) => [tile, ...cell, direction]), [
    [40, 19, 0, 'south'], [41, 20, 0, 'south'], [42, 31, 7, 'west'], [43, 31, 8, 'west'],
  ]);
  assert.deepEqual(routeGraph.exits, [[0, 15], [0, 16], [8, 23], [9, 23]]);

  const allCells = map.originalTileGrid.flat();
  assert.equal(allCells.filter((code) => code >= 40 && code <= 46).length, routeGraph.summary.spawnCount);
  assert.equal(allCells.filter((code) => code >= 52 && code <= 65).length, routeGraph.summary.redirectCount);
  assert.equal(allCells.filter((code) => code === 48).length, routeGraph.summary.exitCount);
  assert.equal(nevada03RouteDefinitions.length, routeGraph.summary.completeSpawnToExitPathCount);

  const rowMajorActions = map.originalTileGrid.flatMap((row) => row
    .filter((code) => code >= 40 && code <= 46)
    .map((code) => code - 40));
  assert.deepEqual(nevada03SpawnPointIdByActionId, Object.fromEntries(
    rowMajorActions.map((actionId, spawnPointId) => [actionId, spawnPointId]),
  ));

  const actualEdges = new Map(routeEdges().map((edge) => [edgeKey(edge), edge]));
  assert.equal(actualEdges.size, routeGraph.summary.uniqueDirectedEdgeCount);
  assert.deepEqual([...actualEdges.keys()].sort(), routeGraph.edges.map(edgeKey).sort());

  const exits = routeGraph.exits.map(([x, y]) => ({ x, y }));
  const routesBySpawnAndExit = routeGraph.spawns.map(({ cell }) => [
    ...exits.map((exit) => nevada03RouteDefinitions.filter((route) => (
      route.spawn.cell.x === cell[0] && route.spawn.cell.y === cell[1]
      && route.exit.x === exit.x && route.exit.y === exit.y
    )).length),
  ]);
  assert.deepEqual(routesBySpawnAndExit, routeGraph.routesPerSpawnToExits);

  const scene = createNevada03MapScene();
  for (const route of nevada03RouteDefinitions) {
    const controls = [route.spawn, ...route.redirects.map(({ cell, directions }) => ({
      cell, direction: directions[0]!,
    })), { cell: route.exit, direction: undefined }];
    const seenControls = new Set<string>();
    for (const control of controls) {
      const key = `${control.cell.x},${control.cell.y}`;
      assert.ok(!seenControls.has(key), `route has no repeated control cell ${key}`);
      seenControls.add(key);
    }

    for (let index = 0; index < controls.length - 1; index += 1) {
      const from = controls[index]!;
      const to = controls[index + 1]!;
      const [dx, dy] = vectors[from.direction!];
      const distance = Math.abs(to.cell.x - from.cell.x) + Math.abs(to.cell.y - from.cell.y);
      assert.equal(to.cell.x - from.cell.x, dx * distance, 'each segment advances on its APK direction');
      assert.equal(to.cell.y - from.cell.y, dy * distance, 'each segment advances on its APK direction');

      for (let step = 1; step <= distance; step += 1) {
        const x = from.cell.x + (dx * step);
        const y = from.cell.y + (dy * step);
        assert.ok(x >= 0 && x < map.map.width && y >= 0 && y < map.map.height, 'route stays in map bounds');
        const code = map.originalTileGrid[y]![x]!;
        const isEndpoint = step === distance;
        if (!isEndpoint) {
          assert.ok(code === 32 || code === 80 || code === 88,
            `intermediate route cell (${x},${y}) uses APK road/bridge code, got ${code}`);
          if (code === 80 || code === 88) {
            const bridgeAsset = code === 80 ? 'tiles_bridge_hori' : 'tiles_bridge_verti';
            assert.ok(scene.streets.some((tile) => tile.asset === bridgeAsset
              && tile.x < x + 1 && tile.x + tile.width > x
              && tile.y < y + 1 && tile.y + tile.height > y),
            `raw ${code} route cell (${x},${y}) has its matching bridge overlay`);
          }
        } else if (to.cell === route.exit) {
          assert.equal(code, 48, 'route terminates on its APK exit marker');
        } else {
          assert.ok(code >= 52 && code <= 65, 'route redirects only at an APK direction marker');
        }
      }
    }
  }
  const interiorVisits: Record<string, number> = {};
  for (const edge of routeGraph.edges) {
    const [dx, dy] = vectors[edge.direction];
    for (let step = 1; step < edge.steps; step += 1) {
      const x = edge.from.x + (dx * step);
      const y = edge.from.y + (dy * step);
      const code = map.originalTileGrid[y]![x]!;
      const key = String(code);
      interiorVisits[key] = (interiorVisits[key] ?? 0) + 1;
    }
  }
  assert.deepEqual(interiorVisits, routeGraph.summary.intermediateVisitsByRawTile);
});

test('Reno scenery, conditional Casino, source assets, and collision footprints match TDM markers', () => {
  const scene = createNevada03MapScene();
  const decorations = scene.decorations ?? [];
  assert.deepEqual(Object.fromEntries(Object.entries(expectedDecorationCells).map(([code, cells]) => [
    code,
    markerCells(Number(code)),
  ])), expectedDecorationCells);

  for (const [codeText, cells] of Object.entries(expectedDecorationCells)) {
    const code = Number(codeText);
    const asset = decorationAssetByCode[code]!;
    const actual = decorations.filter(({ cell }) => map.originalTileGrid[cell.y]?.[cell.x] === code);
    assert.deepEqual(actual.map(({ asset: actualAsset, cell }) => [actualAsset, cell.x, cell.y]),
      cells.map(([x, y]) => [asset, x, y]), `raw ${code} decoration placement`);
    assert.ok(existsSync(path.join(appRoot, 'public/assets', gameAssetRelativePath(asset))), `${asset} is bundled`);
  }
  assert.equal(decorations.some(({ cell }) => map.originalTileGrid[cell.y]?.[cell.x] === 114), false,
    'Reno has no large Tipi or Tipi recruit spawn marker');

  const expectedCollisionBounds: Readonly<Record<number, { x: number; y: number; width: number; height: number }>> = {
    68: { x: 1_920, y: 2_612, width: 3_840, height: 2_534 },
    69: { x: 1_920, y: 2_612, width: 3_840, height: 2_534 },
    70: { x: 1_306, y: 1_920, width: 5_068, height: 3_840 },
    71: { x: 1_920, y: 2_612, width: 3_840, height: 2_534 },
    72: { x: 1_920, y: 2_612, width: 3_840, height: 2_534 },
    73: { x: 1_920, y: 2_612, width: 3_840, height: 2_534 },
    74: { x: 1_920, y: 2_612, width: 3_840, height: 2_534 },
    75: { x: 1_920, y: 2_612, width: 3_840, height: 2_534 },
    76: { x: 1_920, y: 2_612, width: 3_840, height: 2_534 },
    77: { x: 0, y: -5_760, width: 7_680, height: 11_520 },
    112: { x: -2_496, y: -4_224, width: 14_592, height: 6_144 },
    113: { x: -5_568, y: -5_760, width: 18_048, height: 7_680 },
    116: { x: -7_680, y: 2_612, width: 15_360, height: 3_840 },
    117: { x: 1_920, y: 2_612, width: 3_840, height: 2_534 },
    150: { x: -2_496, y: -4_224, width: 14_592, height: 6_144 },
  };
  const boxes = createPlayerMapCollisionBoxes(map.originalTileGrid, decorations, nevada03Dynamite);
  for (const [codeText, cells] of Object.entries(expectedDecorationCells)) {
    const code = Number(codeText);
    const expectedBounds = expectedCollisionBounds[code]!;
    for (const [x, y] of cells) {
      const matches = boxes.filter(({ sourceTdmCode, sourceCell }) => (
        sourceTdmCode === code && sourceCell?.x === x && sourceCell.y === y
      ));
      assert.equal(matches.length, 1, `raw ${code} at (${x},${y}) has one blocker`);
      const box = matches[0]!;
      assert.deepEqual({
        x: box.x - (x * finePerCell), y: box.y - (y * finePerCell),
        width: box.width, height: box.height,
      }, expectedBounds, `raw ${code} uses its APK collision rectangle`);
    }
  }
  assert.equal(boxes.filter(({ sourceTdmCode }) => sourceTdmCode === 102).length, 3);
  assert.equal(boxes.filter(({ sourceTdmCode }) => sourceTdmCode === 110).length, 3);
});

test('Reno new-game hires, Gambler, active Pyromaniac, Dynamite and player pool use their original roles', () => {
  const withoutSalesman = createNevada03MapUnitsFromSnapshot({
    grandpa: false, sniper: false, pyromaniac: false, salesman: false,
  });
  const withSalesman = createNevada03MapUnitsFromSnapshot({
    grandpa: false, sniper: false, pyromaniac: false, salesman: true,
  });
  const markerType = new Map<number, string>([
    [96, 'gunslinger'], [97, 'mexican'], [98, 'cannon'], [99, 'indian'], [100, 'sniper'],
    [101, 'grandpa'], [130, 'pyromaniac'], [131, 'salesman'],
  ]);

  for (const [marker, type] of markerType) {
    const expectedCells = markerCells(marker);
    const sleeping = withoutSalesman.filter(({ type: unitType, activity, cell }) => (
      unitType === type && activity === 4 && map.originalTileGrid[cell.y]?.[cell.x] === marker
    ));
    const shouldAppear = marker !== 131;
    assert.deepEqual(sleeping.map(({ cell }) => [cell.x, cell.y]), shouldAppear ? expectedCells : [],
      `raw ${marker} creates only its APK activity-4 unit type`);
  }
  assert.equal(withoutSalesman.filter(({ type, activity }) => type === 'salesman' && activity === 4).length, 0);
  assert.deepEqual(withSalesman.filter(({ type, activity }) => type === 'salesman' && activity === 4)
    .map(({ cell }) => [cell.x, cell.y]), markerCells(131));
  assert.deepEqual(withoutSalesman.filter(({ type, activity, cell }) => (
    type === 'pyromaniac' && activity === 5 && map.originalTileGrid[cell.y]?.[cell.x] === 138
  )).map(({ cell }) => [cell.x, cell.y]), markerCells(138));
  assert.deepEqual(withoutSalesman.filter(({ type, activity, cell }) => (
    type === 'gambler' && activity === 5 && map.originalTileGrid[cell.y]?.[cell.x] === 132
  )).map(({ cell }) => [cell.x, cell.y]), markerCells(132));
  assert.equal(new Set(withSalesman.map(({ id }) => id)).size, withSalesman.length, 'all map unit IDs are unique');
  assert.ok(withSalesman.every(({ activity }) => activity === 4 || activity === 5));

  assert.deepEqual(nevada03Dynamite, {
    unlocked: true,
    pairs: [
      { id: 'dynamite-1', triggerCell: { x: 14, y: 3 }, boxCell: { x: 16, y: 3 } },
      { id: 'dynamite-2', triggerCell: { x: 25, y: 7 }, boxCell: { x: 25, y: 9 } },
      { id: 'dynamite-3', triggerCell: { x: 16, y: 15 }, boxCell: { x: 14, y: 12 } },
    ],
  });
  assert.deepEqual(nevada03CampaignUnitPool.spawnLocations.map(({ id, spawnLocationType, cell }) => [
    id, spawnLocationType, cell.x, cell.y,
  ]), [['saloon-9-5', 1, 9, 5], ['fort-23-20', 2, 23, 20]]);
  assert.deepEqual(nevada03CampaignUnitPool.units.map(({ poolType, unitType, spawnLocationType, template }) => [
    poolType, unitType, spawnLocationType, template?.type,
  ]), [
    [1, 'gunslinger', 1, 'gunslinger'], [2, 'mexican', 1, 'mexican'],
    [3, 'cannon', 2, 'cannon'],
  ]);
  assert.deepEqual(nevada03CampaignUnitPool.actions[0], {
    action: 'set', waveNumber: 1,
    values: [1, 2, 3, 4].map((poolType) => ({ poolType, count: 0 })),
  });
  assert.deepEqual(nevada03CampaignUnitPool.actions[1], {
    action: 'set-max', waveNumber: 1,
    values: [1, 2, 3, 4].map((poolType) => ({ poolType, count: poolType === 4 ? 0 : 4 })),
  });
  const pool = createCampaignUnitPoolRuntime(nevada03CampaignUnitPool)!;
  pool.pending.splice(1, 4, 3, 2, 2, 1);
  pool.maximum.splice(1, 4, 8, 8, 8, 8);
  applyCampaignUnitPoolActions(pool, nevada03CampaignUnitPool, 1);
  assert.deepEqual(pool.pending.slice(1, 5), [0, 0, 0, 0]);
  assert.deepEqual(pool.maximum.slice(1, 5), [4, 4, 4, 0]);
});

test('Reno GameSession stops movement at an unlocked sleeping Pyromaniac', async () => {
  const units = await moveProbe({ x: 20, y: 12 }, { x: 20, y: 15 });
  const player = units.find(({ id }) => id === 'gunslinger-43001');
  const sleeper = units.find(({ id }) => id === 'pyromaniac-hire-03');
  assert.ok(player && sleeper, 'both the probe and raw130 sleeping unit exist in GameSession');
  const playerBottom = player.positionFine.y + PLAYER_UNIT_COLLIDER_FINE.y + PLAYER_UNIT_COLLIDER_FINE.height;
  const sleeperTop = sleeper.positionFine.y + PLAYER_UNIT_COLLIDER_FINE.y;
  assert.ok(player.positionFine.y < sleeper.positionFine.y, 'player approaches from the north');
  assert.ok(playerBottom <= sleeperTop,
    `the APK sleeping unit blocks movement: player bottom ${playerBottom}, sleeper top ${sleeperTop}`);
  assert.ok(sleeperTop - playerBottom < 2_000,
    `player reaches the sleeper collision boundary: gap=${sleeperTop - playerBottom}, player=${player.positionFine.y}, sleeper=${sleeper.positionFine.y}`);
});
