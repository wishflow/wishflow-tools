import type { WaveRouteDefinition } from '../game';
import map from './nevada-05.json';
import { createMississippiRouteDefinitions } from './mississippi-map-routes';

/** Railroad Crossing routes expanded from APK map48 action markers. */
export const nevada05RouteDefinitions: readonly WaveRouteDefinition[] = createMississippiRouteDefinitions(map);

const spawnActionIds = map.originalTileGrid.flatMap((row) => row
  .filter((code) => code >= 40 && code <= 46)
  .map((code) => code - 40));

/** Maps each APK spawn action to its row-major web spawn-point ID. */
export const nevada05SpawnPointIdByActionId: Readonly<Record<number, number>> = Object.freeze(
  Object.fromEntries(spawnActionIds.map((actionId, spawnPointId) => [actionId, spawnPointId])),
);
