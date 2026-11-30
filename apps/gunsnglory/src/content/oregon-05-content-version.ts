import { isDynamiteUnlocked } from './dynamite';
import {
  completedScenarioIdsForMississippiUnitUnlockSnapshot,
  mississippiUnitUnlockSnapshotFor,
  mississippiUnitUnlockSnapshotFromVersionSuffix,
  mississippiUnitUnlockVersionSuffix,
  type MississippiUnitUnlockContext,
} from './mississippi-unit-unlocks';

const oregon05ContentVersionPrefix = 'gng-free-1.8.6-oregon-05-formal-v1';
const dynamiteSnapshotScenarioId = 'campaign-mississippi-10';

function contentVersionFor(
  completedScenarioIds: readonly string[],
  context: MississippiUnitUnlockContext,
): string {
  const unitSnapshot = mississippiUnitUnlockSnapshotFor(completedScenarioIds, context.globalLevel);
  return `${oregon05ContentVersionPrefix}-${mississippiUnitUnlockVersionSuffix(unitSnapshot)}`
    + `-dynamite${Number(isDynamiteUnlocked(completedScenarioIds))}`;
}

/** Encodes every global unlock that changes Dynamite Plains' initial scenario. */
export function oregon05CampaignContentVersionFor(
  completedScenarioIds: readonly string[],
  context: MississippiUnitUnlockContext = { globalLevel: 25 },
): string {
  return contentVersionFor(completedScenarioIds, context);
}

export interface Oregon05ReplayContentVersion {
  completedScenarioIds: string[];
  globalLevel?: number;
}

/** Accepts only canonical snapshots so replay reconstruction never reads the importing profile. */
export function parseOregon05ReplayContentVersion(
  contentVersion: string | undefined,
): Oregon05ReplayContentVersion | undefined {
  if (contentVersion === undefined) return undefined;
  const prefix = `${oregon05ContentVersionPrefix}-`;
  if (!contentVersion.startsWith(prefix)) return undefined;
  const suffixMatch = /^(.+)-dynamite([01])$/.exec(
    contentVersion.slice(prefix.length),
  );
  if (!suffixMatch) return undefined;
  const unitSnapshot = mississippiUnitUnlockSnapshotFromVersionSuffix(suffixMatch[1]!);
  if (!unitSnapshot) return undefined;
  const canonicalVersion = `${oregon05ContentVersionPrefix}-${mississippiUnitUnlockVersionSuffix(unitSnapshot)}`
    + `-dynamite${suffixMatch[2]}`;
  if (canonicalVersion !== contentVersion) return undefined;
  const completedScenarioIds = [
    ...completedScenarioIdsForMississippiUnitUnlockSnapshot(unitSnapshot),
    ...(suffixMatch[2] === '1' ? [dynamiteSnapshotScenarioId] : []),
  ];
  return {
    completedScenarioIds,
    ...(unitSnapshot.globalLevel !== undefined ? { globalLevel: unitSnapshot.globalLevel } : {}),
  };
}

export function oregon05CompletedScenarioIdsForContentVersion(contentVersion: string): string[] | undefined {
  return parseOregon05ReplayContentVersion(contentVersion)?.completedScenarioIds;
}
