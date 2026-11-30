import { campaignCatalog } from './campaign-catalog';
import type { CampaignMapUnitTypeId } from './campaign-map-unit-placements';

export interface MississippiUnitUnlockSnapshot {
  grandpa: boolean;
  sniper: boolean;
  pyromaniac: boolean;
  salesman: boolean;
  /** Selected global campaign level; absent in legacy milestone-only snapshots. */
  globalLevel?: number;
}

export interface MississippiUnitUnlockContext {
  globalLevel?: number;
}

const unitAvailabilityLevel: Partial<Record<CampaignMapUnitTypeId, number>> = {
  5: 31,
  6: 21,
  35: 41,
  36: 51,
};

function assertValidGlobalLevel(globalLevel: number | undefined): void {
  if (globalLevel !== undefined && (!Number.isInteger(globalLevel) || globalLevel < 1 || globalLevel > 60)) {
    throw new RangeError('Global level must be an integer between 1 and 60');
  }
}

function campaignScenarioIdForLevel(globalLevel: number): string {
  const entry = campaignCatalog.find(({ level }) => level === globalLevel);
  if (!entry) throw new Error(`Campaign level ${globalLevel} is missing from the catalog`);
  const localLevel = ((globalLevel - 1) % 10) + 1;
  return `campaign-${entry.regionId}-${String(localLevel).padStart(2, '0')}`;
}

export function mississippiUnitUnlockSnapshotFor(
  completedScenarioIds: readonly string[],
  globalLevel?: number,
): MississippiUnitUnlockSnapshot {
  assertValidGlobalLevel(globalLevel);
  const completed = new Set(completedScenarioIds);
  const completedLevel = (level: number) => completed.has(campaignScenarioIdForLevel(level));
  return {
    grandpa: completedLevel(30),
    sniper: completedLevel(40),
    pyromaniac: completedLevel(50),
    salesman: completedLevel(60),
    ...(globalLevel !== undefined ? { globalLevel } : {}),
  };
}

export function mississippiUnitUnlocked(
  unitTypeId: CampaignMapUnitTypeId,
  snapshot: MississippiUnitUnlockSnapshot,
): boolean {
  if (unitTypeId >= 1 && unitTypeId <= 4) return true;
  const milestoneUnlocked = unitTypeId === 5 ? snapshot.sniper
    : unitTypeId === 6 ? snapshot.grandpa
      : unitTypeId === 35 ? snapshot.pyromaniac
        : unitTypeId === 36 ? snapshot.salesman : false;
  const availabilityLevel = unitAvailabilityLevel[unitTypeId];
  return milestoneUnlocked
    || (availabilityLevel !== undefined && snapshot.globalLevel !== undefined
      && snapshot.globalLevel >= availabilityLevel);
}

export function completedScenarioIdsForMississippiUnitUnlockSnapshot(
  snapshot: MississippiUnitUnlockSnapshot,
): string[] {
  return [
    ...(snapshot.grandpa ? [campaignScenarioIdForLevel(30)] : []),
    ...(snapshot.sniper ? [campaignScenarioIdForLevel(40)] : []),
    ...(snapshot.pyromaniac ? [campaignScenarioIdForLevel(50)] : []),
    ...(snapshot.salesman ? [campaignScenarioIdForLevel(60)] : []),
  ];
}

export function mississippiUnitUnlockVersionSuffix(snapshot: MississippiUnitUnlockSnapshot): string {
  assertValidGlobalLevel(snapshot.globalLevel);
  const milestones = `grandpa${Number(snapshot.grandpa)}-sniper${Number(snapshot.sniper)}`
    + `-pyro${Number(snapshot.pyromaniac)}-salesman${Number(snapshot.salesman)}`;
  return snapshot.globalLevel === undefined ? milestones : `${milestones}-level${snapshot.globalLevel}`;
}

export function mississippiUnitUnlockSnapshotFromVersionSuffix(
  suffix: string,
): MississippiUnitUnlockSnapshot | undefined {
  const match = /^grandpa([01])-sniper([01])-pyro([01])-salesman([01])(?:-level([1-9]\d?))?$/.exec(suffix);
  if (!match) return undefined;
  const globalLevel = match[5] === undefined ? undefined : Number(match[5]);
  if (globalLevel !== undefined && globalLevel > 60) return undefined;
  return {
    grandpa: match[1] === '1',
    sniper: match[2] === '1',
    pyromaniac: match[3] === '1',
    salesman: match[4] === '1',
    ...(globalLevel !== undefined ? { globalLevel } : {}),
  };
}
