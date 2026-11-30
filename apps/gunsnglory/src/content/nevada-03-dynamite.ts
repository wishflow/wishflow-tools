import type { DynamiteScenarioDefinition } from '../game';
import { pairDynamiteObjects } from '../game/dynamite';
import map from './nevada-03.json';

const dynamite = pairDynamiteObjects(map.originalTileGrid, true);
if (dynamite.pairs.length !== 3) {
  throw new Error(`Reno must contain three APK Dynamite pairs; found ${dynamite.pairs.length}`);
}

/** Global Level 43 has passed the original Level 21 Dynamite availability gate. */
export const nevada03Dynamite: DynamiteScenarioDefinition = Object.freeze({
  unlocked: dynamite.unlocked,
  pairs: Object.freeze(dynamite.pairs.map((pair) => Object.freeze({
    ...pair,
    triggerCell: Object.freeze({ ...pair.triggerCell }),
    boxCell: Object.freeze({ ...pair.boxCell }),
  }))),
});
