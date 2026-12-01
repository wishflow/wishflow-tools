import type { CampaignStageDefinition } from '../progress';
import { cowGulchP1dCampaignContent } from './cow-gulch';
import { apacheValleyContent } from './apache-valley';
import {
  fortKaboomCampaignEnemy,
  fortKaboomCampaignEnemyByType,
  fortKaboomCampaignWaves,
  fortKaboomContent,
  fortKaboomPreviewWave,
} from './fort-kaboom';
import { techTownLevelFourContent } from './tech-town-campaign';
import { billyHillsLevelFiveContent } from './billy-hills-campaign';
import { createMurdockMountainsCampaignContent } from './murdock-mountains-campaign';
import { createLuckyLakeCampaignContent } from './lucky-lake-campaign';
import { createCactusvilleCampaignContent } from './cactusville-campaign';
import {
  createRailroadRanchCampaignContent,
  railroadRanchCampaignContentVersion,
  railroadRanchCampaignId,
} from './railroad-ranch-campaign';
import {
  createLostCityCampaignContent,
  lostCityCampaignContentVersion,
  lostCityCampaignId,
} from './lost-city-campaign';
import {
  createMississippi11CampaignContent,
  mississippi11CampaignContentVersion,
  mississippi11CampaignId,
} from './mississippi-11-campaign';
import {
  createMississippi12CampaignContent,
  mississippi12CampaignContentVersionFor,
} from './mississippi-12-campaign';
import { mississippi12CampaignId } from './mississippi-12-identity';
import { mississippi12CampaignCopy } from './mississippi-12-campaign-copy';
import { createMississippi13CampaignContent } from './mississippi-13-campaign';
import { mississippi13CampaignCopy } from './mississippi-13-campaign-copy';
import { mississippi13CampaignId } from './mississippi-13-identity';
import { createMississippi14CampaignContent } from './mississippi-14-campaign';
import { mississippi14CampaignCopy } from './mississippi-14-campaign-copy';
import { mississippi14CampaignId } from './mississippi-14-identity';
import { createMississippi15CampaignContent } from './mississippi-15-campaign';
import { mississippi15CampaignCopy } from './mississippi-15-campaign-copy';
import { mississippi15CampaignId } from './mississippi-15-identity';
import { createMississippi16CampaignContent } from './mississippi-16-campaign';
import { mississippi16CampaignCopy } from './mississippi-16-campaign-copy';
import { mississippi16CampaignId } from './mississippi-16-identity';
import { createMississippi17CampaignContent } from './mississippi-17-campaign';
import { mississippi17CampaignCopy } from './mississippi-17-campaign-copy';
import { mississippi17CampaignId } from './mississippi-17-identity';
import { createMississippi18CampaignContent } from './mississippi-18-campaign';
import { mississippi18CampaignCopy } from './mississippi-18-campaign-copy';
import { mississippi18CampaignId } from './mississippi-18-identity';
import { createMississippi19CampaignContent } from './mississippi-19-campaign';
import { mississippi19CampaignCopy } from './mississippi-19-campaign-copy';
import { mississippi19CampaignId } from './mississippi-19-identity';
import { createMississippi20CampaignContent } from './mississippi-20-campaign';
import { mississippi20CampaignCopy } from './mississippi-20-campaign-copy';
import { mississippi20CampaignId } from './mississippi-20-identity';
import { createOregon01CampaignContent } from './oregon-01-campaign';
import { oregon01CampaignCopy } from './oregon-01-campaign-copy';
import { oregon01CampaignId } from './oregon-01-identity';
import { createOregon02CampaignContent } from './oregon-02-campaign';
import { oregon02CampaignCopy } from './oregon-02-campaign-copy';
import { oregon02CampaignId } from './oregon-02-identity';
import { createOregon03CampaignContent } from './oregon-03-campaign';
import { oregon03CampaignCopy } from './oregon-03-campaign-copy';
import { oregon03CampaignId } from './oregon-03-identity';
import { createOregon04CampaignContent } from './oregon-04-campaign';
import { oregon04CampaignCopy } from './oregon-04-campaign-copy';
import { oregon04CampaignId } from './oregon-04-identity';
import { createOregon05CampaignContent } from './oregon-05-campaign';
import { oregon05CampaignCopy } from './oregon-05-campaign-copy';
import { oregon05CampaignId } from './oregon-05-identity';
import { createOregon06CampaignContent } from './oregon-06-campaign';
import { oregon06CampaignCopy } from './oregon-06-campaign-copy';
import { oregon06CampaignId } from './oregon-06-identity';
import { createOregon07CampaignContent } from './oregon-07-campaign';
import { oregon07CampaignCopy } from './oregon-07-campaign-copy';
import { oregon07CampaignId } from './oregon-07-identity';
import { createOregon08CampaignContent } from './oregon-08-campaign';
import { oregon08CampaignCopy } from './oregon-08-campaign-copy';
import { oregon08CampaignId } from './oregon-08-identity';
import { createOregon09CampaignContent } from './oregon-09-campaign';
import { oregon09CampaignCopy } from './oregon-09-campaign-copy';
import { oregon09CampaignId } from './oregon-09-identity';
import { createOregon10CampaignContent } from './oregon-10-campaign';
import { oregon10CampaignCopy } from './oregon-10-campaign-copy';
import { oregon10CampaignId } from './oregon-10-identity';
import { createOregon11CampaignContent } from './oregon-11-campaign';
import { oregon11CampaignCopy } from './oregon-11-campaign-copy';
import { oregon11CampaignId } from './oregon-11-identity';
import { createDakota02CampaignContent } from './dakota-02-campaign';
import { dakota02CampaignCopy } from './dakota-02-campaign-copy';
import { dakota02CampaignId } from './dakota-02-identity';
import { createDakota03CampaignContent } from './dakota-03-campaign';
import { dakota03CampaignCopy } from './dakota-03-campaign-copy';
import { dakota03CampaignId } from './dakota-03-identity';
import { createDakota04CampaignContent } from './dakota-04-campaign';
import { dakota04CampaignCopy } from './dakota-04-campaign-copy';
import { dakota04CampaignId } from './dakota-04-identity';
import { createDakota05CampaignContent } from './dakota-05-campaign';
import { dakota05CampaignCopy } from './dakota-05-campaign-copy';
import { dakota05CampaignId } from './dakota-05-identity';
import { createDakota06CampaignContent } from './dakota-06-campaign';
import { dakota06CampaignCopy } from './dakota-06-campaign-copy';
import { dakota06CampaignId } from './dakota-06-identity';
import { createDakota07CampaignContent } from './dakota-07-campaign';
import { dakota07CampaignCopy } from './dakota-07-campaign-copy';
import { dakota07CampaignId } from './dakota-07-identity';
import { createDakota08CampaignContent } from './dakota-08-campaign';
import { dakota08CampaignCopy } from './dakota-08-campaign-copy';
import { dakota08CampaignId } from './dakota-08-identity';
import { createDakota09CampaignContent } from './dakota-09-campaign';
import { dakota09CampaignCopy } from './dakota-09-campaign-copy';
import { dakota09CampaignId } from './dakota-09-identity';
import { createDakota10CampaignContent } from './dakota-10-campaign';
import { dakota10CampaignCopy } from './dakota-10-campaign-copy';
import { dakota10CampaignId } from './dakota-10-identity';
import { nevada01LevelFortyOneCampaignContent } from './nevada-01-campaign';
import { nevada01CampaignCopy } from './nevada-01-campaign-copy';
import { nevada01CampaignId } from './nevada-01-identity';
import { createBombingtonCampaignContent } from './bombington-campaign';
import { bombingtonCampaignCopy } from './bombington-campaign-copy';
import { nevada02CampaignId } from './nevada-02-identity';
import { createNevada03CampaignContent } from './nevada-03-campaign';
import { nevada03CampaignCopy } from './nevada-03-campaign-copy';
import { nevada03CampaignId } from './nevada-03-identity';
import { createNevada04CampaignContent } from './nevada-04-campaign';
import { nevada04CampaignCopy } from './nevada-04-campaign-copy';
import { nevada04CampaignId } from './nevada-04-identity';
import { createNevada05CampaignContent } from './nevada-05-campaign';
import { nevada05CampaignCopy } from './nevada-05-campaign-copy';
import { nevada05CampaignId } from './nevada-05-identity';

export { nevada01LevelFortyOneCampaignContent };
export const bombingtonLevelFortyTwoCampaignContent = createBombingtonCampaignContent();
export const nevada03LevelFortyThreeCampaignContent = createNevada03CampaignContent();
export const nevada04LevelFortyFourCampaignContent = createNevada04CampaignContent();
export const nevada05LevelFortyFiveCampaignContent = createNevada05CampaignContent();

/** Stable production identity for the fully implemented original Cow Gulch level. */
export const cowGulchLevelOneContent = {
  ...cowGulchP1dCampaignContent,
  id: 'campaign-new-mexico-01',
  contentVersion: 'gng-free-1.8.6-new-mexico-01-p1e-v2',
  title: { en: 'Cow Gulch · Level 1', zh: '牛溪谷 · 第 1 关' },
  formalSettlementSupported: true,
};

/** Stable production identity for the fully implemented original Apache Valley level. */
export const apacheValleyLevelTwoContent = apacheValleyContent;

/** Formal New Mexico level three assembled from the researched Fort Kaboom content. */
export const fortKaboomLevelThreeContent = {
  ...fortKaboomContent,
  contentVersion: 'gng-free-1.8.6-new-mexico-03-formal-v1',
  formalSettlementSupported: true,
  previewWave: fortKaboomPreviewWave,
  campaignWaveCount: fortKaboomCampaignWaves.length,
  campaignWaves: fortKaboomCampaignWaves,
  campaignEnemy: fortKaboomCampaignEnemy,
  campaignEnemyByType: fortKaboomCampaignEnemyByType,
};

/** Formal New Mexico level four assembled from the researched Tech Town content. */
export const techTownLevelFourCampaignContent = techTownLevelFourContent;

/** Formal New Mexico level five assembled from the researched Billy Hills content. */
export const billyHillsLevelFiveCampaignContent = billyHillsLevelFiveContent;

/** Formal New Mexico level six assembled from the researched Murdock Mountains content. */
export const murdockMountainsLevelSixCampaignContent = createMurdockMountainsCampaignContent([
  billyHillsLevelFiveCampaignContent.id,
]);

/** Formal New Mexico level seven assembled from the researched Lucky Lake content. */
export const luckyLakeLevelSevenCampaignContent = createLuckyLakeCampaignContent([
  cowGulchLevelOneContent.id,
  apacheValleyLevelTwoContent.id,
  fortKaboomLevelThreeContent.id,
  techTownLevelFourCampaignContent.id,
  billyHillsLevelFiveCampaignContent.id,
  murdockMountainsLevelSixCampaignContent.id,
]);

/** Formal New Mexico level eight assembled from the researched Cactusville content. */
export const cactusvilleLevelEightCampaignContent = createCactusvilleCampaignContent([
  cowGulchLevelOneContent.id,
  apacheValleyLevelTwoContent.id,
  fortKaboomLevelThreeContent.id,
  techTownLevelFourCampaignContent.id,
  billyHillsLevelFiveCampaignContent.id,
  murdockMountainsLevelSixCampaignContent.id,
  luckyLakeLevelSevenCampaignContent.id,
]);

/** Formal New Mexico level nine assembled from the researched Railroad Ranch content. */
export const railroadRanchLevelNineCampaignContent = createRailroadRanchCampaignContent();

/** Formal New Mexico level ten assembled from the researched Lost City content. */
export const lostCityLevelTenCampaignContent = createLostCityCampaignContent();

/** Formal Mississippi level eleven assembled from the researched Traveller's Town content. */
export const mississippi11LevelElevenCampaignContent = createMississippi11CampaignContent();

/** Formal Mississippi level twelve assembled from the researched Steam Valley content. */
export const mississippi12LevelTwelveCampaignContent = createMississippi12CampaignContent();

/** Formal Mississippi level thirteen assembled from the researched Golden River content. */
export const mississippi13LevelThirteenCampaignContent = createMississippi13CampaignContent();

/** Formal Mississippi level fourteen assembled from the researched Riverside Mountains content. */
export const mississippi14LevelFourteenCampaignContent = createMississippi14CampaignContent();

/** Formal Mississippi level fifteen assembled from the researched Railroad Canyon content. */
export const mississippi15LevelFifteenCampaignContent = createMississippi15CampaignContent();

/** Formal Mississippi level sixteen assembled from the researched Highpoint Terrace content. */
export const mississippi16LevelSixteenCampaignContent = createMississippi16CampaignContent();

/** Formal Mississippi level seventeen assembled from the researched Dead Rocks content. */
export const mississippi17LevelSeventeenCampaignContent = createMississippi17CampaignContent();

/** Formal Mississippi level eighteen assembled from the researched Shadow Town content. */
export const mississippi18LevelEighteenCampaignContent = createMississippi18CampaignContent();

/** Formal Mississippi level nineteen assembled from the researched Dust Falls content. */
export const mississippi19LevelNineteenCampaignContent = createMississippi19CampaignContent();

/** Formal Mississippi level twenty assembled from the researched Horse Hills content. */
export const mississippi20LevelTwentyCampaignContent = createMississippi20CampaignContent();

/** Formal Oregon level twenty-one assembled from the researched Eastwood Forest content. */
export const oregon01LevelTwentyOneCampaignContent = createOregon01CampaignContent();

/** Formal Oregon level twenty-two assembled from the researched Cashcow Canyon content. */
export const oregon02LevelTwentyTwoCampaignContent = createOregon02CampaignContent();
export const oregon03LevelTwentyThreeCampaignContent = createOregon03CampaignContent();
export const oregon04LevelTwentyFourCampaignContent = createOregon04CampaignContent();
export const oregon05LevelTwentyFiveCampaignContent = createOregon05CampaignContent();
export const oregon06LevelTwentySixCampaignContent = createOregon06CampaignContent();
export const oregon07LevelTwentySevenCampaignContent = createOregon07CampaignContent();
export const oregon08LevelTwentyEightCampaignContent = createOregon08CampaignContent();
export const oregon09LevelTwentyNineCampaignContent = createOregon09CampaignContent();
export const oregon10LevelThirtyCampaignContent = createOregon10CampaignContent();
export const oregon11LevelThirtyOneCampaignContent = createOregon11CampaignContent();
export const dakota02LevelThirtyTwoCampaignContent = createDakota02CampaignContent();
export const dakota03LevelThirtyThreeCampaignContent = createDakota03CampaignContent();
export const dakota04LevelThirtyFourCampaignContent = createDakota04CampaignContent();
export const dakota05LevelThirtyFiveCampaignContent = createDakota05CampaignContent();
export const dakota06LevelThirtySixCampaignContent = createDakota06CampaignContent();
export const dakota07LevelThirtySevenCampaignContent = createDakota07CampaignContent();
export const dakota08LevelThirtyEightCampaignContent = createDakota08CampaignContent();
export const dakota09LevelThirtyNineCampaignContent = createDakota09CampaignContent();
export const dakota10LevelFortyCampaignContent = createDakota10CampaignContent();

export const officialCampaignStages: readonly CampaignStageDefinition[] = Object.freeze([{
  scenarioId: cowGulchLevelOneContent.id,
  contentVersion: cowGulchLevelOneContent.contentVersion,
  title: cowGulchLevelOneContent.title,
  globalLevel: 1,
  requiresCompletedScenarioIds: [],
}, {
  scenarioId: apacheValleyLevelTwoContent.id,
  contentVersion: apacheValleyLevelTwoContent.contentVersion!,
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
  contentVersion: techTownLevelFourCampaignContent.contentVersion!,
  title: techTownLevelFourCampaignContent.title,
  globalLevel: 4,
  requiresCompletedScenarioIds: [fortKaboomLevelThreeContent.id],
}, {
  scenarioId: billyHillsLevelFiveCampaignContent.id,
  contentVersion: billyHillsLevelFiveCampaignContent.contentVersion!,
  title: billyHillsLevelFiveCampaignContent.title,
  globalLevel: 5,
  requiresCompletedScenarioIds: [techTownLevelFourCampaignContent.id],
}, {
  scenarioId: murdockMountainsLevelSixCampaignContent.id,
  contentVersion: murdockMountainsLevelSixCampaignContent.contentVersion!,
  title: murdockMountainsLevelSixCampaignContent.title,
  globalLevel: 6,
  requiresCompletedScenarioIds: [billyHillsLevelFiveCampaignContent.id],
}, {
  scenarioId: luckyLakeLevelSevenCampaignContent.id,
  contentVersion: luckyLakeLevelSevenCampaignContent.contentVersion!,
  title: luckyLakeLevelSevenCampaignContent.title,
  globalLevel: 7,
  requiresCompletedScenarioIds: [murdockMountainsLevelSixCampaignContent.id],
}, {
  scenarioId: cactusvilleLevelEightCampaignContent.id,
  contentVersion: cactusvilleLevelEightCampaignContent.contentVersion!,
  title: cactusvilleLevelEightCampaignContent.title,
  globalLevel: 8,
  requiresCompletedScenarioIds: [luckyLakeLevelSevenCampaignContent.id],
}, {
  scenarioId: railroadRanchCampaignId,
  contentVersion: railroadRanchCampaignContentVersion,
  title: railroadRanchLevelNineCampaignContent.title,
  globalLevel: 9,
  requiresCompletedScenarioIds: [cactusvilleLevelEightCampaignContent.id],
}, {
  scenarioId: lostCityCampaignId,
  contentVersion: lostCityCampaignContentVersion,
  title: lostCityLevelTenCampaignContent.title,
  globalLevel: 10,
  requiresCompletedScenarioIds: [railroadRanchCampaignId],
}, {
  scenarioId: mississippi11CampaignId,
  contentVersion: mississippi11CampaignContentVersion,
  title: { en: "Traveller's Town · Level 11", zh: '旅行者小镇 · 第 11 关' },
  globalLevel: 11,
  requiresCompletedScenarioIds: [lostCityCampaignId],
}, {
  scenarioId: mississippi12CampaignId,
  contentVersion: mississippi12CampaignContentVersionFor([]),
  title: { en: `${mississippi12CampaignCopy.title.en} · Level 12`, zh: `${mississippi12CampaignCopy.title.zh} · 第 12 关` },
  globalLevel: 12,
  requiresCompletedScenarioIds: [mississippi11CampaignId],
}, {
  scenarioId: mississippi13CampaignId,
  contentVersion: mississippi13LevelThirteenCampaignContent.contentVersion!,
  title: { en: `${mississippi13CampaignCopy.title.en} · Level 13`, zh: `${mississippi13CampaignCopy.title.zh} · 第 13 关` },
  globalLevel: 13,
  requiresCompletedScenarioIds: [mississippi12CampaignId],
}, {
  scenarioId: mississippi14CampaignId,
  contentVersion: mississippi14LevelFourteenCampaignContent.contentVersion!,
  title: { en: `${mississippi14CampaignCopy.title.en} · Level 14`, zh: `${mississippi14CampaignCopy.title.zh} · 第 14 关` },
  globalLevel: 14,
  requiresCompletedScenarioIds: [mississippi13CampaignId],
}, {
  scenarioId: mississippi15CampaignId,
  contentVersion: mississippi15LevelFifteenCampaignContent.contentVersion!,
  title: { en: `${mississippi15CampaignCopy.title.en} · Level 15`, zh: `${mississippi15CampaignCopy.title.zh} · 第 15 关` },
  globalLevel: 15,
  requiresCompletedScenarioIds: [mississippi14CampaignId],
}, {
  scenarioId: mississippi16CampaignId,
  contentVersion: mississippi16LevelSixteenCampaignContent.contentVersion!,
  title: { en: `${mississippi16CampaignCopy.title.en} · Level 16`, zh: `${mississippi16CampaignCopy.title.zh} · 第 16 关` },
  globalLevel: 16,
  requiresCompletedScenarioIds: [mississippi15CampaignId],
}, {
  scenarioId: mississippi17CampaignId,
  contentVersion: mississippi17LevelSeventeenCampaignContent.contentVersion!,
  title: { en: `${mississippi17CampaignCopy.title.en} · Level 17`, zh: `${mississippi17CampaignCopy.title.zh} · 第 17 关` },
  globalLevel: 17,
  requiresCompletedScenarioIds: [mississippi16CampaignId],
}, {
  scenarioId: mississippi18CampaignId,
  contentVersion: mississippi18LevelEighteenCampaignContent.contentVersion!,
  title: { en: `${mississippi18CampaignCopy.title.en} · Level 18`, zh: `${mississippi18CampaignCopy.title.zh} · 第 18 关` },
  globalLevel: 18,
  requiresCompletedScenarioIds: [mississippi17CampaignId],
}, {
  scenarioId: mississippi19CampaignId,
  contentVersion: mississippi19LevelNineteenCampaignContent.contentVersion!,
  title: { en: `${mississippi19CampaignCopy.title.en} · Level 19`, zh: `${mississippi19CampaignCopy.title.zh} · 第 19 关` },
  globalLevel: 19,
  requiresCompletedScenarioIds: [mississippi18CampaignId],
}, {
  scenarioId: mississippi20CampaignId,
  contentVersion: mississippi20LevelTwentyCampaignContent.contentVersion!,
  title: { en: `${mississippi20CampaignCopy.title.en} · Level 20`, zh: `${mississippi20CampaignCopy.title.zh} · 第 20 关` },
  globalLevel: 20,
  requiresCompletedScenarioIds: [mississippi19CampaignId],
}, {
  scenarioId: oregon01CampaignId,
  contentVersion: oregon01LevelTwentyOneCampaignContent.contentVersion!,
  title: { en: `${oregon01CampaignCopy.title.en} · Level 21`, zh: `${oregon01CampaignCopy.title.zh} · 第 21 关` },
  globalLevel: 21,
  requiresCompletedScenarioIds: [mississippi20CampaignId],
}, {
  scenarioId: oregon02CampaignId,
  contentVersion: oregon02LevelTwentyTwoCampaignContent.contentVersion!,
  title: { en: `${oregon02CampaignCopy.title.en} · Level 22`, zh: `${oregon02CampaignCopy.title.zh} · 第 22 关` },
  globalLevel: 22,
  requiresCompletedScenarioIds: [oregon01CampaignId],
}, {
  scenarioId: oregon03CampaignId,
  contentVersion: oregon03LevelTwentyThreeCampaignContent.contentVersion!,
  title: { en: `${oregon03CampaignCopy.title.en} · Level 23`, zh: `${oregon03CampaignCopy.title.zh} · 第 23 关` },
  globalLevel: 23,
  requiresCompletedScenarioIds: [oregon02CampaignId],
}, {
  scenarioId: oregon04CampaignId,
  contentVersion: oregon04LevelTwentyFourCampaignContent.contentVersion!,
  title: { en: `${oregon04CampaignCopy.title.en} · Level 24`, zh: `${oregon04CampaignCopy.title.zh} · 第 24 关` },
  globalLevel: 24,
  requiresCompletedScenarioIds: [oregon03CampaignId],
}, {
  scenarioId: oregon05CampaignId,
  contentVersion: oregon05LevelTwentyFiveCampaignContent.contentVersion!,
  title: { en: `${oregon05CampaignCopy.title.en} · Level 25`, zh: `${oregon05CampaignCopy.title.zh} · 第 25 关` },
  globalLevel: 25,
  requiresCompletedScenarioIds: [oregon04CampaignId],
}, {
  scenarioId: oregon06CampaignId,
  contentVersion: oregon06LevelTwentySixCampaignContent.contentVersion!,
  title: { en: `${oregon06CampaignCopy.title.en} · Level 26`, zh: `${oregon06CampaignCopy.title.zh} · 第 26 关` },
  globalLevel: 26,
  requiresCompletedScenarioIds: [oregon05CampaignId],
}, {
  scenarioId: oregon07CampaignId,
  contentVersion: oregon07LevelTwentySevenCampaignContent.contentVersion!,
  title: { en: `${oregon07CampaignCopy.title.en} · Level 27`, zh: `${oregon07CampaignCopy.title.zh} · 第 27 关` },
  globalLevel: 27,
  requiresCompletedScenarioIds: [oregon06CampaignId],
}, {
  scenarioId: oregon08CampaignId,
  contentVersion: oregon08LevelTwentyEightCampaignContent.contentVersion!,
  title: { en: `${oregon08CampaignCopy.title.en} · Level 28`, zh: `${oregon08CampaignCopy.title.zh} · 第 28 关` },
  globalLevel: 28,
  requiresCompletedScenarioIds: [oregon07CampaignId],
}, {
  scenarioId: oregon09CampaignId,
  contentVersion: oregon09LevelTwentyNineCampaignContent.contentVersion!,
  title: { en: `${oregon09CampaignCopy.title.en} · Level 29`, zh: `${oregon09CampaignCopy.title.zh} · 第 29 关` },
  globalLevel: 29,
  requiresCompletedScenarioIds: [oregon08CampaignId],
}, {
  scenarioId: oregon10CampaignId,
  contentVersion: oregon10LevelThirtyCampaignContent.contentVersion!,
  title: { en: `${oregon10CampaignCopy.title.en} · Level 30`, zh: `${oregon10CampaignCopy.title.zh} · 第 30 关` },
  globalLevel: 30,
  requiresCompletedScenarioIds: [oregon09CampaignId],
}, {
  scenarioId: oregon11CampaignId,
  contentVersion: oregon11LevelThirtyOneCampaignContent.contentVersion!,
  title: { en: `${oregon11CampaignCopy.title.en} · Level 31`, zh: `${oregon11CampaignCopy.title.zh} · 第 31 关` },
  globalLevel: 31,
  requiresCompletedScenarioIds: [oregon10CampaignId],
}, {
  scenarioId: dakota02CampaignId,
  contentVersion: dakota02LevelThirtyTwoCampaignContent.contentVersion!,
  title: { en: `${dakota02CampaignCopy.title.en} · Level 32`, zh: `${dakota02CampaignCopy.title.zh} · 第 32 关` },
  globalLevel: 32,
  requiresCompletedScenarioIds: [oregon11CampaignId],
}, {
  scenarioId: dakota03CampaignId,
  contentVersion: dakota03LevelThirtyThreeCampaignContent.contentVersion!,
  title: { en: `${dakota03CampaignCopy.title.en} · Level 33`, zh: `${dakota03CampaignCopy.title.zh} · 第 33 关` },
  globalLevel: 33,
  requiresCompletedScenarioIds: [dakota02CampaignId],
}, {
  scenarioId: dakota04CampaignId,
  contentVersion: dakota04LevelThirtyFourCampaignContent.contentVersion!,
  title: { en: `${dakota04CampaignCopy.title.en} · Level 34`, zh: `${dakota04CampaignCopy.title.zh} · 第 34 关` },
  globalLevel: 34,
  requiresCompletedScenarioIds: [dakota03CampaignId],
}, {
  scenarioId: dakota05CampaignId,
  contentVersion: dakota05LevelThirtyFiveCampaignContent.contentVersion!,
  title: { en: `${dakota05CampaignCopy.title.en} · Level 35`, zh: `${dakota05CampaignCopy.title.zh} · 第 35 关` },
  globalLevel: 35,
  requiresCompletedScenarioIds: [dakota04CampaignId],
}, {
  scenarioId: dakota06CampaignId,
  contentVersion: dakota06LevelThirtySixCampaignContent.contentVersion!,
  title: { en: `${dakota06CampaignCopy.title.en} · Level 36`, zh: `${dakota06CampaignCopy.title.zh} · 第 36 关` },
  globalLevel: 36,
  requiresCompletedScenarioIds: [dakota05CampaignId],
}, {
  scenarioId: dakota07CampaignId,
  contentVersion: dakota07LevelThirtySevenCampaignContent.contentVersion!,
  title: { en: `${dakota07CampaignCopy.title.en} · Level 37`, zh: `${dakota07CampaignCopy.title.zh} · 第 37 关` },
  globalLevel: 37,
  requiresCompletedScenarioIds: [dakota06CampaignId],
}, {
  scenarioId: dakota08CampaignId,
  contentVersion: dakota08LevelThirtyEightCampaignContent.contentVersion!,
  title: { en: `${dakota08CampaignCopy.title.en} · Level 38`, zh: `${dakota08CampaignCopy.title.zh} · 第 38 关` },
  globalLevel: 38,
  requiresCompletedScenarioIds: [dakota07CampaignId],
}, {
  scenarioId: dakota09CampaignId,
  contentVersion: dakota09LevelThirtyNineCampaignContent.contentVersion!,
  title: { en: `${dakota09CampaignCopy.title.en} · Level 39`, zh: `${dakota09CampaignCopy.title.zh} · 第 39 关` },
  globalLevel: 39,
  requiresCompletedScenarioIds: [dakota08CampaignId],
}, {
  scenarioId: dakota10CampaignId,
  contentVersion: dakota10LevelFortyCampaignContent.contentVersion!,
  title: { en: `${dakota10CampaignCopy.title.en} · Level 40`, zh: `${dakota10CampaignCopy.title.zh} · 第 40 关` },
  globalLevel: 40,
  requiresCompletedScenarioIds: [dakota09CampaignId],
}, {
  scenarioId: nevada01CampaignId,
  contentVersion: nevada01LevelFortyOneCampaignContent.contentVersion!,
  title: { en: `${nevada01CampaignCopy.title.en} · Level 41`, zh: `${nevada01CampaignCopy.title.zh} · 第 41 关` },
  globalLevel: 41,
  requiresCompletedScenarioIds: [dakota10CampaignId],
}, {
  scenarioId: nevada02CampaignId,
  contentVersion: bombingtonLevelFortyTwoCampaignContent.contentVersion!,
  title: {
    en: `${bombingtonCampaignCopy.title.en} · Level 42`,
    zh: `${bombingtonCampaignCopy.title.zh} · 第 42 关`,
  },
  globalLevel: 42,
  requiresCompletedScenarioIds: [nevada01CampaignId],
}, {
  scenarioId: nevada03CampaignId,
  contentVersion: nevada03LevelFortyThreeCampaignContent.contentVersion!,
  title: {
    en: `${nevada03CampaignCopy.title.en} · Level 43`,
    zh: `${nevada03CampaignCopy.title.zh} · 第 43 关`,
  },
  globalLevel: 43,
  requiresCompletedScenarioIds: [nevada02CampaignId],
}, {
  scenarioId: nevada04CampaignId,
  contentVersion: nevada04LevelFortyFourCampaignContent.contentVersion!,
  title: {
    en: `${nevada04CampaignCopy.title.en} · Level 44`,
    zh: `${nevada04CampaignCopy.title.zh} · 第 44 关`,
  },
  globalLevel: 44,
  requiresCompletedScenarioIds: [nevada03CampaignId],
}, {
  scenarioId: nevada05CampaignId,
  contentVersion: nevada05LevelFortyFiveCampaignContent.contentVersion!,
  title: {
    en: `${nevada05CampaignCopy.title.en} · Level 45`,
    zh: `${nevada05CampaignCopy.title.zh} · 第 45 关`,
  },
  globalLevel: 45,
  requiresCompletedScenarioIds: [nevada04CampaignId],
}]);
