import type { ScenarioContent } from '../game';
import map from './nevada-04.json';
import {
  nevada04BaseEnemy,
  nevada04BonusCratePool,
  nevada04CampaignAwesomeEnemyTypeThreshold,
  nevada04EnemyByType,
  nevada04MaxUpgrades,
  nevada04PreviewWave,
} from './nevada-04-campaign-rules';
import { nevada04CampaignWaves } from './nevada-04-campaign-waves';
import { nevada04CampaignUnitPool } from './nevada-04-unit-pool';
import { createNevada04Dynamite } from './nevada-04-dynamite';
import { createNevada04MapScene } from './nevada-04-scene';
import { createNevada04MapUnits } from './nevada-04-units';
import { createNevada04SteamerUnits } from './nevada-04-steamer';
import { mississippiUnitUnlocked, type MississippiUnitUnlockSnapshot } from './mississippi-unit-unlocks';
import { nevada04CampaignCopy } from './nevada-04-campaign-copy';
import { nevada04CampaignId } from './nevada-04-identity';
import {
  nevada04CampaignContentVersionFromSnapshot,
  nevada04ContentSnapshotFor,
  type Nevada04ContentSnapshot,
} from './nevada-04-content-version';
import type { MississippiUnitUnlockContext } from './mississippi-unit-unlocks';

/** Builds Hoover Valley with the active profile's effective map-unit and Dynamite unlocks. */
export function createNevada04CampaignContent(
  completedScenarioIds: readonly string[] = [],
  context: MississippiUnitUnlockContext = { globalLevel: 44 },
): ScenarioContent {
  return createNevada04CampaignContentFromSnapshot(nevada04ContentSnapshotFor(completedScenarioIds, context));
}

/** Replay construction uses its recorded snapshot, independent of the importing profile. */
export function createNevada04CampaignContentFromSnapshot(
  snapshot: Nevada04ContentSnapshot,
): ScenarioContent {
  const unlocks: MississippiUnitUnlockSnapshot = snapshot;
  return {
    id: nevada04CampaignId,
    contentVersion: nevada04CampaignContentVersionFromSnapshot(snapshot),
    formalSettlementSupported: true,
    title: nevada04CampaignCopy.title,
    map: createNevada04MapScene(),
    originalTileGrid: map.originalTileGrid,
    units: [
      ...createNevada04MapUnits((unitTypeId) => mississippiUnitUnlocked(unitTypeId, unlocks)),
      ...createNevada04SteamerUnits(),
    ],
    maxUpgrades: nevada04MaxUpgrades,
    previewWave: nevada04PreviewWave,
    campaignWaveCount: nevada04CampaignWaves.length,
    campaignWaves: nevada04CampaignWaves,
    campaignUnitPool: nevada04CampaignUnitPool,
    campaignBonusCratePool: nevada04BonusCratePool,
    campaignAwesomeEnemyTypeThreshold: nevada04CampaignAwesomeEnemyTypeThreshold,
    campaignEnemy: nevada04BaseEnemy,
    campaignEnemyByType: nevada04EnemyByType,
    dynamite: createNevada04Dynamite(snapshot.dynamiteUnlocked),
  };
}
