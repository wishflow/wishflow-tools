import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import { nevada05CampaignCopy } from '../src/content/nevada-05-campaign-copy';
import { nevada05CampaignPortraitAssets, nevada05WaveIntros } from '../src/content/nevada-05-wave-intros';
import {
  nevada05AmbientMusic,
  nevada05BattleMusicForWave,
  nevada05BattleMusicLoops,
} from '../src/content/nevada-05-music';

const appRoot = resolve(import.meta.dirname, '..');

test('Railroad Crossing copy and wave intros match APK strings and confirmed presentation calls', () => {
  assert.deepEqual(nevada05CampaignCopy, {
    title: { en: 'Railroad Crossing', zh: '铁路道口' },
    overview: {
      en: 'Settlers travelling by train often make a short stop at Railroad Crossing before continuing their journey.',
      zh: '乘火车旅行的拓荒者常会在铁路道口短暂停留，然后继续他们的旅程。',
    },
  });

  assert.deepEqual(nevada05WaveIntros.map(({ waveNumber, dialogueResource }) => [waveNumber, dialogueResource]), [
    [1, 'T_CAMPAIGN_45_1'],
    [2, 'T_CAMPAIGN_45_2'],
    [3, 'T_CAMPAIGN_45_3'],
    [4, 'T_CAMPAIGN_45_4'],
    [5, 'T_CAMPAIGN_45_5'],
    [6, 'T_CAMPAIGN_45_6'],
    [7, 'T_CAMPAIGN_45_7'],
    [8, 'T_CAMPAIGN_45_8'],
  ]);
  assert.deepEqual(nevada05WaveIntros.map(({ speaker, portraitAsset, voiceSound }) => [
    speaker.en, portraitAsset, voiceSound,
  ]), [
    ['Settlers', 'portrait_settlers', 'sound_siedler'],
    ['Engineer', 'portrait_engineer', undefined],
    ['Settlers', 'portrait_settlers', 'sound_siedler'],
    ['Gunslinger', 'portrait_gunslinger', 'sound_desperado_yihaa'],
    ['Pedro', 'portrait_pedro', 'sound_pedro'],
    ['Calamity', 'oregon_dakota_portrait_calamity', 'sound_sniper_laughing'],
    ['Engineer', 'portrait_engineer', undefined],
    ['Boss', 'oregon_dakota_portrait_boss', 'sound_cattle_baron'],
  ]);
  assert.deepEqual(nevada05WaveIntros.map(({ text }) => text.en), [
    'Quick, my love. We can still catch the train to Las Vegas if we hurry.',
    'All aboard! The train to California is departing soon.',
    'We have to go to a different platform. Hurry up, or we will miss the train.',
    "Come on, guys! We still need tickets if we don't wanna be stuck here.",
    'No problem. We can hold up the train as soon as it leaves the city.',
    'Gotcha! I can get to the next city with your ticket.',
    "I'll take you to the next city without a ticket... if you pay up.",
    "Hey, mommy, look at me! I'm on my way to the promised land!",
  ]);
  assert.ok(nevada05WaveIntros.every(({ text }) => text.zh.length > 0));
  assert.deepEqual(nevada05CampaignPortraitAssets, [
    'portrait_settlers',
    'portrait_engineer',
    'portrait_gunslinger',
    'portrait_pedro',
    'oregon_dakota_portrait_calamity',
    'oregon_dakota_portrait_boss',
  ]);
  for (const portrait of nevada05CampaignPortraitAssets) {
    assert.equal(existsSync(resolve(appRoot, 'public/assets', `${portrait}.png`)), true, `${portrait} image exists`);
  }
});

test('Railroad Crossing selects the Nevada music cycle by APK zero-based wave index without playing it', () => {
  assert.equal(nevada05AmbientMusic, 'music_atmo_nevada');
  assert.deepEqual(nevada05BattleMusicLoops, ['music_nevada', 'music_loop3', 'music_loop4']);
  assert.deepEqual(Array.from({ length: 8 }, (_, index) => nevada05BattleMusicForWave(index)), [
    'music_nevada', 'music_loop3', 'music_loop4',
    'music_nevada', 'music_loop3', 'music_loop4',
    'music_nevada', 'music_loop3',
  ]);
  assert.throws(() => nevada05BattleMusicForWave(-1), /non-negative safe integer/);
  assert.throws(() => nevada05BattleMusicForWave(1.5), /non-negative safe integer/);

  for (const track of [nevada05AmbientMusic, ...nevada05BattleMusicLoops]) {
    assert.equal(existsSync(resolve(appRoot, 'public/assets/music', `${track}.ogg`)), true, `${track} file exists`);
  }
  const voiceSounds = [...new Set(nevada05WaveIntros.flatMap(({ voiceSound }) => voiceSound ? [voiceSound] : []))];
  for (const voiceSound of voiceSounds) {
    const soundFile = resolve(appRoot, 'public/assets/sounds', `${voiceSound}.ogg`);
    assert.equal(existsSync(soundFile), true, `${voiceSound} file exists`);
    assert.ok(statSync(soundFile).size > 0, `${voiceSound} file is non-empty`);
  }
});
