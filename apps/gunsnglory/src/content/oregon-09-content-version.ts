import { isDynamiteUnlocked } from './dynamite';
import {
  mississippiUnitUnlockSnapshotFor,
  mississippiUnitUnlockSnapshotFromVersionSuffix,
  mississippiUnitUnlockVersionSuffix,
  type MississippiUnitUnlockContext,
  type MississippiUnitUnlockSnapshot,
} from './mississippi-unit-unlocks';

const oregon09ContentVersionPrefix = 'gng-free-1.8.6-oregon-09-formal-v1';

export interface Oregon09CampaignUnlockSnapshot {
  unitUnlocks: MississippiUnitUnlockSnapshot;
  dynamiteUnlocked: boolean;
}

function contentVersionForSnapshot(snapshot: Oregon09CampaignUnlockSnapshot): string {
  return `${oregon09ContentVersionPrefix}-${mississippiUnitUnlockVersionSuffix(snapshot.unitUnlocks)}`
    + `-dynamite${Number(snapshot.dynamiteUnlocked)}`;
}

/** Captures each profile unlock that changes Snake River's initial map content. */
export function oregon09CampaignUnlockSnapshotFor(
  completedScenarioIds: readonly string[],
  context: MississippiUnitUnlockContext = { globalLevel: 29 },
): Oregon09CampaignUnlockSnapshot {
  return {
    unitUnlocks: mississippiUnitUnlockSnapshotFor(completedScenarioIds, context.globalLevel),
    dynamiteUnlocked: isDynamiteUnlocked(completedScenarioIds),
  };
}

/** Encodes a complete, deterministic unlock snapshot in the replay content version. */
export function oregon09CampaignContentVersionForSnapshot(snapshot: Oregon09CampaignUnlockSnapshot): string {
  return contentVersionForSnapshot(snapshot);
}

export function oregon09CampaignContentVersionFor(
  completedScenarioIds: readonly string[],
  context: MississippiUnitUnlockContext = { globalLevel: 29 },
): string {
  return contentVersionForSnapshot(oregon09CampaignUnlockSnapshotFor(completedScenarioIds, context));
}

export interface Oregon09ReplayContentVersion {
  snapshot: Oregon09CampaignUnlockSnapshot;
}

/** Parses only canonical versions; replay restoration never reads the current profile. */
export function parseOregon09ReplayContentVersion(
  contentVersion: string | undefined,
): Oregon09ReplayContentVersion | undefined {
  if (contentVersion === undefined) return undefined;
  const prefix = `${oregon09ContentVersionPrefix}-`;
  if (!contentVersion.startsWith(prefix)) return undefined;
  const suffixMatch = /^(.+)-dynamite([01])$/.exec(
    contentVersion.slice(prefix.length),
  );
  if (!suffixMatch) return undefined;
  const unitUnlocks = mississippiUnitUnlockSnapshotFromVersionSuffix(suffixMatch[1]!);
  if (!unitUnlocks) return undefined;
  const snapshot = { unitUnlocks, dynamiteUnlocked: suffixMatch[2] === '1' };
  return contentVersionForSnapshot(snapshot) === contentVersion ? { snapshot } : undefined;
}
