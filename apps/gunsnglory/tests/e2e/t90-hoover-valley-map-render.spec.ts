import { Buffer } from 'node:buffer';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import map from '../../src/content/nevada-04.json';
import { createNevada04Dynamite } from '../../src/content/nevada-04-dynamite';
import { createNevada04MapScene } from '../../src/content/nevada-04-scene';
import { nevada04RouteDefinitions } from '../../src/content/nevada-04-routes';
import { createNevada04SteamerUnits } from '../../src/content/nevada-04-steamer';
import { createNevada04MapUnits } from '../../src/content/nevada-04-units';
import { createGame, type PreviewWaveDefinition, type ScenarioContent } from '../../src/game';
import { getMapViewport } from '../../src/render/canvas-renderer';
import { gameAssetRelativePath } from '../../src/render/game-asset-path';
import { recordProductionDrawCalls } from '../helpers/record-production-draws';

function createMapScenario(): ScenarioContent {
  const spawns = [...new Map(nevada04RouteDefinitions.map(({ spawn }) => [
    `${spawn.cell.x},${spawn.cell.y}:${spawn.direction}`, spawn,
  ])).values()];
  const exits = [...new Map(nevada04RouteDefinitions.map(({ exit }) => [`${exit.x},${exit.y}`, exit])).values()];
  const firstRoute = nevada04RouteDefinitions[0]!;
  const previewWave: PreviewWaveDefinition = {
    number: 1,
    initialLives: 25,
    initialCash: 130,
    enemyHitPointMultiplierPercentByDifficulty: { easy: 75, medium: 100, hard: 150 },
    enemy: { hitPoints: 1, cashReward: 0, penetration: { light: 0, fire: 0, heavy: 0, poison: 0 } },
    spawn: spawns[0]!,
    additionalSpawns: spawns.slice(1),
    routes: nevada04RouteDefinitions,
    baseEnemySpeed: 500,
    speedMultiplierMin: 100,
    speedMultiplierCount: 1,
    escapePenalty: 1,
    redirects: firstRoute.redirects,
    exit: firstRoute.exit,
    additionalExits: exits.filter(({ x, y }) => x !== firstRoute.exit.x || y !== firstRoute.exit.y),
  };
  return {
    id: 'hoover-valley-map-render-test',
    formalSettlementSupported: true,
    title: { en: 'Hoover Valley render test', zh: '胡佛谷地图渲染检查' },
    map: createNevada04MapScene(),
    originalTileGrid: map.originalTileGrid,
    units: [...createNevada04MapUnits(() => true), ...createNevada04SteamerUnits()],
    dynamite: createNevada04Dynamite(true),
    previewWave,
  };
}

test('Hoover Valley production Canvas renders terrain, scenery, starting units, dynamite, and Steamer from the APK TDM', async ({ page }, testInfo) => {
  await page.goto('/');
  const scenario = createMapScenario();
  const session = await createGame({ scenarios: { [scenario.id]: scenario } }).open({
    scenarioId: scenario.id,
    mode: 'free',
    difficulty: 'medium',
    randomSeed: 47,
  });

  try {
    const view = session.observe();
    const viewport = getMapViewport(view);
    const assets = [...new Set([
      ...recordProductionDrawCalls(view).map(({ asset }) => asset),
      'gng_hud_1_top_star',
    ])].filter((asset) => asset !== '<unknown>')
      .map((asset) => [asset, gameAssetRelativePath(asset)] as const);
    const imageData = await page.evaluate(async ({ scene, assetEntries }) => {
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
      drawGame(context, scene as never, images as never, 1, undefined, false);
      return canvas.toDataURL('image/png').split(',')[1]!;
    }, { scene: view, assetEntries: assets });
    const screenshot = Buffer.from(imageData, 'base64');
    await mkdir(testInfo.outputDir, { recursive: true });
    await writeFile(join(testInfo.outputDir, 'hoover-valley-map.png'), screenshot);
    await testInfo.attach('hoover-valley-map.png', { body: screenshot, contentType: 'image/png' });

    expect(view.map.width).toBe(32);
    expect(view.map.height).toBe(24);
    expect(view.routes).toHaveLength(7);
    expect(viewport.mapWidth).toBe(1_024);
    expect(viewport.mapHeight).toBe(768);
    expect(viewport.origin.x).toBe(0);
    expect(viewport.origin.y).toBeLessThan(0);
    expect(screenshot.byteLength).toBeGreaterThan(20_000);
  } finally {
    session.close();
  }
});
