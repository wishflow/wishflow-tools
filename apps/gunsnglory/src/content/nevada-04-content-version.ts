import { campaignCatalog } from './campaign-catalog';
import { isDynamiteUnlocked } from './dynamite';
import {
  completedScenarioIdsForMississippiUnitUnlockSnapshot,
  mississippiUnitUnlockSnapshotFor,
  mississippiUnitUnlockSnapshotFromVersionSuffix,
  mississippiUnitUnlockVersionSuffix,
  type MississippiUnitUnlockContext,
  type MississippiUnitUnlockSnapshot,
} from './mississippi-unit-unlocks';
import { nevada04CampaignContentVersionPrefix } from './nevada-04-identity';

export interface Nevada04ContentSnapshot extends MississippiUnitUnlockSnapshot {
  dynamiteUnlocked: boolean;
}

function campaignScenarioIdForLevel(globalLevel: number): string {
  const entry = campaignCatalog.find(({ level }) => level === globalLevel);
  if (!entry) throw new Error(`Campaign level ${globalLevel} is missing from the catalog`);
  const levelWithinRegion = ((globalLevel - 1) % 10) + 1;
  return `campaign-${entry.regionId}-${String(levelWithinRegion).padStart(2, '0')}`;
}

function isCanonicalSnapshot(snapshot: Nevada04ContentSnapshot): boolean {
  // Completing global level 30 unlocks both Grandpa and Dynamite.
  return !snapshot.grandpa || snapshot.dynamiteUnlocked;
}

/** Encodes the four global map-unit milestones and Hoover Valley's Dynamite gate. */
export function nevada04CampaignContentVersionFromSnapshot(snapshot: Nevada04ContentSnapshot): string {
  if (![snapshot.grandpa, snapshot.sniper, snapshot.pyromaniac, snapshot.salesman, snapshot.dynamiteUnlocked]
    .every((value) => typeof value === 'boolean')) {
    throw new TypeError('Hoover Valley content snapshot requires boolean unlock states');
  }
  if (!isCanonicalSnapshot(snapshot)) {
    throw new Error('Hoover Valley content snapshot cannot unlock Grandpa while Dynamite remains locked');
  }
  if (snapshot.globalLevel !== undefined && snapshot.globalLevel !== 44) {
    throw new Error('Hoover Valley content snapshot must use global Level 44');
  }
  return `${nevada04CampaignContentVersionPrefix}-${mississippiUnitUnlockVersionSuffix(snapshot)}`
    + `-dynamite${Number(snapshot.dynamiteUnlocked)}`;
}

export function nevada04ContentSnapshotFor(
  completedScenarioIds: readonly string[],
  context: MississippiUnitUnlockContext = { globalLevel: 44 },
): Nevada04ContentSnapshot {
  return {
    ...mississippiUnitUnlockSnapshotFor(completedScenarioIds, context.globalLevel),
    dynamiteUnlocked: isDynamiteUnlocked(completedScenarioIds),
  };
}

export function nevada04CampaignContentVersionForCompletedScenarioIds(
  completedScenarioIds: readonly string[],
  context: MississippiUnitUnlockContext = { globalLevel: 44 },
): string {
  return nevada04CampaignContentVersionFromSnapshot(nevada04ContentSnapshotFor(completedScenarioIds, context));
}

/** Rejects unknown, malformed and impossible unlock snapshots in imported replays. */
export function nevada04ContentSnapshotFromCampaignContentVersion(
  contentVersion: string | undefined,
): Nevada04ContentSnapshot | undefined {
  const prefix = `${nevada04CampaignContentVersionPrefix}-`;
  if (!contentVersion?.startsWith(prefix)) return undefined;
  const match = /^(grandpa[01]-sniper[01]-pyro[01]-salesman[01](?:-level[1-9]\d?)?)-dynamite([01])$/.exec(
    contentVersion.slice(prefix.length),
  );
  if (!match) return undefined;
  const unitUnlocks = mississippiUnitUnlockSnapshotFromVersionSuffix(match[1]!);
  if (!unitUnlocks) return undefined;
  if (unitUnlocks.globalLevel !== undefined && unitUnlocks.globalLevel !== 44) return undefined;
  const snapshot = { ...unitUnlocks, dynamiteUnlocked: match[2] === '1' };
  return isCanonicalSnapshot(snapshot)
    && nevada04CampaignContentVersionFromSnapshot(snapshot) === contentVersion
    ? snapshot
    : undefined;
}

/** Reconstructs only milestones required to reproduce the saved map-unit and Dynamite state. */
export function nevada04CompletedScenarioIdsFromContentVersion(
  contentVersion: string | undefined,
): string[] | undefined {
  const snapshot = nevada04ContentSnapshotFromCampaignContentVersion(contentVersion);
  if (!snapshot) return undefined;
  const completed = completedScenarioIdsForMississippiUnitUnlockSnapshot(snapshot);
  if (snapshot.dynamiteUnlocked && !snapshot.grandpa) {
    completed.push(campaignScenarioIdForLevel(20));
  }
  return completed;
}
