import { expect, test } from '@playwright/test';

async function keepSoundOff(page: import('@playwright/test').Page): Promise<void> {
  const sound = page.getByTestId('menu-sound');
  if (await sound.getAttribute('aria-pressed') !== 'false') await sound.click();
}

async function writeEmptyProfile(page: import('@playwright/test').Page): Promise<void> {
  await page.evaluate(async () => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open('gunsnglory-profile', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const database = request.result;
      const transaction = database.transaction('profiles', 'readwrite');
      transaction.objectStore('profiles').put({
        id: 'default', schemaVersion: 2,
        settings: { simulationSpeed: 1, difficulty: 'medium', soundEnabled: false },
        completedScenarios: [], highScores: {}, appliedSettlementIds: [], revision: 1,
        lastOperationId: 'seed-nevada-03-replay-import', lastRequestDigest: 'seed-nevada-03-replay-import',
      });
      transaction.oncomplete = () => { database.close(); resolve(); };
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    };
  }));
}

test('Reno replay import restores its saved Salesman content snapshot', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await keepSoundOff(page);
  await writeEmptyProfile(page);
  await page.reload();
  await keepSoundOff(page);

  const replays = await page.evaluate(async () => {
    const loadModule = (specifier: string) => import(specifier);
    const [bootstrap, replay, identity, contentVersion] = await Promise.all([
      loadModule('/src/bootstrap/browser.ts') as Promise<typeof import('../../src/bootstrap/browser')>,
      loadModule('/src/game/replay.ts') as Promise<typeof import('../../src/game/replay')>,
      loadModule('/src/content/nevada-03-identity.ts') as Promise<typeof import('../../src/content/nevada-03-identity')>,
      loadModule('/src/content/nevada-03-content-version.ts') as Promise<typeof import('../../src/content/nevada-03-content-version')>,
    ]);
    const scenarioId = identity.nevada03CampaignId;
    const results: Record<string, string> = {};
    for (const snapshot of [{ salesman: false }, { salesman: true }]) {
      const version = contentVersion.nevada03CampaignContentVersionFromSnapshot(snapshot);
      const game = bootstrap.createBrowserGameForNevada03Replay(version);
      const session = await game.open({
        scenarioId, contentVersion: version, mode: 'free', difficulty: 'medium',
        randomSeed: snapshot.salesman ? 43_002 : 43_001,
      });
      try {
        const initialDigest = await replay.replayStateDigest(replay.captureReplayState(session.observe()));
        const mismatch = `sha256:${'0'.repeat(64)}`;
        const payload = {
          formatVersion: replay.GAME_REPLAY_FORMAT_VERSION,
          rulesVersion: replay.GAME_RULES_VERSION,
          startRecord: session.startRecord,
          frames: [{ frame: 1, deltaMs: 0, tileSizePixels: 32, intents: [] }],
          checkpoints: [
            { frame: 0, stateDigest: initialDigest },
            { frame: 1, stateDigest: mismatch },
          ],
          terminal: {
            frame: 1,
            settlement: { outcome: 'victory' as const, scoreBase: 0, displayScore: 0, highScoreCandidate: 0 },
            stateDigest: mismatch,
          },
        };
        results[snapshot.salesman ? 'salesman' : 'default'] = await replay.serializeReplay(payload);
        if (!snapshot.salesman) {
          results.unsupported = await replay.serializeReplay({
            ...payload,
            startRecord: { ...session.startRecord, contentVersion: `${version}-unsupported` },
          });
        }
      } finally {
        session.close();
      }
    }
    return results;
  });

  for (const key of ['default', 'salesman']) {
    await page.getByTestId('import-replay').setInputFiles({
      name: `reno-${key}.replay.json`, mimeType: 'application/json', buffer: Buffer.from(replays[key]!),
    });
    await expect(page.getByTestId('replay-status')).toHaveText(
      'Replay verification failed: a checkpoint or result differs.',
    );
  }

  await page.getByTestId('import-replay').setInputFiles({
    name: 'reno-unsupported-version.replay.json', mimeType: 'application/json',
    buffer: Buffer.from(replays.unsupported!),
  });
  await expect(page.getByTestId('replay-status')).toHaveText(
    'Replay content version is unavailable in this build.',
  );
  await expect(page.getByTestId('menu-sound')).toHaveAttribute('aria-pressed', 'false');
});
