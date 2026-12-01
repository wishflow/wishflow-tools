import assert from 'node:assert/strict';
import test from 'node:test';
import { createActiveGunslinger } from '../src/content/new-mexico-unit-entities';
import { nevada04PreviewWave } from '../src/content/nevada-04-campaign-rules';
import map from '../src/content/nevada-05.json';
import { createNevada05MapScene } from '../src/content/nevada-05-scene';
import { createNevada05MapUnits } from '../src/content/nevada-05-units';
import { nevada05RouteDefinitions, nevada05SpawnPointIdByActionId } from '../src/content/nevada-05-routes';
import { createGame, type Direction, type ScenarioContent, type WaveRouteDefinition } from '../src/game';
import { PLAYER_UNIT_COLLIDER_FINE } from '../src/game/player-collision-geometry';

const FINE_PER_CELL = 7_680;
const routeText = (route: WaveRouteDefinition): string => [
  `${route.spawn.cell.x},${route.spawn.cell.y}:${route.spawn.direction}`,
  ...route.redirects.map(({ cell, directions }) => `${cell.x},${cell.y}:${directions.join('/')}`),
  `${route.exit.x},${route.exit.y}:exit`,
].join(' > ');

const expectedRoutes = [
  '15,0:south > 15,3:west > 10,3:south > 10,4:west > 9,4:south > 9,5:west > 7,5:south > 7,6:west > 3,6:south > 3,10:west > 0,10:exit',
  '15,0:south > 15,3:south > 15,11:west > 8,11:north > 8,10:west > 3,10:west > 0,10:exit',
  '16,0:south > 16,4:east > 24,4:east > 25,4:south > 25,5:east > 26,5:south > 26,6:east > 28,6:south > 28,11:east > 31,11:exit',
  '16,0:south > 16,4:south > 16,11:east > 28,11:east > 31,11:exit',
  '15,23:north > 15,20:north > 15,12:west > 7,12:north > 7,11:west > 2,11:west > 0,11:exit',
  '15,23:north > 15,20:west > 5,20:north > 5,19:west > 3,19:north > 3,17:west > 2,17:north > 2,11:west > 0,11:exit',
  '16,23:north > 16,20:north > 16,12:east > 29,12:east > 31,12:exit',
  '16,23:north > 16,20:east > 25,20:north > 25,19:east > 26,19:north > 26,18:east > 28,18:north > 28,17:east > 29,17:north > 29,12:east > 31,12:exit',
];

function gameScenario(id: string, units: ScenarioContent['units']): ScenarioContent {
  const firstRoute = nevada05RouteDefinitions[0]!;
  const spawns = [...new Map(nevada05RouteDefinitions.map(({ spawn }) => [
    `${spawn.cell.x},${spawn.cell.y}:${spawn.direction}`,
    spawn,
  ])).values()];
  const exits = [...new Map(nevada05RouteDefinitions.map(({ exit }) => [
    `${exit.x},${exit.y}`,
    exit,
  ])).values()];
  return {
    id,
    title: { en: 'Railroad Crossing movement check', zh: '铁路交叉口移动检查' },
    map: createNevada05MapScene(),
    originalTileGrid: map.originalTileGrid,
    units,
    previewWave: {
      ...nevada04PreviewWave,
      spawn: spawns[0]!,
      additionalSpawns: spawns.slice(1),
      routes: nevada05RouteDefinitions,
      redirects: firstRoute.redirects,
      exit: firstRoute.exit,
      additionalExits: exits.slice(1),
      baseEnemySpeed: 5_000,
      speedMultiplierMin: 100,
      speedMultiplierCount: 1,
    },
  };
}

async function movePlayer(
  scenario: ScenarioContent,
  start: { x: number; y: number },
  target: { x: number; y: number },
) {
  const session = await createGame({ scenarios: { [scenario.id]: scenario } }).open({ scenarioId: scenario.id, randomSeed: 21 });
  const player = scenario.units.find(({ type }) => type === 'gunslinger');
  assert.ok(player);
  assert.equal(session.submitIntent({ type: 'select-at', x: start.x + 0.5, y: start.y + 0.5 }), true);
  session.advance({ deltaMs: 0 });
  assert.equal(session.observe().units.find(({ id }) => id === player.id)?.selected, true);
  assert.equal(session.submitIntent({ type: 'move-unit', targetX: target.x, targetY: target.y }), true);
  let view = session.observe();
  for (let frame = 0; frame < 60; frame += 1) view = session.advance({ deltaMs: 50 });
  const moved = view.units.find(({ id }) => id === player.id);
  assert.ok(moved);
  return { moved, session };
}

test('Railroad Crossing routes exactly reproduce the APK TDM paths and direction table', () => {
  assert.deepEqual(nevada05RouteDefinitions.map(routeText), expectedRoutes);
  assert.deepEqual(nevada05SpawnPointIdByActionId, { 0: 0, 1: 1, 2: 2, 3: 3 });
  assert.deepEqual(nevada05RouteDefinitions.map(({ spawn }) => [spawn.cell.x, spawn.cell.y, spawn.direction]), [
    [15, 0, 'south'], [15, 0, 'south'], [16, 0, 'south'], [16, 0, 'south'],
    [15, 23, 'north'], [15, 23, 'north'], [16, 23, 'north'], [16, 23, 'north'],
  ] satisfies readonly (readonly [number, number, Direction])[]);

  const edges = new Set<string>();
  const routeNodes = new Set<string>();
  for (const route of nevada05RouteDefinitions) {
    const controls = [route.spawn, ...route.redirects.map(({ cell, directions }) => ({
      cell,
      direction: directions[0]!,
    })), { cell: route.exit, direction: undefined }];
    for (const control of controls) routeNodes.add(`${control.cell.x},${control.cell.y}`);
    for (let index = 0; index < controls.length - 1; index += 1) {
      const from = controls[index]!;
      const to = controls[index + 1]!;
      const direction = from.direction!;
      const [dx, dy] = direction === 'north' ? [0, -1]
        : direction === 'south' ? [0, 1]
          : direction === 'west' ? [-1, 0] : [1, 0];
      const steps = Math.abs(to.cell.x - from.cell.x) + Math.abs(to.cell.y - from.cell.y);
      assert.equal(to.cell.x - from.cell.x, dx * steps);
      assert.equal(to.cell.y - from.cell.y, dy * steps);
      edges.add(`${from.cell.x},${from.cell.y}:${direction}->${to.cell.x},${to.cell.y}`);
      for (let step = 0; step < steps; step += 1) {
        const x = from.cell.x + dx * step;
        const y = from.cell.y + dy * step;
        if (step === 0) continue;
        const code = map.originalTileGrid[y]?.[x];
        assert.ok(code === 32 || code === 80 || code === 88 || code === 89,
          `route interior (${x},${y}) remains on APK road/bridge terrain, got ${code}`);
      }
    }
  }
  assert.equal(routeNodes.size, 49);
  assert.equal(edges.size, 49);
  assert.deepEqual([...new Set(nevada05RouteDefinitions.map(({ spawn }) => `${spawn.cell.x},${spawn.cell.y}`))], [
    '15,0', '16,0', '15,23', '16,23',
  ]);
  assert.deepEqual([...new Set(nevada05RouteDefinitions.map(({ exit }) => `${exit.x},${exit.y}`))], [
    '0,10', '31,11', '0,11', '31,12',
  ]);
});

test('production GameSession enemies follow the four Railroad Crossing entrances on APK road cells', async () => {
  const scenario = gameScenario('railroad-crossing-route-runtime-test', []);
  const session = await createGame({ scenarios: { [scenario.id]: scenario } }).open({ scenarioId: scenario.id, randomSeed: 21 });
  try {
    assert.equal(session.submitIntent({ type: 'start-wave' }), true);
    let view = session.advance({ deltaMs: 0 });
    assert.equal(view.enemies.length, 4);
    const initial = new Map(view.enemies.map((enemy) => [enemy.id, { ...enemy.positionFine }]));
    for (let frame = 0; frame < 100; frame += 1) {
      view = session.advance({ deltaMs: 50 });
      for (const enemy of view.enemies) {
        const x = Math.floor(enemy.positionFine.x / FINE_PER_CELL);
        const y = Math.floor(enemy.positionFine.y / FINE_PER_CELL);
        if (x < 0 || y < 0 || x >= map.map.width || y >= map.map.height) continue;
        const code = map.originalTileGrid[y]?.[x];
        assert.ok(code === 32 || code === 40 || code === 41 || code === 42 || code === 43
          || code === 48 || code === 52 || code === 53 || code === 54 || code === 55
          || code === 56 || code === 57 || code === 60 || code === 61 || code === 80
          || code === 88 || code === 89,
        `enemy ${enemy.id} stays on a routed TDM cell at (${x},${y}), got ${code}`);
      }
    }
    for (const enemy of view.enemies) {
      assert.notDeepEqual(enemy.positionFine, initial.get(enemy.id), `enemy ${enemy.id} advanced from its TDM entrance`);
    }
  } finally {
    session.close();
  }
});

test('player can traverse all six TDM bridge cells and stays blocked by the adjacent cliff edge', async () => {
  for (const bridge of [[15, 7], [16, 7], [28, 8], [2, 14], [15, 15], [16, 15]] as const) {
    const [x, y] = bridge;
    assert.equal(map.originalTileGrid[y]?.[x], 80);
    assert.ok(createNevada05MapScene().streets.some((tile) => tile.asset === 'tiles_bridge_hori'
      && tile.x < x + 1 && tile.x + tile.width > x
      && tile.y < y + 1 && tile.y + tile.height > y), `bridge (${x},${y}) has its Nevada overlay`);
    const start = { x, y };
    const scenario = gameScenario(`railroad-crossing-bridge-${x}-${y}`, [createActiveGunslinger(start)]);
    const session = await createGame({ scenarios: { [scenario.id]: scenario } }).open({ scenarioId: scenario.id, randomSeed: 21 });
    assert.equal(session.submitIntent({ type: 'select-at', x: x + 0.5, y: y + 0.5 }), true);
    let view = session.advance({ deltaMs: 0 });
    const initial = view.units[0]!.positionFine;
    assert.equal(session.submitIntent({
      type: 'move-unit', targetX: initial.x / FINE_PER_CELL + 1, targetY: initial.y / FINE_PER_CELL,
    }), true);
    for (let frame = 0; frame < 20; frame += 1) view = session.advance({ deltaMs: 50 });
    const moved = view.units[0]!;
    assert.ok(moved.positionFine.x - initial.x > FINE_PER_CELL / 2,
      `player can move along the raw 80 bridge overlay at (${x},${y})`);
    assert.equal(moved.positionFine.y, initial.y, 'bridge movement keeps its lane');
    session.close();
  }

  const cliffStart = { x: 14, y: 1 };
  const cliffScenario = gameScenario('railroad-crossing-cliff-edge', [createActiveGunslinger(cliffStart)]);
  const { moved, session } = await movePlayer(cliffScenario, cliffStart, { x: 14.5, y: 3 });
  const cliffEdge = 2 * FINE_PER_CELL;
  const playerBottom = moved.positionFine.y + PLAYER_UNIT_COLLIDER_FINE.y + PLAYER_UNIT_COLLIDER_FINE.height;
  assert.ok(playerBottom <= cliffEdge,
    'the real Nevada TDM raw 36 wall at (14,2) stops the player collider coming from walkable cell (14,1)');
  session.close();
});

test('sleeping recruit, Saloon, and both vertical trains block Railroad Crossing player movement', async () => {
  const player = createActiveGunslinger({ x: 25, y: 21 }, 80);
  const sceneUnits = createNevada05MapUnits(() => true);
  const sleeping = sceneUnits.find(({ type, cell }) => type === 'gunslinger' && cell.x === 28 && cell.y === 21);
  assert.ok(sleeping, 'TDM raw 96 at (28,21) creates the sleeping Gunslinger blocker');
  const sleepingScenario = gameScenario('railroad-crossing-sleeper-collision', [player, sleeping]);
  const sleeperMove = await movePlayer(sleepingScenario, { x: 25, y: 21 }, { x: 30, y: 21.75 });
  const playerRight = sleeperMove.moved.positionFine.x + PLAYER_UNIT_COLLIDER_FINE.x + PLAYER_UNIT_COLLIDER_FINE.width;
  const sleeperLeft = sleeping.cell.x * FINE_PER_CELL + FINE_PER_CELL / 2 + PLAYER_UNIT_COLLIDER_FINE.x;
  assert.ok(playerRight <= sleeperLeft,
    `the sleeping player unit keeps its APK collision rectangle after the visual sleep state: ${JSON.stringify({ player: sleeperMove.moved.positionFine, sleeper: sleeping.cell, playerRight, sleeperLeft })}`);
  sleeperMove.session.close();

  const saloonPlayer = createActiveGunslinger({ x: 28, y: 21 }, 82);
  const saloonScenario = gameScenario('railroad-crossing-saloon-collision', [saloonPlayer]);
  const saloonMove = await movePlayer(saloonScenario, { x: 28, y: 21 }, { x: 32, y: 21.75 });
  const saloonLeft = 30 * FINE_PER_CELL - 2_496;
  const saloonPlayerRight = saloonMove.moved.positionFine.x + PLAYER_UNIT_COLLIDER_FINE.x
    + PLAYER_UNIT_COLLIDER_FINE.width;
  assert.ok(saloonPlayerRight <= saloonLeft,
    'the saloon marker retains its APK collision box even when the map-probe has no recruitable units');
  saloonMove.session.close();

  const trainUnits = sceneUnits.filter(({ movementGroupId }) => movementGroupId?.startsWith('nevada-05-vertical-train-'));
  assert.equal(trainUnits.length, 10);
  for (const [index, approach] of [
    { trainX: 12, startX: 10, targetX: 14, from: 'left' },
    { trainX: 19, startX: 21, targetX: 17, from: 'right' },
  ].entries()) {
    const train = trainUnits.find(({ cell }) => cell.x === approach.trainX && cell.y === 16);
    assert.ok(train, `vertical train ${index + 1} has a wagon at (${approach.trainX},16)`);
    const trainScenario = gameScenario(`railroad-crossing-train-collision-${index + 1}`, [
      createActiveGunslinger({ x: approach.startX, y: 16 }, 81 + index),
      ...trainUnits,
    ]);
    const trainMove = await movePlayer(trainScenario, { x: approach.startX, y: 16 }, {
      x: approach.targetX, y: 16.75,
    });
    const trainView = trainMove.session.observe().units.find(({ id }) => id === train.id);
    assert.ok(trainView);
    const playerLeft = trainMove.moved.positionFine.x + PLAYER_UNIT_COLLIDER_FINE.x;
    const playerRight = playerLeft + PLAYER_UNIT_COLLIDER_FINE.width;
    const trainLeft = trainView.positionFine.x + (train.collisionBoxFine?.x ?? 0);
    const trainRight = trainLeft + (train.collisionBoxFine?.width ?? 0);
    if (approach.from === 'left') {
      assert.ok(playerRight <= trainLeft,
        `the first vertical train blocks the player from the left: ${JSON.stringify({ player: trainMove.moved.positionFine, train: trainView.positionFine })}`);
    } else {
      assert.ok(playerLeft >= trainRight,
        `the second vertical train blocks the player from the right: ${JSON.stringify({ player: trainMove.moved.positionFine, train: trainView.positionFine })}`);
    }
    trainMove.session.close();
  }
});
