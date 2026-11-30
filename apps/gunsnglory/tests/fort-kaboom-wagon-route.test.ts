import assert from 'node:assert/strict';
import test from 'node:test';
import type { GameView } from '../src/game';
import { getMapViewport } from '../src/render/canvas-renderer';
import { captureFortKaboomSeedSixWagonFrames } from './helpers/fort-kaboom-wagon-frames';
import { recordProductionDrawCalls } from './helpers/record-production-draws';

const FINE_UNITS_PER_CELL = 7_680;

type Enemy = GameView['enemies'][number];

function groupedWagonPair(view: GameView, groupId: string): { horse: Enemy; wagon: Enemy } | undefined {
  const group = view.enemies.filter((enemy) => enemy.groupId === groupId);
  const horse = group.find((enemy) => enemy.type === 8);
  const wagon = group.find((enemy) => enemy.type === 4);
  return horse && wagon ? { horse, wagon } : undefined;
}

function cell(enemy: Enemy): { x: number; y: number } {
  return {
    x: Math.trunc(enemy.positionFine.x / FINE_UNITS_PER_CELL),
    y: Math.trunc(enemy.positionFine.y / FINE_UNITS_PER_CELL),
  };
}

function assertProductionWagonPairDrawn(view: GameView, groupId: string, expectedFrame: number): void {
  assert.equal(view.frame, expectedFrame);
  const pair = groupedWagonPair(view, groupId);
  assert.ok(pair, `the official convoy is present in production frame ${expectedFrame}`);
  assert.equal(pair.horse.type, 8);
  assert.equal(pair.wagon.type, 4);
  assert.equal(pair.horse.asset, 'horse_wagon_white');
  assert.equal(pair.wagon.asset, 'wagon');

  const calls = recordProductionDrawCalls(view);
  const horseAsset = pair.horse.turningAnimation?.asset ?? pair.horse.asset;
  const wagonAsset = pair.wagon.turningAnimation?.asset ?? pair.wagon.asset;
  const viewport = getMapViewport(view);
  const targets = [
    { enemy: pair.horse, asset: horseAsset },
    { enemy: pair.wagon, asset: wagonAsset },
  ].map(({ enemy, asset }) => {
    const offsetY = enemy.drawingOffsetFine?.y ?? 0;
    const expectedFeetY = Math.trunc(
      viewport.origin.y + ((enemy.positionFine.y + offsetY) / 240) * viewport.scaleFactor,
    );
    const offsetX = enemy.drawingOffsetFine?.x ?? 0;
    const expectedCenterX = viewport.origin.x
      + ((enemy.positionFine.x + offsetX) / 240) * viewport.scaleFactor;
    const matchingCalls = calls.flatMap((call, index) => {
      if (call.asset !== asset) return [];
      const [left, top, width, height] = call.args.slice(4, 8) as number[];
      return top + height === expectedFeetY && Math.abs((left + (width / 2)) - expectedCenterX) < 1
        ? [{ call, index }]
        : [];
    });
    assert.equal(matchingCalls.length, 1,
      `${asset} for ${enemy.id} is drawn once at its fine-position foot in frame ${expectedFrame}`);
    return { id: enemy.id, asset, ...matchingCalls[0]! };
  });

  const expectedOrder = view.drawOrder
    .filter((entry) => targets.some(({ id }) => entry === `enemy:${id}`))
    .map((entry) => targets.find(({ id }) => entry === `enemy:${id}`)!.asset);
  assert.equal(expectedOrder.length, 2, `both convoy members are in draw order in frame ${expectedFrame}`);
  const actualOrder = [...targets].sort((left, right) => left.index - right.index).map(({ asset }) => asset);
  assert.deepEqual(actualOrder, expectedOrder,
    `vehicle draw order follows the official GameView in frame ${expectedFrame}`);

  const fortDrawIndex = calls.findIndex(({ asset }) => asset === 'b_3x2_fort');
  assert.notEqual(fortDrawIndex, -1, 'the official Fort foreground object is rendered');
  assert.ok(targets.every(({ index }) => index < fortDrawIndex),
    'the APK places raw-113 Forts in the foreground layer above enemies');
}

test('Fort Kaboom seed 6 convoy turns with the horse and uses production renderer frames', async () => {
  const capture = await captureFortKaboomSeedSixWagonFrames();
  assert.equal(capture.groupId, 'campaign-1-group-14');
  assert.equal(capture.horseTurnFrame, 642);
  assert.equal(capture.wagonTurnFrame - capture.horseTurnFrame, 15,
    'the wagon turns north 1,500 ms after the horse, matching APK per-object redirect timing');

  const horseTurn = capture.followerSequence[0];
  assert.ok(horseTurn);
  assert.equal(horseTurn.horse.direction, 'north');
  assert.equal(horseTurn.wagon.direction, 'east', 'the wagon has not reached its own redirect center yet');
  assert.equal(horseTurn.wagon.positionFine.y, 3.5 * FINE_UNITS_PER_CELL);

  for (const step of capture.followerSequence) {
    if (step.wagon.direction === 'north') {
      assert.equal(step.wagon.positionFine.x, 9.5 * FINE_UNITS_PER_CELL);
      assert.equal(step.wagon.positionFine.y, 3.5 * FINE_UNITS_PER_CELL - 2);
      assert.deepEqual(cell(step.wagon), { x: 9, y: 3 });
      break;
    }
    assert.equal(step.wagon.direction, 'east', 'the wagon follows the road until its own field center');
    assert.equal(cell(step.wagon).y, 3);
    assert.ok(step.wagon.positionFine.x < 9.5 * FINE_UNITS_PER_CELL,
      'the wagon turns before leaving the redirect cell along the east branch');
  }

  assert.deepEqual([...capture.views.keys()].sort((left, right) => left - right), [643, 651, 658]);
  for (const frame of [643, 651, 658]) {
    assertProductionWagonPairDrawn(capture.views.get(frame)!, capture.groupId, frame);
  }
});
