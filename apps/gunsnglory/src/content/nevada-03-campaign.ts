import type { ScenarioContent } from '../game';
import map from './nevada-03.json';
import {
  nevada03BaseEnemy,
  nevada03BonusCratePool,
  nevada03CampaignAwesomeEnemyTypeThreshold,
  nevada03EnemyByType,
  nevada03MaxUpgrades,
  nevada03PreviewWave,
} from './nevada-03-campaign-rules';
import { nevada03CampaignWaves } from './nevada-03-campaign-waves';
import { nevada03CampaignUnitPool } from './nevada-03-unit-pool';
import { nevada03Dynamite } from './nevada-03-dynamite';
import { createNevada03GamblerDefinition } from './nevada-03-gambler';
import { createNevada03MapScene } from './nevada-03-scene';
import { createNevada03MapUnitsFromSnapshot } from './nevada-03-units';
import { nevada03CampaignCopy } from './nevada-03-campaign-copy';
import { nevada03CampaignId } from './nevada-03-identity';
import {
  nevada03CampaignContentVersionFromSnapshot,
  nevada03ContentSnapshotFor,
  type Nevada03ContentSnapshot,
} from './nevada-03-content-version';
import type { MississippiUnitUnlockContext } from './mississippi-unit-unlocks';

/** Builds Reno content using the current profile's effective Level 43 unlock state. */
export function createNevada03CampaignContent(
  completedScenarioIds: readonly string[] = [],
  context: MississippiUnitUnlockContext = { globalLevel: 43 },
): ScenarioContent {
  return createNevada03CampaignContentFromSnapshot(nevada03ContentSnapshotFor(completedScenarioIds, context));
}

/** Replay construction passes its recorded effective snapshot, independent of the importing profile. */
export function createNevada03CampaignContentFromSnapshot(
  snapshot: Nevada03ContentSnapshot,
): ScenarioContent {
  return {
    id: nevada03CampaignId,
    contentVersion: nevada03CampaignContentVersionFromSnapshot(snapshot),
    formalSettlementSupported: true,
    title: nevada03CampaignCopy.title,
    map: createNevada03MapScene(),
    originalTileGrid: map.originalTileGrid,
    units: createNevada03MapUnitsFromSnapshot(snapshot),
    maxUpgrades: nevada03MaxUpgrades,
    previewWave: nevada03PreviewWave,
    campaignWaveCount: nevada03CampaignWaves.length,
    campaignWaves: nevada03CampaignWaves,
    campaignUnitPool: nevada03CampaignUnitPool,
    campaignBonusCratePool: nevada03BonusCratePool,
    campaignAwesomeEnemyTypeThreshold: nevada03CampaignAwesomeEnemyTypeThreshold,
    campaignEnemy: nevada03BaseEnemy,
    campaignEnemyByType: nevada03EnemyByType,
    dynamite: nevada03Dynamite,
    gambler: createNevada03GamblerDefinition(snapshot),
  };
}
