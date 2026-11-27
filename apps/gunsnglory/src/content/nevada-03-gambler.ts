import type { GamblerScenarioDefinition, GamblerUnitType, ScenarioUnit } from '../game';
import { createActiveFortKaboomUnit } from './fort-kaboom-unit-designs';
import { nevada03LevelParameters } from './nevada-03-campaign-rules';
import { createActiveGunslinger, createActiveMexicanUnit, createSleepingPyromaniac, createSleepingSalesman } from './new-mexico-unit-entities';
import { nevada03UnitUnlocked } from './nevada-03-units';
import type { MississippiUnitUnlockSnapshot } from './mississippi-unit-unlocks';

export const nevada03GamblerPrizeTypes = Object.freeze([1, 2, 3, 4, 5, 6, 35, 36] as const satisfies readonly GamblerUnitType[]);
const TEMPLATE_CELL = Object.freeze({ x: 0, y: 0 });

function createGamblerPrizeTemplate(unitType: GamblerUnitType): ScenarioUnit {
  switch (unitType) {
    case 1: return createActiveGunslinger(TEMPLATE_CELL, 430);
    case 2: return createActiveMexicanUnit(TEMPLATE_CELL, 430);
    case 3: return createActiveFortKaboomUnit('cannon', TEMPLATE_CELL, 430);
    case 4: return createActiveFortKaboomUnit('indian', TEMPLATE_CELL, 430);
    case 5: return createActiveFortKaboomUnit('sniper', TEMPLATE_CELL, 430);
    case 6: return createActiveFortKaboomUnit('grandpa', TEMPLATE_CELL, 430);
    case 35: return createSleepingPyromaniac(TEMPLATE_CELL, 430);
    case 36: return createSleepingSalesman(TEMPLATE_CELL, 430);
  }
}

/** Builds the level-43 Gambler prize table from the replayed progression snapshot. */
export function createNevada03GamblerDefinition(
  unlocks: MississippiUnitUnlockSnapshot,
): GamblerScenarioDefinition {
  const unlockedPrizeUnitTypes = nevada03GamblerPrizeTypes.filter((unitType) => (
    nevada03UnitUnlocked(unitType, unlocks)
  ));
  const prizeTemplates = Object.fromEntries(unlockedPrizeUnitTypes.map((unitType) => (
    [unitType, createGamblerPrizeTemplate(unitType)]
  ))) as Partial<Readonly<Record<GamblerUnitType, ScenarioUnit>>>;

  return Object.freeze({
    unlockedPrizeUnitTypes: Object.freeze(unlockedPrizeUnitTypes),
    cooldownMs: nevada03LevelParameters.gamblerCooldownMs,
    prizeTemplates: Object.freeze(prizeTemplates),
  });
}
