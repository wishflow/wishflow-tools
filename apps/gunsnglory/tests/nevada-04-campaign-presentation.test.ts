import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { nevada04CampaignCopy } from '../src/content/nevada-04-campaign-copy';
import { nevada04AmbientMusic, nevada04BattleMusicForWave, nevada04BattleMusicLoops } from '../src/content/nevada-04-music';
import { nevada04CampaignPortraitAssets, nevada04WaveIntros } from '../src/content/nevada-04-wave-intros';
import { gameAssetRelativePath } from '../src/render/game-asset-path';

const appRoot = path.resolve(import.meta.dirname, '..');

const expectedDialogue = [
  ['T_CAMPAIGN_44_1', 'Calamity', 'oregon_dakota_portrait_calamity', 'This valley is the perfect hunting ground for settlers, and there are already some of them to the north.'],
  ['T_CAMPAIGN_44_2', 'Geezer', 'oregon_dakota_portrait_geezer', 'Good shot, girlie, but can you hit those to the south as well?'],
  ['T_CAMPAIGN_44_3', 'Indian', 'portrait_indian', 'This is a place of great power, the settlers must no pass!'],
  ['T_CAMPAIGN_44_4', 'Settlers', 'portrait_settlers', '"Wasn\'t it nice from the captain to drop us off here? Though it does look kind of dry around here."'],
  ['T_CAMPAIGN_44_5', 'Pedro', 'portrait_pedro', '"Dry? We just have to blow up that dam and you\'ll never again complain that it\'s dry."'],
  ['T_CAMPAIGN_44_6', 'Deserter', 'portrait_deserter', '"Ready to intercept these gold wagons, sir! Can\'t wait to get my share!"'],
  ['T_CAMPAIGN_44_7', 'Pedro', 'portrait_pedro', 'Me too! Damn, I need some drinks and some fireworks from our new friends.'],
  ['T_CAMPAIGN_44_8', 'Pyromaniac', 'portrait_pyromaniac', '"Yes! I can\'t wait to blow up more stuff with my rockets!"'],
  ['T_CAMPAIGN_44_9', 'Boss', 'oregon_dakota_portrait_boss', '"Don\'t let them touch my gold! I want to take a bath in it."'],
] as const;

test('Hoover Valley preserves its APK title, overview, nine dialogue strings, and portrait order', () => {
  assert.deepEqual(nevada04CampaignCopy.title, { en: 'Hoover Valley', zh: '胡佛谷' });
  assert.equal(nevada04CampaignCopy.overview.en,
    'Hoover Valley is a well traveled location, mainly because of the nearby lake, in which you can take a swim after a having nice, long walk.');
  assert.deepEqual(nevada04WaveIntros.map(({ dialogueResource, speaker, portraitAsset, text }) => [
    dialogueResource, speaker.en, portraitAsset, text.en,
  ]), expectedDialogue);
  assert.deepEqual(nevada04WaveIntros.map(({ waveNumber }) => waveNumber), Array.from({ length: 9 }, (_, index) => index + 1));
  assert.ok(nevada04WaveIntros.every(({ speaker, text, voiceSound }) => (
    speaker.zh.trim().length > 0 && text.zh.trim().length > 0 && voiceSound === undefined
  )), 'Chinese is translated and unsupported voice assignments are not invented');
  assert.deepEqual(nevada04CampaignPortraitAssets, [...new Set(expectedDialogue.map((row) => row[2]))]);
});

test('Hoover Valley portraits and Nevada music are bundled and selected by wave', () => {
  for (const portrait of nevada04CampaignPortraitAssets) {
    const imagePath = path.join(appRoot, 'public/assets', gameAssetRelativePath(portrait));
    assert.equal(existsSync(imagePath), true, `${portrait} is bundled`);
    assert.equal(readFileSync(imagePath).toString('ascii', 1, 4), 'PNG');
  }

  assert.equal(nevada04AmbientMusic, 'music_atmo_nevada');
  assert.deepEqual(nevada04BattleMusicLoops, ['music_nevada', 'music_loop3', 'music_loop4']);
  assert.deepEqual(Array.from({ length: 9 }, (_, index) => nevada04BattleMusicForWave(index)), [
    'music_nevada', 'music_loop3', 'music_loop4',
    'music_nevada', 'music_loop3', 'music_loop4',
    'music_nevada', 'music_loop3', 'music_loop4',
  ]);
  assert.throws(() => nevada04BattleMusicForWave(-1), RangeError);
  for (const track of [nevada04AmbientMusic, ...nevada04BattleMusicLoops]) {
    const bytes = readFileSync(path.join(appRoot, 'public/assets/music', `${track}.ogg`));
    assert.equal(bytes.toString('ascii', 0, 4), 'OggS', `${track} is bundled as Ogg audio`);
  }

  const mainSource = readFileSync(path.join(appRoot, 'src/main.ts'), 'utf8');
  assert.match(mainSource, /\.\.\.nevada04CampaignPortraitAssets,/);
  assert.match(mainSource, /if \(scenarioId === nevada04CampaignId\) return nevada04WaveIntros;/);
  assert.match(mainSource, /nevada04BattleMusicForWave\(waveIndex\)/);
  assert.match(mainSource, /session\.startRecord\.scenarioId === nevada04CampaignId\s*\?\s*nevada04AmbientMusic/);
});
