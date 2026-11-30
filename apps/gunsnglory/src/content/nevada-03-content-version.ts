import {
  mississippiUnitUnlockSnapshotFor,
  type MississippiUnitUnlockContext,
} from './mississippi-unit-unlocks';
import {
  nevada03CampaignContentVersionPrefix,
} from './nevada-03-identity';

export interface Nevada03ContentSnapshot {
  salesman: boolean;
  /** Selected Level 43 context; omitted in historical salesman-only replay versions. */
  globalLevel?: number;
}

/** Only the later Salesman milestone changes Reno's map units or Gambler prizes. */
export function nevada03ContentSnapshotFor(
  completedScenarioIds: readonly string[],
  context: MississippiUnitUnlockContext = { globalLevel: 43 },
): Nevada03ContentSnapshot {
  return {
    salesman: mississippiUnitUnlockSnapshotFor(completedScenarioIds).salesman,
    ...(context.globalLevel !== undefined ? { globalLevel: context.globalLevel } : {}),
  };
}

export function nevada03CampaignContentVersionFromSnapshot(snapshot: Nevada03ContentSnapshot): string {
  if (typeof snapshot.salesman !== 'boolean') {
    throw new TypeError('Reno content snapshot requires a boolean Salesman unlock');
  }
  if (snapshot.globalLevel !== undefined && snapshot.globalLevel !== 43) {
    throw new RangeError('Reno content snapshot must use global Level 43');
  }
  const level = snapshot.globalLevel === undefined ? '' : `-level${snapshot.globalLevel}`;
  return `${nevada03CampaignContentVersionPrefix}-salesman${Number(snapshot.salesman)}${level}`;
}

export function nevada03CampaignContentVersionForCompletedScenarioIds(
  completedScenarioIds: readonly string[],
  context: MississippiUnitUnlockContext = { globalLevel: 43 },
): string {
  return nevada03CampaignContentVersionFromSnapshot(nevada03ContentSnapshotFor(completedScenarioIds, context));
}

/** Returns only canonical Level 43 content versions; imports never inherit current profile state. */
export function nevada03ContentSnapshotFromCampaignContentVersion(
  contentVersion: string | undefined,
): Nevada03ContentSnapshot | undefined {
  const prefix = `${nevada03CampaignContentVersionPrefix}-salesman`;
  if (!contentVersion?.startsWith(prefix)) return undefined;
  const match = /^([01])(?:-level([1-9]\d?))?$/.exec(contentVersion.slice(prefix.length));
  if (!match) return undefined;
  const globalLevel = match[2] === undefined ? undefined : Number(match[2]);
  if (globalLevel !== undefined && globalLevel !== 43) return undefined;
  const snapshot = {
    salesman: match[1] === '1',
    ...(globalLevel !== undefined ? { globalLevel } : {}),
  };
  return nevada03CampaignContentVersionFromSnapshot(snapshot) === contentVersion ? snapshot : undefined;
}
