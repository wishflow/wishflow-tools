import type { ScenarioUnit } from '../game';
import { createMississippiSteamerPart } from './mississippi-steamer-parts';
import map from './nevada-04.json';

/** Reconstructs the four-piece horizontal Steamer encoded by Hoover Valley's TDM. */
export function createNevada04SteamerUnits(): ScenarioUnit[] {
  const starts = map.originalTileGrid.flatMap((row, y) => row.flatMap((code, x) => (
    code === 120 ? [{ x, y }] : []
  )));
  const tails = map.originalTileGrid.flatMap((row, y) => row.flatMap((code, x) => (
    code === 123 ? [{ x, y }] : []
  )));
  if (starts.length !== 1 || tails.length !== 1) {
    throw new Error(`Hoover Valley must contain one Steamer start and tail; found ${starts.length}/${tails.length}`);
  }

  const start = starts[0]!;
  const row = map.originalTileGrid[start.y];
  if (!row) throw new Error(`Hoover Valley Steamer row is missing at ${start.y}`);
  const movementGroupId = `nevada-04-steamer-${start.x}-${start.y}`;
  const parts: ScenarioUnit[] = [];
  let foundTail = false;

  for (let x = start.x; x < row.length; x += 1) {
    const code = row[x];
    if (code === 120) {
      parts.push(createMississippiSteamerPart(
        `${movementGroupId}-30-${x}`, movementGroupId, 30, { x, y: start.y }, 5,
      ));
      parts.push(createMississippiSteamerPart(
        `${movementGroupId}-31-${x + 1}`, movementGroupId, 31, { x: x + 1, y: start.y }, 5,
      ));
    } else if (code === 121) {
      parts.push(createMississippiSteamerPart(
        `${movementGroupId}-32-${x}`, movementGroupId, 32, { x, y: start.y }, 4,
      ));
    } else if (code === 122) {
      parts.push(createMississippiSteamerPart(
        `${movementGroupId}-32-${x}`, movementGroupId, 32, { x, y: start.y }, 5,
      ));
    } else if (code === 123) {
      parts.push(createMississippiSteamerPart(
        `${movementGroupId}-33-${x}`, movementGroupId, 33, { x, y: start.y }, 5,
      ));
      foundTail = true;
      break;
    }
  }

  if (!foundTail || tails[0]!.y !== start.y || parts.length !== 4) {
    throw new Error('Hoover Valley Steamer markers must define one contiguous four-piece horizontal group');
  }
  return parts;
}
