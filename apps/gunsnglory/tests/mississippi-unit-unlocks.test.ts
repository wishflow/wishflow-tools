import assert from 'node:assert/strict';
import test from 'node:test';
import {
  completedScenarioIdsForMississippiUnitUnlockSnapshot,
  mississippiUnitUnlocked,
  mississippiUnitUnlockSnapshotFor,
  mississippiUnitUnlockSnapshotFromVersionSuffix,
  mississippiUnitUnlockVersionSuffix,
} from '../src/content/mississippi-unit-unlocks';

const availabilityCases = [
  { type: 6, name: 'Grandpa', threshold: 21, milestone: 30, key: 'grandpa' },
  { type: 5, name: 'Sniper', threshold: 31, milestone: 40, key: 'sniper' },
  { type: 35, name: 'Pyromaniac', threshold: 41, milestone: 50, key: 'pyromaniac' },
  { type: 36, name: 'Salesman', threshold: 51, milestone: 60, key: 'salesman' },
] as const;

test('stage availability thresholds and completion milestones independently unlock map units', () => {
  for (const { type, name, threshold, key } of availabilityCases) {
    const beforeThreshold = mississippiUnitUnlockSnapshotFor([], threshold - 1);
    const atThreshold = mississippiUnitUnlockSnapshotFor([], threshold);
    const milestoneOnly = { ...mississippiUnitUnlockSnapshotFor([]), [key]: true };
    const bothConditions = { ...atThreshold, [key]: true };

    assert.equal(mississippiUnitUnlocked(type, beforeThreshold), false, `${name} is locked below its threshold`);
    assert.equal(mississippiUnitUnlocked(type, atThreshold), true, `${name} unlocks at its threshold`);
    assert.equal(mississippiUnitUnlocked(type, milestoneOnly), true, `${name} unlocks by its completion milestone`);
    assert.equal(mississippiUnitUnlocked(type, bothConditions), true, `${name} remains unlocked when both conditions apply`);
  }
});

test('legacy unlock snapshots preserve milestone-only semantics and canonical completion IDs', () => {
  const legacy = mississippiUnitUnlockSnapshotFromVersionSuffix('grandpa0-sniper0-pyro0-salesman0');
  assert.deepEqual(legacy, {
    grandpa: false,
    sniper: false,
    pyromaniac: false,
    salesman: false,
  });
  assert.equal(mississippiUnitUnlocked(35, legacy!), false,
    'old content versions do not inherit the currently selected stage threshold');

  const stageOnly = mississippiUnitUnlockSnapshotFor([], 45);
  assert.deepEqual(completedScenarioIdsForMississippiUnitUnlockSnapshot(stageOnly), [],
    'a stage threshold must not be serialized as a completed milestone');
});

test('new unlock snapshots encode their selected global level and parse old suffixes unchanged', () => {
  const snapshot = {
    ...mississippiUnitUnlockSnapshotFor(['campaign-nevada-04'], 45),
  };
  const suffix = mississippiUnitUnlockVersionSuffix(snapshot);

  assert.equal(suffix, 'grandpa0-sniper0-pyro0-salesman0-level45');
  assert.deepEqual(mississippiUnitUnlockSnapshotFromVersionSuffix(suffix), snapshot);
  assert.equal(mississippiUnitUnlockVersionSuffix({
    grandpa: true,
    sniper: false,
    pyromaniac: false,
    salesman: false,
  }), 'grandpa1-sniper0-pyro0-salesman0');
  assert.equal(mississippiUnitUnlockSnapshotFromVersionSuffix('grandpa0-sniper0-pyro0-salesman0-level0'), undefined);
  assert.equal(mississippiUnitUnlockSnapshotFromVersionSuffix('grandpa0-sniper0-pyro0-salesman0-level61'), undefined);
  assert.throws(() => mississippiUnitUnlockSnapshotFor([], 0), /global level/i);
});
