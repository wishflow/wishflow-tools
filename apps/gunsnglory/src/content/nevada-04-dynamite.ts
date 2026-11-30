import { pairDynamiteObjects, type DynamiteScenarioDefinition } from '../game/dynamite';
import map from './nevada-04.json';

/** Applies the profile's existing dynamite gate to Hoover Valley's TDM marker pair. */
export function createNevada04Dynamite(unlocked: boolean): DynamiteScenarioDefinition {
  const dynamite = pairDynamiteObjects(map.originalTileGrid, unlocked);
  if (dynamite.pairs.length !== 1) {
    throw new Error(`Hoover Valley must contain one APK Dynamite pair; found ${dynamite.pairs.length}`);
  }
  return Object.freeze({
    unlocked: dynamite.unlocked,
    pairs: Object.freeze(dynamite.pairs.map((pair) => Object.freeze({
      ...pair,
      triggerCell: Object.freeze({ ...pair.triggerCell }),
      boxCell: Object.freeze({ ...pair.boxCell }),
    }))),
  });
}
