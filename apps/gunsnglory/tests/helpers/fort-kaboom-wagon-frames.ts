import { fortKaboomLevelThreeContent } from '../../src/content/official-campaign';
import { createGame, type GameView } from '../../src/game';

const FINE_UNITS_PER_CELL = 7_680;
const CAPTURED_FRAMES = new Set([643, 651, 658]);

type Enemy = GameView['enemies'][number];

function cell(enemy: Enemy): { x: number; y: number } {
  return {
    x: Math.trunc(enemy.positionFine.x / FINE_UNITS_PER_CELL),
    y: Math.trunc(enemy.positionFine.y / FINE_UNITS_PER_CELL),
  };
}

function groupedWagonPairs(view: GameView): { horse: Enemy; wagon: Enemy }[] {
  const groups = new Map<string, Enemy[]>();
  for (const enemy of view.enemies) {
    if (!enemy.groupId) continue;
    const group = groups.get(enemy.groupId) ?? [];
    group.push(enemy);
    groups.set(enemy.groupId, group);
  }

  return [...groups.values()].flatMap((group) => {
    const horse = group.find((enemy) => enemy.type === 8);
    const wagon = group.find((enemy) => enemy.type === 4);
    return horse && wagon ? [{ horse, wagon }] : [];
  });
}

export interface FortKaboomWagonFrames {
  groupId: string;
  horseTurnFrame: number;
  wagonTurnFrame: number;
  followerSequence: readonly { delay: number; horse: Enemy; wagon: Enemy }[];
  views: ReadonlyMap<number, GameView>;
}

/**
 * Captures the official Level 3 medium campaign trajectory for seed 6 without
 * changing its content, wave requests, starting lives, or random consumption.
 */
export async function captureFortKaboomSeedSixWagonFrames(): Promise<FortKaboomWagonFrames> {
  const scenario = fortKaboomLevelThreeContent;
  const session = await createGame({ scenarios: { [scenario.id]: scenario } }).open({
    scenarioId: scenario.id,
    mode: 'formal',
    randomSeed: 6,
    difficulty: 'medium',
  });

  try {
    const previousHorseDirections = new Map<string, Enemy['direction']>();
    const views = new Map<number, GameView>();
    let groupId: string | undefined;
    let horseTurnFrame = -1;
    let view = session.observe();

    for (let frame = 0; frame < 1_000 && groupId === undefined; frame += 1) {
      view = session.advance({ deltaMs: 100 });
      if (CAPTURED_FRAMES.has(view.frame)) views.set(view.frame, view);

      for (const pair of groupedWagonPairs(view)) {
        const pairGroupId = pair.horse.groupId;
        if (!pairGroupId) continue;
        const previousDirection = previousHorseDirections.get(pairGroupId);
        previousHorseDirections.set(pairGroupId, pair.horse.direction);
        const horseCell = cell(pair.horse);
        if (previousDirection !== 'east' || pair.horse.direction !== 'north'
          || horseCell.x !== 9 || horseCell.y !== 3
          || pair.horse.positionFine.x !== 9.5 * FINE_UNITS_PER_CELL) continue;

        groupId = pairGroupId;
        horseTurnFrame = frame;
        break;
      }
    }

    if (!groupId) throw new Error('Seed 6 did not produce the official Fort Kaboom convoy at its north/east redirect');

    const followerSequence: { delay: number; horse: Enemy; wagon: Enemy }[] = [];
    let wagonTurnFrame = -1;
    for (let delay = 1; delay <= 20; delay += 1) {
      view = session.advance({ deltaMs: 100 });
      if (CAPTURED_FRAMES.has(view.frame)) views.set(view.frame, view);
      const pair = groupedWagonPairs(view).find(({ horse }) => horse.groupId === groupId);
      if (!pair) throw new Error('The official convoy disappeared before the wagon reached its redirect');
      followerSequence.push({ delay, horse: pair.horse, wagon: pair.wagon });
      if (pair.wagon.direction === 'north') {
        wagonTurnFrame = horseTurnFrame + delay;
        break;
      }
    }

    if (wagonTurnFrame < 0 || views.size !== CAPTURED_FRAMES.size) {
      throw new Error('The official seed-6 trajectory did not produce all expected horse/wagon capture frames');
    }
    for (const captured of views.values()) {
      if (captured.wave?.phase !== 'active' || captured.wave.lives !== 50) {
        throw new Error(`Expected an active official Fort wave with 50 lives at frame ${captured.frame}`);
      }
    }

    return { groupId, horseTurnFrame, wagonTurnFrame, followerSequence, views };
  } finally {
    session.close();
  }
}
