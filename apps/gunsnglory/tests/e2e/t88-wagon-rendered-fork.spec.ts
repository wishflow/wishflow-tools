import { Buffer } from 'node:buffer';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import type { GameView } from '../../src/game';
import { getMapViewport } from '../../src/render/canvas-renderer';
import { gameAssetRelativePath } from '../../src/render/game-asset-path';
import { captureFortKaboomSeedSixWagonFrames } from '../helpers/fort-kaboom-wagon-frames';
import { captureOfficialLevelNineWagonFrames } from '../helpers/official-level-nine-wagon-frames';
import { recordProductionDrawCalls } from '../helpers/record-production-draws';

const FINE_UNITS_PER_CELL = 7_680;
const LOGICAL_FRAME_WIDTH = 1_024;
const LOGICAL_FRAME_HEIGHT = 576;
const REQUIRED_HUD_ASSETS = ['gng_hud_1_top_star'] as const;
const FORK_INSPECTION_CAMERA = { zoom: 1, offsetX: 0, offsetY: 195 } as const;

type WagonCapture = {
  groupId: string;
  views: ReadonlyMap<number, GameView>;
};

function wagonGeometry(view: GameView, groupId: string, camera = FORK_INSPECTION_CAMERA) {
  const members = view.enemies.filter((enemy) => enemy.groupId === groupId);
  const horse = members.find((enemy) => enemy.type === 8);
  const wagon = members.find((enemy) => enemy.type === 4);
  if (!horse || !wagon) throw new Error(`Missing convoy members in frame ${view.frame}`);

  const viewport = getMapViewport(view, 1, camera);
  const sprite = (enemy: typeof horse) => {
    const offset = enemy.drawingOffsetFine ?? { x: 0, y: 0 };
    const centerX = viewport.origin.x + ((enemy.positionFine.x + offset.x) / 240) * viewport.scaleFactor;
    const feetY = viewport.origin.y + ((enemy.positionFine.y + offset.y) / 240) * viewport.scaleFactor;
    const width = 32 * viewport.scaleFactor;
    const height = 40 * viewport.scaleFactor;
    return {
      asset: enemy.turningAnimation?.asset ?? enemy.asset,
      direction: enemy.direction,
      turnFrame: enemy.turningAnimation?.frame ?? null,
      positionFine: enemy.positionFine,
      cell: {
        x: Math.trunc(enemy.positionFine.x / FINE_UNITS_PER_CELL),
        y: Math.trunc(enemy.positionFine.y / FINE_UNITS_PER_CELL),
      },
      foot: { x: centerX, y: feetY },
      spriteBounds: {
        left: centerX - width / 2,
        top: feetY - height,
        right: centerX + width / 2,
        bottom: feetY,
      },
    };
  };
  const horseGeometry = sprite(horse);
  const wagonGeometry = sprite(wagon);
  return {
    frame: view.frame,
    wave: view.wave ? { phase: view.wave.phase, lives: view.wave.lives, number: view.wave.number } : null,
    horse: horseGeometry,
    wagon: wagonGeometry,
    footDistancePx: Math.hypot(
      horseGeometry.foot.x - wagonGeometry.foot.x,
      horseGeometry.foot.y - wagonGeometry.foot.y,
    ),
    mapViewport: {
      origin: viewport.origin,
      tileSize: viewport.tileSize,
      width: viewport.mapWidth,
      height: viewport.mapHeight,
    },
  };
}

async function captureCanvasFrames(
  page: import('@playwright/test').Page,
  testInfo: import('@playwright/test').TestInfo,
  capture: WagonCapture,
  frames: readonly number[],
  camera: typeof FORK_INSPECTION_CAMERA,
  filenamePrefix: string,
) {
  const measurements = [];
  await mkdir(testInfo.outputDir, { recursive: true });
  for (const frame of frames) {
    const view = capture.views.get(frame);
    expect(view, `expected deterministic official frame ${frame}`).toBeDefined();
    const currentView = view!;
    const assets = [...new Set([
      ...recordProductionDrawCalls(currentView).map(({ asset }) => asset),
      ...REQUIRED_HUD_ASSETS,
    ])].filter((asset) => asset !== '<unknown>')
      .map((asset) => [asset, gameAssetRelativePath(asset)] as const);
    const imageData = await page.evaluate(async ({ scene, assetEntries, inspectionCamera }) => {
      const rendererUrl = '/src/render/canvas-renderer.ts';
      const { drawGame } = await import(rendererUrl);
      const images: Record<string, HTMLImageElement> = {};
      await Promise.all(assetEntries.map(async ([asset, relativePath]) => {
        const image = new Image();
        image.src = `/assets/${relativePath}`;
        await image.decode();
        images[asset] = image;
      }));
      const canvas = document.createElement('canvas');
      canvas.width = 1_024;
      canvas.height = 576;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas 2D is unavailable');
      context.imageSmoothingEnabled = false;
      drawGame(context, scene as never, images as never, 1, inspectionCamera as never);
      return canvas.toDataURL('image/png').split(',')[1]!;
    }, { scene: currentView, assetEntries: assets, inspectionCamera: camera });

    const screenshot = Buffer.from(imageData, 'base64');
    const filename = `${filenamePrefix}-frame-${frame}.png`;
    await writeFile(join(testInfo.outputDir, filename), screenshot);
    await testInfo.attach(filename, { body: screenshot, contentType: 'image/png' });
    measurements.push(wagonGeometry(currentView, capture.groupId, camera));
  }
  await writeFile(join(testInfo.outputDir, `${filenamePrefix}-measurements.json`), JSON.stringify(measurements, null, 2));
  return measurements;
}

test('captures real Canvas composites of the official Fort Kaboom convoy through its fork', async ({ page }, testInfo) => {
  await page.goto('/');
  const capture = await captureFortKaboomSeedSixWagonFrames();
  const measurements = await captureCanvasFrames(
    page,
    testInfo,
    capture,
    [643, 651, 658],
    FORK_INSPECTION_CAMERA,
    'fort-kaboom-seed-6',
  );

  const report = {
    source: 'Fort Kaboom Level 3 official content, medium, random seed 6',
    scenarioOverride: null,
    startingLives: 50,
    groupId: capture.groupId,
    horseTurnFrame: capture.horseTurnFrame,
    wagonTurnFrame: capture.wagonTurnFrame,
    measurements,
  };
  console.log(`[wagon-rendered-fork] ${JSON.stringify(report)}`);
  expect(measurements.map(({ frame }) => frame)).toEqual([643, 651, 658]);
  expect(measurements.every(({ wave }) => wave?.phase === 'active' && wave.lives === 50)).toBe(true);
  expect(measurements.every(({ horse, wagon }) => horse.spriteBounds.left >= 0
    && horse.spriteBounds.right <= LOGICAL_FRAME_WIDTH
    && wagon.spriteBounds.left >= 0
    && wagon.spriteBounds.right <= LOGICAL_FRAME_WIDTH
    && horse.spriteBounds.top >= 0
    && wagon.spriteBounds.top >= 0
    && horse.spriteBounds.bottom <= LOGICAL_FRAME_HEIGHT
    && wagon.spriteBounds.bottom <= LOGICAL_FRAME_HEIGHT)).toBe(true);
});

test('captures an unoccluded official Level 9 branch while the wagon follows the horse', async ({ page }, testInfo) => {
  await page.goto('/');
  const capture = await captureOfficialLevelNineWagonFrames();
  expect(capture.horseTurnFrame).toBe(109);
  expect(capture.wagonTurnFrame).toBe(124);
  const measurements = await captureCanvasFrames(
    page,
    testInfo,
    capture,
    [109, 116, 124],
    FORK_INSPECTION_CAMERA,
    'level-9-seed-1',
  );

  expect(measurements.map(({ frame }) => frame)).toEqual([109, 116, 124]);
  expect(measurements.map(({ horse, wagon }) => [horse.direction, wagon.direction])).toEqual([
    ['south', 'west'],
    ['south', 'west'],
    ['south', 'south'],
  ]);
  expect(measurements.every(({ wave }) => wave?.phase === 'active')).toBe(true);
  console.log(`[wagon-unoccluded-fork] ${JSON.stringify({
    scenario: capture.scenarioId,
    groupId: capture.groupId,
    horseTurnFrame: capture.horseTurnFrame,
    wagonTurnFrame: capture.wagonTurnFrame,
    measurements,
  })}`);
});
