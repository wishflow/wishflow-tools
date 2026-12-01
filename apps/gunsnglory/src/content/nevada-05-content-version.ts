import {
  mississippiUnitUnlockSnapshotFor,
  mississippiUnitUnlockSnapshotFromVersionSuffix,
  mississippiUnitUnlockVersionSuffix,
  type MississippiUnitUnlockSnapshot,
} from './mississippi-unit-unlocks';
import { nevada05CampaignContentVersionPrefix } from './nevada-05-identity';

export interface Nevada05ContentSnapshot extends MississippiUnitUnlockSnapshot {
  globalLevel: 45;
}

/** Builds the fixed Level 45 unlock context used by new sessions. */
export function nevada05ContentSnapshotFor(completedScenarioIds: readonly string[]): Nevada05ContentSnapshot {
  return {
    ...mississippiUnitUnlockSnapshotFor(completedScenarioIds, 45),
    globalLevel: 45,
  };
}

/** Encodes both milestone progress and the selected global level for deterministic replay. */
export function nevada05CampaignContentVersionFromSnapshot(snapshot: Nevada05ContentSnapshot): string {
  if (![snapshot.grandpa, snapshot.sniper, snapshot.pyromaniac, snapshot.salesman]
    .every((value) => typeof value === 'boolean')) {
    throw new TypeError('Railroad Crossing content snapshot requires boolean unit unlock states');
  }
  if (snapshot.globalLevel !== 45) {
    throw new Error('Railroad Crossing content snapshot must use global Level 45');
  }
  return `${nevada05CampaignContentVersionPrefix}-${mississippiUnitUnlockVersionSuffix(snapshot)}`;
}

/** Parses only canonical Level 45 snapshots; unrelated or legacy formats are not guessed. */
export function nevada05ContentSnapshotFromCampaignContentVersion(
  contentVersion: string | undefined,
): Nevada05ContentSnapshot | undefined {
  const prefix = `${nevada05CampaignContentVersionPrefix}-`;
  if (!contentVersion?.startsWith(prefix)) return undefined;
  const parsed = mississippiUnitUnlockSnapshotFromVersionSuffix(contentVersion.slice(prefix.length));
  if (!parsed || parsed.globalLevel !== 45) return undefined;

  const snapshot: Nevada05ContentSnapshot = { ...parsed, globalLevel: 45 };
  return nevada05CampaignContentVersionFromSnapshot(snapshot) === contentVersion ? snapshot : undefined;
}
