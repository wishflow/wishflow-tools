import { expect, test } from '@playwright/test';

async function keepSoundOff(page: import('@playwright/test').Page): Promise<void> {
  const sound = page.getByTestId('menu-sound');
  if (await sound.getAttribute('aria-pressed') !== 'false') await sound.click();
}

async function writeProfile(page: import('@playwright/test').Page, completedScenarios: string[]): Promise<void> {
  await page.evaluate(async (completed) => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open('gunsnglory-profile', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const database = request.result;
      const transaction = database.transaction('profiles', 'readwrite');
      transaction.objectStore('profiles').put({
        id: 'default', schemaVersion: 2,
        settings: { simulationSpeed: 1, difficulty: 'medium', soundEnabled: false },
        completedScenarios: completed, highScores: {}, appliedSettlementIds: [], revision: 1,
        lastOperationId: 'seed-hoover-integration', lastRequestDigest: 'seed-hoover-integration',
      });
      transaction.oncomplete = () => { database.close(); resolve(); };
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    };
  }), completedScenarios);
}

test('Free Play opens Hoover Valley with its map, bilingual overview, nine-wave opening, and APK portraits', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await keepSoundOff(page);
  await writeProfile(page, []);
  await page.reload();
  await keepSoundOff(page);

  await page.getByTestId('menu-free-play').click();
  await page.getByTestId('campaign-region-nevada').click();
  await expect(page.getByTestId('campaign-menu-progress')).toContainText('4 implemented levels available');
  await expect(page.getByTestId('campaign-level-44')).toBeEnabled();
  await page.getByTestId('campaign-level-44').click();

  await expect(page.getByRole('heading', { name: 'Hoover Valley' })).toBeVisible();
  const mapArt = page.locator('.campaign-overview-level-art');
  await expect(mapArt).toHaveAttribute('src', /gng_levelmap_47\.png/);
  await expect.poll(() => mapArt.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByTestId('campaign-overview-minimap')).toHaveAttribute(
    'data-scenario-id', 'campaign-nevada-04',
  );
  await expect(page.locator('.campaign-level-description')).toHaveText(
    'Hoover Valley is a well traveled location, mainly because of the nearby lake, in which you can take a swim after a having nice, long walk.',
  );

  await page.getByRole('button', { name: 'Switch interface language to Chinese' }).click();
  await expect(page.getByRole('heading', { name: '胡佛谷' })).toBeVisible();
  await expect(page.locator('.campaign-level-description')).toHaveText(
    '胡佛谷交通繁忙，主要是因为附近有一座湖。走过一段惬意的长路后，你可以到湖里游泳。',
  );
  await page.getByRole('button', { name: '切换界面语言为英文' }).click();

  await page.getByTestId('campaign-stage-play').click();
  for (const difficulty of ['easy', 'medium', 'hard']) {
    await expect(page.getByTestId(`campaign-difficulty-${difficulty}`)).toBeEnabled();
  }
  await page.getByTestId('campaign-difficulty-medium').click();

  await expect(page.locator('#scene-title')).toHaveText('Hoover Valley · Level 44');
  await expect(page.getByTestId('scene-context')).toHaveText('FREE PLAY · NEVADA · 44');
  await expect(page.getByTestId('campaign-wave-intro')).toBeVisible();
  await expect(page.getByTestId('campaign-wave-intro-wave')).toHaveText('Wave 1 of 9');
  await expect(page.getByTestId('campaign-wave-intro-text')).toHaveText(
    'This valley is the perfect hunting ground for settlers, and there are already some of them to the north.',
  );
  const portrait = page.getByTestId('campaign-wave-intro-portrait');
  await expect(portrait).toHaveAttribute('src', /oregon_dakota_portrait_calamity\.png/);
  await expect.poll(() => portrait.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByTestId('asset-load-error')).toBeHidden();
  await expect(page.getByTestId('menu-sound')).toHaveAttribute('aria-pressed', 'false');
});

test('Formal Hoover Valley remains locked until Reno is recorded as complete', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await keepSoundOff(page);
  await writeProfile(page, []);
  await page.reload();
  await keepSoundOff(page);

  await page.getByTestId('menu-start').click();
  await page.getByTestId('campaign-region-nevada').click();
  await expect(page.getByTestId('campaign-level-44')).toBeDisabled();

  await writeProfile(page, ['campaign-nevada-03']);
  await page.reload();
  await keepSoundOff(page);
  await page.getByTestId('menu-start').click();
  await page.getByTestId('campaign-region-nevada').click();
  await expect(page.getByTestId('campaign-level-44')).toBeEnabled();
  await page.getByTestId('campaign-level-44').click();
  await expect(page.getByRole('heading', { name: 'Hoover Valley' })).toBeVisible();
  await page.getByTestId('campaign-stage-play').click();
  await page.getByTestId('campaign-difficulty-medium').click();
  await expect(page.locator('#scene-title')).toHaveText('Hoover Valley · Level 44');
  await expect(page.getByTestId('scene-context')).toHaveText('NEVADA · 44');
  await expect(page.getByTestId('campaign-wave-intro-wave')).toHaveText('Wave 1 of 9');
});
