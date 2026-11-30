import { Buffer } from 'node:buffer';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { getMapViewport } from '../../src/render/canvas-renderer';
import { gameAssetRelativePath } from '../../src/render/game-asset-path';
import type { GameView } from '../../src/game';
import { recordProductionDrawCalls } from '../helpers/record-production-draws';

test('Hoover Valley production Canvas renders terrain, scenery, starting units, dynamite, and Steamer from the APK TDM', async ({ page }, testInfo) => {
  await page.goto('/');
  const view = await page.evaluate(async () => {
    const bootstrapPath: string = '/src/bootstrap/browser.ts';
    const campaignPath: string = '/src/content/official-campaign.ts';
    const { createBrowserGame } = await import(bootstrapPath) as typeof import('../../src/bootstrap/browser');
    const { officialCampaignStages } = await import(campaignPath) as typeof import('../../src/content/official-campaign');
    const stage = officialCampaignStages.find(({ globalLevel }) => globalLevel === 44);
    if (!stage) throw new Error('Hoover Valley is not registered as formal Level 44');
    const game = createBrowserGame(officialCampaignStages.map(({ scenarioId }) => scenarioId));
    const session = await game.open({
      scenarioId: stage.scenarioId,
      mode: 'formal',
      difficulty: 'medium',
      randomSeed: 47,
    });
    try {
      return structuredClone(session.observe());
    } finally {
      session.close();
    }
  }) as GameView;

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

  expect(view.scenarioId).toBe('campaign-nevada-04');
  expect(view.map.width).toBe(32);
  expect(view.map.height).toBe(24);
  expect(view.routes).toHaveLength(7);
  expect(view.units.filter(({ movementGroupId }) => (
    movementGroupId === 'nevada-04-steamer-27-10'
  ))).toHaveLength(4);
  expect(viewport.mapWidth).toBe(1_024);
  expect(viewport.mapHeight).toBe(768);
  expect(viewport.origin.x).toBe(0);
  expect(viewport.origin.y).toBeLessThan(0);
  expect(screenshot.byteLength).toBeGreaterThan(20_000);
});
