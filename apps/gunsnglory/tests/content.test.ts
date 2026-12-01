import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  cowGulchContent,
  cowGulchP1aSampleContent,
  cowGulchP1bCampaignContent,
  cowGulchP1cCampaignContent,
  cowGulchP1dCampaignContent,
  cowGulchUpgradeSampleContent,
} from '../src/content/cow-gulch';
import { cowGulchPreviewWave } from '../src/content/cow-gulch-preview-wave';
import {
  apacheValleyLevelTwoContent,
  billyHillsLevelFiveCampaignContent,
  bombingtonLevelFortyTwoCampaignContent,
  nevada03LevelFortyThreeCampaignContent,
  cactusvilleLevelEightCampaignContent,
  cowGulchLevelOneContent,
  dakota02LevelThirtyTwoCampaignContent,
  dakota03LevelThirtyThreeCampaignContent,
  dakota04LevelThirtyFourCampaignContent,
  dakota05LevelThirtyFiveCampaignContent,
  dakota08LevelThirtyEightCampaignContent,
  dakota09LevelThirtyNineCampaignContent,
  dakota10LevelFortyCampaignContent,
  nevada04LevelFortyFourCampaignContent,
  fortKaboomLevelThreeContent,
  luckyLakeLevelSevenCampaignContent,
  lostCityLevelTenCampaignContent,
  murdockMountainsLevelSixCampaignContent,
  mississippi11LevelElevenCampaignContent,
  mississippi12LevelTwelveCampaignContent,
  mississippi13LevelThirteenCampaignContent,
  mississippi14LevelFourteenCampaignContent,
  mississippi15LevelFifteenCampaignContent,
  mississippi16LevelSixteenCampaignContent,
  mississippi18LevelEighteenCampaignContent,
  mississippi19LevelNineteenCampaignContent,
  oregon02LevelTwentyTwoCampaignContent,
  oregon03LevelTwentyThreeCampaignContent,
  oregon04LevelTwentyFourCampaignContent,
  oregon05LevelTwentyFiveCampaignContent,
  oregon06LevelTwentySixCampaignContent,
  oregon07LevelTwentySevenCampaignContent,
  oregon08LevelTwentyEightCampaignContent,
  oregon09LevelTwentyNineCampaignContent,
  oregon10LevelThirtyCampaignContent,
  oregon11LevelThirtyOneCampaignContent,
  officialCampaignStages,
  railroadRanchLevelNineCampaignContent,
  techTownLevelFourCampaignContent,
} from '../src/content/official-campaign';
import { calculateMapViewport } from '../src/render/map-viewport';
import { mapDecorationDestination } from '../src/render/canvas-renderer';
import { createRoutePriorityMap } from '../src/game/route-priority';

const appRoot = path.resolve(import.meta.dirname, '..');
const content = JSON.parse(readFileSync(path.join(appRoot, 'src/content/cow-gulch.json'), 'utf8'));

test('matches the APK Cow Gulch PriorityMap values and redirect minimum', () => {
  const priorityMap = createRoutePriorityMap(cowGulchContent);
  assert.deepEqual(
    [
      priorityMap.get(0, 10),
      priorityMap.get(4, 10),
      priorityMap.get(4, 13),
      priorityMap.get(12, 13),
      priorityMap.get(12, 6),
      priorityMap.get(9, 6),
      priorityMap.get(9, 2),
      priorityMap.get(12, 2),
      priorityMap.get(12, 3),
      priorityMap.get(15, 3),
      priorityMap.get(16, 3),
    ],
    [219, 222, 225, 233, 240, 243, 247, 250, 251, 254, 255],
  );
  assert.equal(priorityMap.minValue, 222);
});

test('contains the researched Cow Gulch scenario and exactly its first-map unit', () => {
  assert.equal(content.id, 'cow-gulch');
  assert.equal(content.source.resource, 'res/raw/td_map_01.tdm');
  assert.equal(content.map.width, 17);
  assert.equal(content.map.height, 17);
  assert.equal(content.originalTileGrid[8][8], 104);
  assert.equal(content.units.length, 1);
  assert.equal(content.units[0].type, 'gunslinger');
  assert.deepEqual(content.units[0].cell, { x: 8, y: 8 });
  assert.deepEqual(cowGulchContent.units[0]?.weapon, {
    damage: 140,
    damageType: 'light',
    rangeFine: 38400,
    reloadTimeMs: 500,
    projectileSpeed: 600,
    damageStyle: 0,
    specialReloadTimeMs: 1500,
    specialReloadFrequency: 6,
  });
  assert.equal(cowGulchContent.maxUpgrades, 0, 'the original first level does not allow upgrades');
  assert.deepEqual(cowGulchContent.units[0]?.upgradeLevels?.[0], {
    price: 25,
    movementSpeedFinePer100Ms: 1750,
    weapon: {
      damage: 140,
      damageType: 'light',
      rangeFine: 38400,
      reloadTimeMs: 400,
      projectileSpeed: 600,
      damageStyle: 0,
      specialReloadTimeMs: 1250,
      specialReloadFrequency: 6,
    },
  });
  assert.equal(cowGulchUpgradeSampleContent.id, 'cow-gulch-upgrade-sample');
  assert.equal(cowGulchUpgradeSampleContent.formalSettlementSupported, false);
  assert.equal(cowGulchUpgradeSampleContent.maxUpgrades, 1);
  assert.equal(cowGulchUpgradeSampleContent.previewWave?.initialCash, 25);
  assert.equal(cowGulchContent.previewWave?.initialCash, 65);
  assert.equal(cowGulchContent.previewWave?.enemy?.hitPoints, 126);
  assert.equal(cowGulchContent.previewWave?.enemy?.cashReward, 1);
  assert.equal(content.map.background.length, 289);
  assert.ok(content.map.streets.length > 30);
  assert.match(content.source.variationPolicy, /fixed.*seed/i);
});

test('keeps the one-wave sample and prior campaign slices separate from the full eight-wave build', () => {
  assert.equal(cowGulchP1aSampleContent.id, 'cow-gulch');
  assert.equal(cowGulchP1aSampleContent.campaignWaves, undefined);
  assert.equal(cowGulchP1bCampaignContent.id, 'cow-gulch-original-waves');
  assert.equal(cowGulchP1bCampaignContent.campaignWaveCount, 8);
  assert.deepEqual(cowGulchP1bCampaignContent.campaignWaves?.map(({ number }) => number), [1, 2]);
  assert.deepEqual(cowGulchP1cCampaignContent.campaignWaves?.map(({ number }) => number), [1, 2, 3]);
  assert.equal(cowGulchP1dCampaignContent.id, 'cow-gulch-original-waves-1-8');
  assert.equal(cowGulchP1dCampaignContent.campaignWaveCount, 8);
  assert.deepEqual(cowGulchP1dCampaignContent.campaignWaves?.map(({ number }) => number), [1, 2, 3, 4, 5, 6, 7, 8]);
});

test('binds the full Cow Gulch battle to a distinct official level-one identity', () => {
  assert.equal(cowGulchLevelOneContent.id, 'campaign-new-mexico-01');
  assert.equal(cowGulchLevelOneContent.contentVersion, 'gng-free-1.8.6-new-mexico-01-p1e-v2');
  assert.notEqual(cowGulchLevelOneContent.id, cowGulchContent.id);
  assert.notEqual(cowGulchLevelOneContent.id, cowGulchP1aSampleContent.id);
  assert.notEqual(cowGulchLevelOneContent.id, cowGulchP1bCampaignContent.id);
  assert.notEqual(cowGulchLevelOneContent.id, cowGulchP1cCampaignContent.id);
  assert.notEqual(cowGulchLevelOneContent.id, cowGulchP1dCampaignContent.id);
  assert.deepEqual(cowGulchLevelOneContent.campaignWaves, cowGulchP1dCampaignContent.campaignWaves);
  assert.deepEqual(officialCampaignStages, [{
    scenarioId: cowGulchLevelOneContent.id,
    contentVersion: cowGulchLevelOneContent.contentVersion,
    title: cowGulchLevelOneContent.title,
    globalLevel: 1,
    requiresCompletedScenarioIds: [],
  }, {
    scenarioId: apacheValleyLevelTwoContent.id,
    contentVersion: apacheValleyLevelTwoContent.contentVersion,
    title: apacheValleyLevelTwoContent.title,
    globalLevel: 2,
    requiresCompletedScenarioIds: [cowGulchLevelOneContent.id],
  }, {
    scenarioId: fortKaboomLevelThreeContent.id,
    contentVersion: fortKaboomLevelThreeContent.contentVersion,
    title: fortKaboomLevelThreeContent.title,
    globalLevel: 3,
    requiresCompletedScenarioIds: [apacheValleyLevelTwoContent.id],
  }, {
    scenarioId: techTownLevelFourCampaignContent.id,
    contentVersion: techTownLevelFourCampaignContent.contentVersion,
    title: techTownLevelFourCampaignContent.title,
    globalLevel: 4,
    requiresCompletedScenarioIds: [fortKaboomLevelThreeContent.id],
  }, {
    scenarioId: billyHillsLevelFiveCampaignContent.id,
    contentVersion: billyHillsLevelFiveCampaignContent.contentVersion,
    title: billyHillsLevelFiveCampaignContent.title,
    globalLevel: 5,
    requiresCompletedScenarioIds: [techTownLevelFourCampaignContent.id],
  }, {
    scenarioId: murdockMountainsLevelSixCampaignContent.id,
    contentVersion: murdockMountainsLevelSixCampaignContent.contentVersion,
    title: murdockMountainsLevelSixCampaignContent.title,
    globalLevel: 6,
    requiresCompletedScenarioIds: [billyHillsLevelFiveCampaignContent.id],
  }, {
    scenarioId: luckyLakeLevelSevenCampaignContent.id,
    contentVersion: luckyLakeLevelSevenCampaignContent.contentVersion,
    title: luckyLakeLevelSevenCampaignContent.title,
    globalLevel: 7,
    requiresCompletedScenarioIds: [murdockMountainsLevelSixCampaignContent.id],
  }, {
    scenarioId: cactusvilleLevelEightCampaignContent.id,
    contentVersion: cactusvilleLevelEightCampaignContent.contentVersion,
    title: cactusvilleLevelEightCampaignContent.title,
    globalLevel: 8,
    requiresCompletedScenarioIds: [luckyLakeLevelSevenCampaignContent.id],
  }, {
    scenarioId: railroadRanchLevelNineCampaignContent.id,
    contentVersion: railroadRanchLevelNineCampaignContent.contentVersion,
    title: railroadRanchLevelNineCampaignContent.title,
    globalLevel: 9,
    requiresCompletedScenarioIds: [cactusvilleLevelEightCampaignContent.id],
  }, {
    scenarioId: lostCityLevelTenCampaignContent.id,
    contentVersion: lostCityLevelTenCampaignContent.contentVersion,
    title: lostCityLevelTenCampaignContent.title,
    globalLevel: 10,
    requiresCompletedScenarioIds: [railroadRanchLevelNineCampaignContent.id],
  }, {
    scenarioId: mississippi11LevelElevenCampaignContent.id,
    contentVersion: mississippi11LevelElevenCampaignContent.contentVersion,
    title: { en: "Traveller's Town · Level 11", zh: '旅行者小镇 · 第 11 关' },
    globalLevel: 11,
    requiresCompletedScenarioIds: [lostCityLevelTenCampaignContent.id],
  }, {
    scenarioId: mississippi12LevelTwelveCampaignContent.id,
    contentVersion: mississippi12LevelTwelveCampaignContent.contentVersion,
    title: { en: 'Steam Valley · Level 12', zh: '蒸汽谷 · 第 12 关' },
    globalLevel: 12,
    requiresCompletedScenarioIds: [mississippi11LevelElevenCampaignContent.id],
  }, {
    scenarioId: mississippi13LevelThirteenCampaignContent.id,
    contentVersion: mississippi13LevelThirteenCampaignContent.contentVersion,
    title: { en: 'Golden River · Level 13', zh: '黄金河 · 第 13 关' },
    globalLevel: 13,
    requiresCompletedScenarioIds: [mississippi12LevelTwelveCampaignContent.id],
  }, {
    scenarioId: mississippi14LevelFourteenCampaignContent.id,
    contentVersion: mississippi14LevelFourteenCampaignContent.contentVersion,
    title: { en: 'Riverside Mountains · Level 14', zh: '河畔群山 · 第 14 关' },
    globalLevel: 14,
    requiresCompletedScenarioIds: [mississippi13LevelThirteenCampaignContent.id],
  }, {
    scenarioId: mississippi15LevelFifteenCampaignContent.id,
    contentVersion: mississippi15LevelFifteenCampaignContent.contentVersion,
    title: { en: 'Railroad Canyon · Level 15', zh: '铁路峡谷 · 第 15 关' },
    globalLevel: 15,
    requiresCompletedScenarioIds: [mississippi14LevelFourteenCampaignContent.id],
  }, {
    scenarioId: mississippi16LevelSixteenCampaignContent.id,
    contentVersion: mississippi16LevelSixteenCampaignContent.contentVersion,
    title: { en: 'Highpoint Terrace · Level 16', zh: '高台露台 · 第 16 关' },
    globalLevel: 16,
    requiresCompletedScenarioIds: [mississippi15LevelFifteenCampaignContent.id],
  }, {
    scenarioId: 'campaign-mississippi-17',
    contentVersion: 'gng-free-1.8.6-mississippi-17-formal-v1-grandpa0-sniper0-pyro0-salesman0',
    title: { en: 'Dead Rocks · Level 17', zh: '死亡岩地 · 第 17 关' },
    globalLevel: 17,
    requiresCompletedScenarioIds: ['campaign-mississippi-16'],
  }, {
    scenarioId: mississippi18LevelEighteenCampaignContent.id,
    contentVersion: mississippi18LevelEighteenCampaignContent.contentVersion,
    title: { en: 'Shadow Town · Level 18', zh: '影镇 · 第 18 关' },
    globalLevel: 18,
    requiresCompletedScenarioIds: ['campaign-mississippi-17'],
  }, {
    scenarioId: mississippi19LevelNineteenCampaignContent.id,
    contentVersion: mississippi19LevelNineteenCampaignContent.contentVersion,
    title: { en: 'Dust Falls · Level 19', zh: '尘瀑镇 · 第 19 关' },
    globalLevel: 19,
    requiresCompletedScenarioIds: ['campaign-mississippi-18'],
  }, {
    scenarioId: 'campaign-mississippi-20',
    contentVersion: 'gng-free-1.8.6-mississippi-20-formal-v1-grandpa0-sniper0-pyro0-salesman0',
    title: { en: 'Horse Hills · Level 20', zh: '马丘陵 · 第 20 关' },
    globalLevel: 20,
    requiresCompletedScenarioIds: ['campaign-mississippi-19'],
  }, {
    scenarioId: 'campaign-oregon-01',
    contentVersion: 'gng-free-1.8.6-oregon-01-formal-v2-grandpa0-sniper0-pyro0-salesman0-level21',
    title: { en: 'Eastwood Forest · Level 21', zh: '东林地 · 第 21 关' },
    globalLevel: 21,
    requiresCompletedScenarioIds: ['campaign-mississippi-20'],
  }, {
    scenarioId: oregon02LevelTwentyTwoCampaignContent.id,
    contentVersion: oregon02LevelTwentyTwoCampaignContent.contentVersion,
    title: { en: 'Cashcow Canyon · Level 22', zh: '金牛峡谷 · 第 22 关' },
    globalLevel: 22,
    requiresCompletedScenarioIds: ['campaign-oregon-01'],
  }, {
    scenarioId: oregon03LevelTwentyThreeCampaignContent.id,
    contentVersion: oregon03LevelTwentyThreeCampaignContent.contentVersion,
    title: { en: 'Chinook Woods · Level 23', zh: '奇努克森林 · 第 23 关' },
    globalLevel: 23,
    requiresCompletedScenarioIds: ['campaign-oregon-02'],
  }, {
    scenarioId: oregon04LevelTwentyFourCampaignContent.id,
    contentVersion: oregon04LevelTwentyFourCampaignContent.contentVersion,
    title: { en: 'Fort Echo · Level 24', zh: '回声堡 · 第 24 关' },
    globalLevel: 24,
    requiresCompletedScenarioIds: ['campaign-oregon-03'],
  }, {
    scenarioId: oregon05LevelTwentyFiveCampaignContent.id,
    contentVersion: oregon05LevelTwentyFiveCampaignContent.contentVersion,
    title: { en: 'Dynamite Plains · Level 25', zh: '炸药平原 · 第 25 关' },
    globalLevel: 25,
    requiresCompletedScenarioIds: ['campaign-oregon-04'],
  }, {
    scenarioId: oregon06LevelTwentySixCampaignContent.id,
    contentVersion: oregon06LevelTwentySixCampaignContent.contentVersion,
    title: { en: 'Columbia River · Level 26', zh: '哥伦比亚河 · 第 26 关' },
    globalLevel: 26,
    requiresCompletedScenarioIds: [oregon05LevelTwentyFiveCampaignContent.id],
  }, {
    scenarioId: oregon07LevelTwentySevenCampaignContent.id,
    contentVersion: oregon07LevelTwentySevenCampaignContent.contentVersion,
    title: { en: 'Mount Hood · Level 27', zh: '胡德山 · 第 27 关' },
    globalLevel: 27,
    requiresCompletedScenarioIds: ['campaign-oregon-06'],
  }, {
    scenarioId: oregon08LevelTwentyEightCampaignContent.id,
    contentVersion: oregon08LevelTwentyEightCampaignContent.contentVersion,
    title: { en: 'Colt City · Level 28', zh: '柯尔特城 · 第 28 关' },
    globalLevel: 28,
    requiresCompletedScenarioIds: ['campaign-oregon-07'],
  }, {
    scenarioId: oregon09LevelTwentyNineCampaignContent.id,
    contentVersion: oregon09LevelTwentyNineCampaignContent.contentVersion,
    title: { en: 'Snake River · Level 29', zh: '蛇河 · 第 29 关' },
    globalLevel: 29,
    requiresCompletedScenarioIds: ['campaign-oregon-08'],
  }, {
    scenarioId: oregon10LevelThirtyCampaignContent.id,
    contentVersion: oregon10LevelThirtyCampaignContent.contentVersion,
    title: { en: 'Lumber Mill Hills · Level 30', zh: '木材厂山岭 · 第 30 关' },
    globalLevel: 30,
    requiresCompletedScenarioIds: ['campaign-oregon-09'],
  }, {
    scenarioId: oregon11LevelThirtyOneCampaignContent.id,
    contentVersion: oregon11LevelThirtyOneCampaignContent.contentVersion,
    title: { en: 'Loot Lakes · Level 31', zh: '湖泊金矿 · 第 31 关' },
    globalLevel: 31,
    requiresCompletedScenarioIds: [oregon10LevelThirtyCampaignContent.id],
  }, {
    scenarioId: dakota02LevelThirtyTwoCampaignContent.id,
    contentVersion: dakota02LevelThirtyTwoCampaignContent.contentVersion,
    title: {
      en: `${dakota02LevelThirtyTwoCampaignContent.title.en} · Level 32`,
      zh: `${dakota02LevelThirtyTwoCampaignContent.title.zh} · 第 32 关`,
    },
    globalLevel: 32,
    requiresCompletedScenarioIds: ['campaign-oregon-11'],
  }, {
    scenarioId: dakota03LevelThirtyThreeCampaignContent.id,
    contentVersion: dakota03LevelThirtyThreeCampaignContent.contentVersion,
    title: {
      en: `${dakota03LevelThirtyThreeCampaignContent.title.en} · Level 33`,
      zh: `${dakota03LevelThirtyThreeCampaignContent.title.zh} · 第 33 关`,
    },
    globalLevel: 33,
    requiresCompletedScenarioIds: ['campaign-dakota-02'],
  }, {
    scenarioId: dakota04LevelThirtyFourCampaignContent.id,
    contentVersion: dakota04LevelThirtyFourCampaignContent.contentVersion,
    title: {
      en: `${dakota04LevelThirtyFourCampaignContent.title.en} · Level 34`,
      zh: `${dakota04LevelThirtyFourCampaignContent.title.zh} · 第 34 关`,
    },
    globalLevel: 34,
    requiresCompletedScenarioIds: ['campaign-dakota-03'],
  }, {
    scenarioId: dakota05LevelThirtyFiveCampaignContent.id,
    contentVersion: dakota05LevelThirtyFiveCampaignContent.contentVersion,
    title: {
      en: `${dakota05LevelThirtyFiveCampaignContent.title.en} · Level 35`,
      zh: `${dakota05LevelThirtyFiveCampaignContent.title.zh} · 第 35 关`,
    },
    globalLevel: 35,
    requiresCompletedScenarioIds: ['campaign-dakota-04'],
  }, {
    scenarioId: 'campaign-dakota-06',
    contentVersion: 'gng-free-1.8.6-dakota-06-formal-v1-grandpa0-sniper0-pyro0-salesman0-level36-dynamite0',
    title: { en: 'Ice Rocks · Level 36', zh: '冰岩 · 第 36 关' },
    globalLevel: 36,
    requiresCompletedScenarioIds: ['campaign-dakota-05'],
  }, {
    scenarioId: 'campaign-dakota-07',
    contentVersion: 'gng-free-1.8.6-dakota-07-formal-v1-grandpa0-sniper0-pyro0-salesman0-level37',
    title: { en: 'Frost Station · Level 37', zh: '霜冻车站 · 第 37 关' },
    globalLevel: 37,
    requiresCompletedScenarioIds: ['campaign-dakota-06'],
  }, {
    scenarioId: dakota08LevelThirtyEightCampaignContent.id,
    contentVersion: dakota08LevelThirtyEightCampaignContent.contentVersion,
    title: { en: 'Wayne Waters · Level 38', zh: '韦恩水域 · 第 38 关' },
    globalLevel: 38,
    requiresCompletedScenarioIds: ['campaign-dakota-07'],
  }, {
    scenarioId: dakota09LevelThirtyNineCampaignContent.id,
    contentVersion: dakota09LevelThirtyNineCampaignContent.contentVersion,
    title: { en: 'Snow Town · Level 39', zh: '雪镇 · 第 39 关' },
    globalLevel: 39,
    requiresCompletedScenarioIds: ['campaign-dakota-08'],
  }, {
    scenarioId: dakota10LevelFortyCampaignContent.id,
    contentVersion: dakota10LevelFortyCampaignContent.contentVersion,
    title: { en: 'Sioux Falls · Level 40', zh: '苏福尔斯 · 第 40 关' },
    globalLevel: 40,
    requiresCompletedScenarioIds: ['campaign-dakota-09'],
  }, {
    scenarioId: 'campaign-nevada-01',
    contentVersion: 'gng-free-1.8.6-nevada-01-formal-v1',
    title: { en: 'Labyrinth Gulch · Level 41', zh: '迷宫峡谷 · 第 41 关' },
    globalLevel: 41,
    requiresCompletedScenarioIds: ['campaign-dakota-10'],
  }, {
    scenarioId: bombingtonLevelFortyTwoCampaignContent.id,
    contentVersion: bombingtonLevelFortyTwoCampaignContent.contentVersion,
    title: { en: 'Bombington · Level 42', zh: '炸弹镇 · 第 42 关' },
    globalLevel: 42,
    requiresCompletedScenarioIds: ['campaign-nevada-01'],
  }, {
    scenarioId: nevada03LevelFortyThreeCampaignContent.id,
    contentVersion: nevada03LevelFortyThreeCampaignContent.contentVersion,
    title: { en: 'Reno · Level 43', zh: '雷诺 · 第 43 关' },
    globalLevel: 43,
    requiresCompletedScenarioIds: ['campaign-nevada-02'],
  }, {
    scenarioId: nevada04LevelFortyFourCampaignContent.id,
    contentVersion: nevada04LevelFortyFourCampaignContent.contentVersion,
    title: { en: 'Hoover Valley · Level 44', zh: '胡佛谷 · 第 44 关' },
    globalLevel: 44,
    requiresCompletedScenarioIds: ['campaign-nevada-03'],
  }, {
    scenarioId: 'campaign-nevada-05',
    contentVersion: 'gng-free-1.8.6-nevada-05-formal-v1-grandpa0-sniper0-pyro0-salesman0-level45',
    title: { en: 'Railroad Crossing · Level 45', zh: '铁路道口 · 第 45 关' },
    globalLevel: 45,
    requiresCompletedScenarioIds: ['campaign-nevada-04'],
  }]);
});

test('keeps the converted Cow Gulch grid and route controls aligned with the raw TDM bytes', () => {
  const tdm = readFileSync(path.join(appRoot, 'public/content/maps/td_map_01.tdm'));
  const { width, height } = content.map;

  assert.deepEqual([...tdm.subarray(0, 2)], [width, height], 'TDM starts with its width and height bytes');
  assert.equal(tdm.length, 2 + (width * height), 'TDM has exactly one byte for every map cell');
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      assert.equal(tdm[2 + (y * width) + x], content.originalTileGrid[y][x], `TDM cell (${x}, ${y})`);
    }
  }

  assert.equal(tdm[2 + (cowGulchPreviewWave.spawn.cell.y * width) + cowGulchPreviewWave.spawn.cell.x], 40,
    'the preview begins at the raw action-1 spawn field 0');
  const directionsByFieldId = [
    ['north'], ['south'], ['west'], ['east'], ['north', 'west'], ['north', 'east'], ['north', 'south'],
    ['west', 'east'], ['west', 'south'], ['east', 'south'], ['north', 'west', 'east'],
    ['west', 'east', 'south'], ['east', 'south', 'north'], ['south', 'north', 'west'],
  ];
  for (const redirect of cowGulchPreviewWave.redirects) {
    const rawTile = tdm[2 + (redirect.cell.y * width) + redirect.cell.x];
    const fieldId = rawTile! - 52;
    assert.ok(fieldId >= 0 && fieldId < directionsByFieldId.length,
      `redirect (${redirect.cell.x}, ${redirect.cell.y}) must use an action-2 field`);
    assert.deepEqual(
      redirect.directions,
      directionsByFieldId[fieldId],
      `redirect (${redirect.cell.x}, ${redirect.cell.y}) must use its raw TDM direction choices`,
    );
  }
  assert.equal(tdm[2 + (cowGulchPreviewWave.exit.y * width) + cowGulchPreviewWave.exit.x], 48,
    'the preview exits at the raw action-3 field');
});

test('follows the original shadow route and intersects both bridge image footprints', () => {
  const backgroundByCell = new Map(content.map.background.map((tile: {
    asset: string;
    x: number;
    y: number;
  }) => [`${tile.x},${tile.y}`, tile.asset]));
  const waypoints = [
    cowGulchPreviewWave.spawn.cell,
    ...cowGulchPreviewWave.redirects.map(({ cell }) => cell),
    cowGulchPreviewWave.exit,
  ];
  const traversedCells = new Set<string>();

  for (let index = 1; index < waypoints.length; index += 1) {
    const from = waypoints[index - 1]!;
    const to = waypoints[index]!;
    assert.ok(from.x === to.x || from.y === to.y, 'route segments must be axis-aligned');
    const stepX = Math.sign(to.x - from.x);
    const stepY = Math.sign(to.y - from.y);
    let x = from.x;
    let y = from.y;
    while (true) {
      traversedCells.add(`${x},${y}`);
      if (x === to.x && y === to.y) break;
      x += stepX;
      y += stepY;
    }
  }

  for (const cell of traversedCells) {
    const backgroundAsset = backgroundByCell.get(cell);
    assert.ok(
      backgroundAsset === 'tiles_shadow' || backgroundAsset === 'tiles_shadow_var',
      'route cell must use an original shadow tile: ' + cell,
    );
  }
  assert.ok(
    content.map.streets.some((tile: { asset: string; x: number; y: number; width: number; height: number }) =>
      tile.asset === 'tiles_bridge_hori'
      && tile.x <= 12.5 && tile.x + tile.width >= 12.5
      && tile.y <= 9.5 && tile.y + tile.height >= 9.5),
    'the original TDM route intersects the horizontal bridge image at (12.5, 9.5); TDM does not encode elevation',
  );
  assert.ok(
    content.map.streets.some((tile: { asset: string; x: number; y: number; width: number; height: number }) =>
      tile.asset === 'tiles_bridge_verti'
      && tile.x <= 2.5 && tile.x + tile.width >= 2.5
      && tile.y <= 10.5 && tile.y + tile.height >= 10.5),
    'the original TDM route intersects the vertical bridge image at (2.5, 10.5); TDM does not encode elevation',
  );
});

test('every map draw command resolves to a bundled APK atlas', () => {
  const assets = new Set([
    ...content.map.background.map((tile: { asset: string }) => tile.asset),
    ...content.map.streets.map((tile: { asset: string }) => tile.asset),
    ...(cowGulchContent.map.decorations ?? []).map((decoration) => decoration.asset),
    ...cowGulchContent.units.map((unit) => unit.asset),
    'sfx_sleeping',
  ]);
  for (const asset of assets) {
    assert.ok(existsSync(path.join(appRoot, 'public/assets', asset + '.png')), asset + '.png must be bundled');
  }
});

test('reconstructs the first map decorations from original TDM object codes', () => {
  const tdm = readFileSync(path.join(appRoot, 'public/content/maps/td_map_01.tdm'));
  const width = tdm[0]!;
  const height = tdm[1]!;
  const commonCollisionBox = { x: 1920, y: -1228, width: 3840, height: 2534 };
  const decorationCodes = new Map([
    [68, { asset: 'e_1x1_cactus_a', collisionBoxFine: commonCollisionBox }],
    [69, { asset: 'e_1x1_rocks_a', collisionBoxFine: commonCollisionBox }],
    [70, { asset: 'e_1x1_rocks_b', collisionBoxFine: { x: 1306, y: -1920, width: 5068, height: 3840 } }],
    [71, { asset: 'e_1x1_tree', collisionBoxFine: commonCollisionBox }],
    [73, { asset: 'e_1x1_cactus_b', collisionBoxFine: commonCollisionBox }],
    [74, { asset: 'b_1x1_windmill', collisionBoxFine: commonCollisionBox }],
    [76, { asset: 'e_1x1_bush', collisionBoxFine: commonCollisionBox }],
    [77, {
      asset: 'e_1x2_bones',
      collisionBoxFine: { x: 0, y: -9600, width: 7680, height: 11520 },
      fieldBlockBounds: { left: 0, right: 0, top: -1, bottom: 0 },
    }],
    [116, {
      asset: 'b_2x1_shack', anchorOffsetX: -0.5,
      collisionBoxFine: { x: -3840, y: -1228, width: 15360, height: 3840 },
      fieldBlockBounds: { left: -1, right: 1, top: 0, bottom: 0 },
    }],
    [126, { asset: 'e_1x1_rocks_water', collisionBoxFine: commonCollisionBox }],
  ]);
  const expected = [];

  for (let index = 0; index < width * height; index += 1) {
    const object = decorationCodes.get(tdm[index + 2]!);
    if (object) {
      expected.push({
        ...object,
        cell: { x: index % width, y: Math.floor(index / width) },
      });
    }
  }

  assert.equal(expected.length, 31, 'the raw Cow Gulch TDM contains 31 static scene objects');
  assert.deepEqual(cowGulchContent.map.decorations, expected);
});

test('anchors scenery sprites at each source cell foot and preserves wide-object alignment', () => {
  const viewport = calculateMapViewport(17, 17, 1024, 576);
  assert.deepEqual(mapDecorationDestination(
    { asset: 'e_1x1_cactus_a', cell: { x: 5, y: 6 } },
    { width: 48, height: 66 },
    viewport,
  ), { x: 302, y: 115, width: 60, height: 82 });
  assert.deepEqual(mapDecorationDestination(
    { asset: 'b_2x1_shack', cell: { x: 15, y: 7 }, anchorOffsetX: -0.5 },
    { width: 96, height: 72 },
    viewport,
  ), { x: 842, y: 168, width: 120, height: 90 });
});

test('materializes every fresh Cow Gulch unit marker with original activity and stable tile coordinates', () => {
  const tdm = readFileSync(path.join(appRoot, 'public/content/maps/td_map_01.tdm'));
  const freshObjects = cowGulchContent.units.map((unit) => ({
    id: unit.id,
    type: unit.type,
    activity: unit.activity ?? 5,
    cell: unit.cell,
    asset: unit.asset,
  }));

  assert.deepEqual(freshObjects.filter((unit) => unit.activity === 4 && unit.type === 'gunslinger'), [
    { id: 'gunslinger-hire-01', type: 'gunslinger', activity: 4, cell: { x: 6, y: 1 }, asset: 'player_gunslinger_sleep' },
    { id: 'gunslinger-hire-02', type: 'gunslinger', activity: 4, cell: { x: 5, y: 4 }, asset: 'player_gunslinger_sleep' },
    { id: 'gunslinger-hire-03', type: 'gunslinger', activity: 4, cell: { x: 3, y: 6 }, asset: 'player_gunslinger_sleep' },
    { id: 'gunslinger-hire-04', type: 'gunslinger', activity: 4, cell: { x: 15, y: 8 }, asset: 'player_gunslinger_sleep' },
    { id: 'gunslinger-hire-05', type: 'gunslinger', activity: 4, cell: { x: 16, y: 12 }, asset: 'player_gunslinger_sleep' },
    { id: 'gunslinger-hire-06', type: 'gunslinger', activity: 4, cell: { x: 2, y: 14 }, asset: 'player_gunslinger_sleep' },
    { id: 'gunslinger-hire-07', type: 'gunslinger', activity: 4, cell: { x: 14, y: 14 }, asset: 'player_gunslinger_sleep' },
    { id: 'gunslinger-hire-08', type: 'gunslinger', activity: 4, cell: { x: 6, y: 16 }, asset: 'player_gunslinger_sleep' },
  ]);
  assert.deepEqual(freshObjects.filter((unit) => unit.activity === 4 && unit.type === 'mexican'), [
    { id: 'mexican-hire-01', type: 'mexican', activity: 4, cell: { x: 3, y: 3 }, asset: 'player_mexican_sleep' },
    { id: 'mexican-hire-02', type: 'mexican', activity: 4, cell: { x: 1, y: 5 }, asset: 'player_mexican_sleep' },
    { id: 'mexican-hire-03', type: 'mexican', activity: 4, cell: { x: 6, y: 5 }, asset: 'player_mexican_sleep' },
    { id: 'mexican-hire-04', type: 'mexican', activity: 4, cell: { x: 14, y: 8 }, asset: 'player_mexican_sleep' },
    { id: 'mexican-hire-05', type: 'mexican', activity: 4, cell: { x: 2, y: 13 }, asset: 'player_mexican_sleep' },
    { id: 'mexican-hire-06', type: 'mexican', activity: 4, cell: { x: 4, y: 15 }, asset: 'player_mexican_sleep' },
    { id: 'mexican-hire-07', type: 'mexican', activity: 4, cell: { x: 13, y: 16 }, asset: 'player_mexican_sleep' },
  ]);

  const active = freshObjects.filter((unit) => unit.activity === 5);
  assert.deepEqual(active.map(({ id, type, cell }) => ({ id, type, cell })), [
    { id: 'gunslinger-1', type: 'gunslinger', cell: { x: 8, y: 8 } },
  ]);
  assert.equal(freshObjects.length, 16);
  for (const unit of freshObjects) {
    const tile = tdm[2 + (unit.cell.y * 17) + unit.cell.x];
    assert.ok(tile === 96 || tile === 97 || tile === 104, `${unit.id} must be backed by an eligible source marker`);
  }
  assert.equal(tdm.filter((tile) => tile === 101).length, 1, 'the locked Scout marker remains in the raw map');
  assert.equal(tdm.filter((tile) => tile === 130).length, 1, 'the locked Pyromaniac marker remains in the raw map');
  assert.ok(!freshObjects.some((unit) => unit.cell.x === 9 && unit.cell.y === 10));
  assert.ok(!freshObjects.some((unit) => unit.cell.x === 11 && unit.cell.y === 16));
});
