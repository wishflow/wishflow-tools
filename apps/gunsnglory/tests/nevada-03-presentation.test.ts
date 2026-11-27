import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { nevada03CampaignCopy } from '../src/content/nevada-03-campaign-copy';
import { createNevada03CampaignContent } from '../src/content/nevada-03-campaign';
import { nevada03AmbientMusic, nevada03BattleMusicForWave, nevada03BattleMusicLoops } from '../src/content/nevada-03-music';
import { nevada03CampaignPortraitAssets, nevada03WaveIntros } from '../src/content/nevada-03-wave-intros';
import { collectScenarioImageAssetNames } from '../src/content/scenario-image-assets';
import { gameAssetRelativePath } from '../src/render/game-asset-path';

const appRoot = path.resolve(import.meta.dirname, '..');

const expectedDialogue = [
  [1, 'T_CAMPAIGN_43_1', 'Gambler', 'portrait_gambler', 'Gamble with me and win something awesome!'],
  [2, 'T_CAMPAIGN_43_2', 'Gambler', 'portrait_gambler', 'One more round? I bet those settlers in the east wanna play.'],
  [3, 'T_CAMPAIGN_43_3', 'Pedro', 'portrait_pedro', '"Damn, I\'m out of money."'],
  [4, 'T_CAMPAIGN_43_4', 'Pyromaniac', 'portrait_pyromaniac', '"Don\'t worry, we can get more gold from the settlers."'],
  [5, 'T_CAMPAIGN_43_5', 'Gambler', 'portrait_gambler', 'Oh, look at all the shiny stuff. I bet we can steal it!'],
  [6, 'T_CAMPAIGN_43_6', 'Boss', 'oregon_dakota_portrait_boss', '"Bah, they are cheating here! I\'ll go to Las Vegas!"'],
] as const;

test('Reno preserves APK level copy and all six dialogue resources with speaker and portrait order', () => {
  assert.deepEqual(nevada03CampaignCopy.title, { en: 'Reno', zh: '雷诺' });
  assert.deepEqual(nevada03CampaignCopy.overview, {
    en: 'Reno is a beautiful small town which is famous for its casino.',
    zh: '雷诺是座美丽的小镇，以赌场闻名。',
  });
  assert.deepEqual(nevada03WaveIntros.map(({ waveNumber, dialogueResource, speaker, portraitAsset, text }) => [
    waveNumber, dialogueResource, speaker.en, portraitAsset, text.en,
  ]), expectedDialogue);
  assert.deepEqual(nevada03WaveIntros.map(({ waveNumber }) => waveNumber), [1, 2, 3, 4, 5, 6]);
  assert.ok(nevada03WaveIntros.every(({ speaker, text, voiceSound }) => (
    speaker.zh.trim().length > 0 && text.zh.trim().length > 0 && voiceSound === undefined
  )), 'Chinese is a project translation and no unverified character voices are assigned');
  assert.deepEqual(nevada03CampaignPortraitAssets, [
    'portrait_gambler', 'portrait_pedro', 'portrait_pyromaniac', 'oregon_dakota_portrait_boss',
  ]);
});

test('Reno dialogue portraits and Nevada music files are bundled for offline use', () => {
  for (const portrait of nevada03CampaignPortraitAssets) {
    const imagePath = path.join(appRoot, 'public/assets', gameAssetRelativePath(portrait));
    assert.equal(existsSync(imagePath), true, `${portrait} is bundled`);
    assert.equal(readFileSync(imagePath).toString('ascii', 1, 4), 'PNG');
  }

  assert.equal(nevada03AmbientMusic, 'music_atmo_nevada');
  assert.deepEqual(nevada03BattleMusicLoops, ['music_nevada', 'music_loop3', 'music_loop4']);
  assert.deepEqual(Array.from({ length: 6 }, (_, index) => nevada03BattleMusicForWave(index)), [
    'music_nevada', 'music_loop3', 'music_loop4', 'music_nevada', 'music_loop3', 'music_loop4',
  ]);
  assert.throws(() => nevada03BattleMusicForWave(-1), RangeError);
  for (const track of [nevada03AmbientMusic, ...nevada03BattleMusicLoops]) {
    const bytes = readFileSync(path.join(appRoot, 'public/assets/music', `${track}.ogg`));
    assert.equal(bytes.toString('ascii', 0, 4), 'OggS', `${track} is bundled as Ogg audio`);
  }
});

test('Reno scene and portrait images are included in the page startup preload', () => {
  const scenario = createNevada03CampaignContent([
    'campaign-oregon-10', 'campaign-dakota-10', 'campaign-nevada-10', 'campaign-alaska-10',
    'campaign-mississippi-10',
  ]);
  const scenarioAssets = collectScenarioImageAssetNames([scenario]);
  const mainSource = readFileSync(path.join(appRoot, 'src/main.ts'), 'utf8');

  assert.ok(mainSource.includes("createNevada03CampaignContent([...allMississippiUnitUnlocks, 'campaign-mississippi-10', 'campaign-alaska-10'])"),
    'Reno map, decoration, pool and Salesman-unlock images are in the shared startup scenario collection');
  assert.ok(mainSource.includes('...nevada03CampaignPortraitAssets'), 'all Reno dialogue portraits are in the startup preload');
  for (const asset of [...scenarioAssets, ...nevada03CampaignPortraitAssets]) {
    const imagePath = path.join(appRoot, 'public/assets', gameAssetRelativePath(asset));
    assert.equal(existsSync(imagePath), true, `${asset} is available offline`);
  }
});
