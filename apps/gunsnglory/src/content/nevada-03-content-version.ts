import { mississippiUnitUnlockSnapshotFor } from './mississippi-unit-unlocks';
import {
  nevada03CampaignContentVersionPrefix,
} from './nevada-03-identity';

export interface Nevada03ContentSnapshot {
  salesman: boolean;
}

/** Only the later Salesman milestone changes Reno's map units or Gambler prizes. */
export function nevada03ContentSnapshotFor(
  completedScenarioIds: readonly string[],
): Nevada03ContentSnapshot {
  return { salesman: mississippiUnitUnlockSnapshotFor(completedScenarioIds).salesman };
}

export function nevada03CampaignContentVersionFromSnapshot(snapshot: Nevada03ContentSnapshot): string {
  if (typeof snapshot.salesman !== 'boolean') {
    throw new TypeError('Reno content snapshot requires a boolean Salesman unlock');
  }
  return `${nevada03CampaignContentVersionPrefix}-salesman${Number(snapshot.salesman)}`;
}

export function nevada03CampaignContentVersionForCompletedScenarioIds(
  completedScenarioIds: readonly string[],
): string {
  return nevada03CampaignContentVersionFromSnapshot(nevada03ContentSnapshotFor(completedScenarioIds));
}

/** Returns only canonical Level 43 content versions; imports never inherit current profile state. */
export function nevada03ContentSnapshotFromCampaignContentVersion(
  contentVersion: string | undefined,
): Nevada03ContentSnapshot | undefined {
  const prefix = `${nevada03CampaignContentVersionPrefix}-salesman`;
  if (!contentVersion?.startsWith(prefix)) return undefined;
  const suffix = contentVersion.slice(prefix.length);
  if (suffix !== '0' && suffix !== '1') return undefined;
  const snapshot = { salesman: suffix === '1' };
  return nevada03CampaignContentVersionFromSnapshot(snapshot) === contentVersion ? snapshot : undefined;
}
