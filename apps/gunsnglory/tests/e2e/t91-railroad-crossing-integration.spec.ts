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
        lastOperationId: 'seed-railroad-crossing-integration',
        lastRequestDigest: 'seed-railroad-crossing-integration',
      });
      transaction.oncomplete = () => { database.close(); resolve(); };
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    };
  }), completedScenarios);
}

test('Free Play opens Railroad Crossing with localized details, original art, and wave one', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await keepSoundOff(page);
  await writeProfile(page, []);
  await page.reload();
  await keepSoundOff(page);

  await page.getByTestId('menu-free-play').click();
  await page.getByTestId('campaign-region-nevada').click();
  await expect(page.getByTestId('campaign-menu-progress')).toContainText('5 implemented levels available');
  await expect(page.getByTestId('campaign-level-45')).toBeEnabled();
  await page.getByTestId('campaign-level-45').click();

  await expect(page.getByRole('heading', { name: 'Railroad Crossing' })).toBeVisible();
  const mapArt = page.locator('.campaign-overview-level-art');
  await expect(mapArt).toHaveAttribute('src', /gng_levelmap_48\.png/);
  await expect.poll(() => mapArt.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByTestId('campaign-overview-minimap')).toHaveAttribute(
    'data-scenario-id', 'campaign-nevada-05',
  );
  await expect(page.locator('.campaign-level-description')).toHaveText(
    'Settlers travelling by train often make a short stop at Railroad Crossing before continuing their journey.',
  );

  await page.getByRole('button', { name: 'Switch interface language to Chinese' }).click();
  await expect(page.getByRole('heading', { name: '铁路道口' })).toBeVisible();
  await expect(page.locator('.campaign-level-description')).toHaveText(
    '乘火车旅行的拓荒者常会在铁路道口短暂停留，然后继续他们的旅程。',
  );
  await page.getByRole('button', { name: '切换界面语言为英文' }).click();

  await page.getByTestId('campaign-stage-play').click();
  for (const difficulty of ['easy', 'medium', 'hard']) {
    await expect(page.getByTestId(`campaign-difficulty-${difficulty}`)).toBeEnabled();
  }
  await page.getByTestId('campaign-difficulty-medium').click();

  await expect(page.locator('#scene-title')).toHaveText('Railroad Crossing · Level 45');
  await expect(page.getByTestId('scene-context')).toHaveText('FREE PLAY · NEVADA · 45');
  await expect(page.getByTestId('campaign-wave-intro-wave')).toHaveText('Wave 1 of 8');
  await expect(page.getByTestId('campaign-wave-intro-text')).toHaveText(
    'Quick, my love. We can still catch the train to Las Vegas if we hurry.',
  );
  const portrait = page.getByTestId('campaign-wave-intro-portrait');
  await expect(portrait).toHaveAttribute('src', /portrait_settlers\.png/);
  await expect.poll(() => portrait.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByTestId('asset-load-error')).toBeHidden();
  await expect(page.getByTestId('menu-sound')).toHaveAttribute('aria-pressed', 'false');
});

test('Formal Railroad Crossing stays locked until Hoover Valley is completed', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await keepSoundOff(page);
  await writeProfile(page, []);
  await page.reload();
  await keepSoundOff(page);

  await page.getByTestId('menu-start').click();
  await page.getByTestId('campaign-region-nevada').click();
  await expect(page.getByTestId('campaign-level-45')).toBeDisabled();

  await writeProfile(page, ['campaign-nevada-04']);
  await page.reload();
  await keepSoundOff(page);
  await page.getByTestId('menu-start').click();
  await page.getByTestId('campaign-region-nevada').click();
  await expect(page.getByTestId('campaign-level-45')).toBeEnabled();
  await page.getByTestId('campaign-level-45').click();
  await expect(page.getByRole('heading', { name: 'Railroad Crossing' })).toBeVisible();
  await page.getByTestId('campaign-stage-play').click();
  await page.getByTestId('campaign-difficulty-medium').click();
  await expect(page.locator('#scene-title')).toHaveText('Railroad Crossing · Level 45');
  await expect(page.getByTestId('scene-context')).toHaveText('NEVADA · 45');
  await expect(page.getByTestId('campaign-wave-intro-wave')).toHaveText('Wave 1 of 8');
  await expect(page.getByTestId('menu-sound')).toHaveAttribute('aria-pressed', 'false');
});
