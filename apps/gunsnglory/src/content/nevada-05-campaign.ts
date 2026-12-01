import type { ScenarioContent } from '../game';
import map from './nevada-05.json';
import {
  nevada05BaseEnemy,
  nevada05BonusCratePool,
  nevada05CampaignAwesomeEnemyTypeThreshold,
  nevada05EnemyByType,
  nevada05MaxUpgrades,
  nevada05PreviewWave,
} from './nevada-05-campaign-rules';
import { nevada05CampaignWaves } from './nevada-05-campaign-waves';
import { nevada05CampaignUnitPool } from './nevada-05-unit-pool';
import { createNevada05MapScene } from './nevada-05-scene';
import { createNevada05MapUnits } from './nevada-05-units';
import { mississippiUnitUnlocked } from './mississippi-unit-unlocks';
import { nevada05CampaignCopy } from './nevada-05-campaign-copy';
import { nevada05CampaignId } from './nevada-05-identity';
import {
  nevada05CampaignContentVersionFromSnapshot,
  nevada05ContentSnapshotFor,
  type Nevada05ContentSnapshot,
} from './nevada-05-content-version';

/** Builds Railroad Crossing with the active profile's Level 45 unit availability. */
export function createNevada05CampaignContent(completedScenarioIds: readonly string[] = []): ScenarioContent {
  return createNevada05CampaignContentFromSnapshot(nevada05ContentSnapshotFor(completedScenarioIds));
}

/** Replay construction uses its recorded unit availability, independent of the importing profile. */
export function createNevada05CampaignContentFromSnapshot(snapshot: Nevada05ContentSnapshot): ScenarioContent {
  return {
    id: nevada05CampaignId,
    contentVersion: nevada05CampaignContentVersionFromSnapshot(snapshot),
    formalSettlementSupported: true,
    title: nevada05CampaignCopy.title,
    map: createNevada05MapScene(),
    originalTileGrid: map.originalTileGrid,
    units: createNevada05MapUnits((unitTypeId) => mississippiUnitUnlocked(unitTypeId, snapshot)),
    maxUpgrades: nevada05MaxUpgrades,
    previewWave: nevada05PreviewWave,
    campaignWaveCount: nevada05CampaignWaves.length,
    campaignWaves: nevada05CampaignWaves,
    campaignUnitPool: nevada05CampaignUnitPool,
    campaignBonusCratePool: nevada05BonusCratePool,
    campaignAwesomeEnemyTypeThreshold: nevada05CampaignAwesomeEnemyTypeThreshold,
    campaignEnemy: nevada05BaseEnemy,
    campaignEnemyByType: nevada05EnemyByType,
  };
}
