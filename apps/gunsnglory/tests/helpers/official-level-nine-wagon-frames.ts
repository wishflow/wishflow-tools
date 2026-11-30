import { createGame, type GameView, type ScenarioContent } from '../../src/game';
import { inspectOfficialWagonRouteCoverage } from './official-wagon-route-coverage';

const CAPTURED_FRAMES = new Set([109, 116, 124]);

type Enemy = GameView['enemies'][number];

function groupedWagonPairs(view: GameView): { horse: Enemy; wagon: Enemy }[] {
  const groups = new Map<string, Enemy[]>();
  for (const enemy of view.enemies) {
    if (!enemy.groupId) continue;
    const group = groups.get(enemy.groupId) ?? [];
    group.push(enemy);
    groups.set(enemy.groupId, group);
  }

  return [...groups.values()].flatMap((group) => {
    const horse = group.find(({ type }) => type === 8);
    const wagon = group.find(({ type }) => type === 4);
    return horse && wagon ? [{ horse, wagon }] : [];
  });
}

function isolateOfficialWagonRequest(routeCase: ReturnType<typeof inspectOfficialWagonRouteCoverage>['branchCases'][number]): ScenarioContent {
  const source = structuredClone(routeCase.scenario);
  const { waveNumber, spawnPointId, requestIndex } = routeCase;
  source.units = source.units.filter(({ type }) => type === 'gambler');
  source.campaignUnitPool = undefined;

  return {
    ...source,
    id: `${source.id}-wagon-visual-probe`,
    campaignWaves: source.campaignWaves!.map((wave) => wave.number !== waveNumber
      ? {
        ...wave,
        delayMs: 0,
        spawnPools: wave.spawnPools.map((pool) => ({
          ...pool,
          intervalMs: 0,
          requests: pool.requests.map(() => 0),
        })),
      }
      : {
        ...wave,
        delayMs: 0,
        spawnPools: wave.spawnPools
          .filter((pool) => pool.spawnPointId === spawnPointId)
          .map((pool) => ({
            ...pool,
            intervalMs: 0,
            requests: pool.requests.map((count, index) => index === requestIndex ? count : 0),
          })),
      }),
    campaignBonusCratePool: undefined,
  };
}

export interface OfficialLevelNineWagonFrames {
  scenarioId: string;
  groupId: string;
  horseTurnFrame: number;
  wagonTurnFrame: number;
  views: ReadonlyMap<number, GameView>;
}

/**
 * Captures one official no-Fort route sample around its north/south branch.
 * It keeps the official Level 9 map and request but isolates that request from
 * other waves and defenses so the vehicle reaches the branch in a short trace.
 */
export async function captureOfficialLevelNineWagonFrames(): Promise<OfficialLevelNineWagonFrames> {
  const routeCase = inspectOfficialWagonRouteCoverage().branchCases.find((candidate) => (
    candidate.globalLevel === 9 && candidate.wagonType === 'covered-wagon'
  ));
  if (!routeCase) throw new Error('No official Level 9 covered-wagon branch request was found');

  const scenario = isolateOfficialWagonRequest(routeCase);
  if ((scenario.map.decorations ?? []).some(({ asset }) => asset === 'b_3x2_fort')) {
    throw new Error('The selected Level 9 visual sample must not have Fort foreground occlusion');
  }
  const session = await createGame({ scenarios: { [scenario.id]: scenario } }).open({
    scenarioId: scenario.id,
    mode: 'formal',
    randomSeed: 1,
    difficulty: 'easy',
  });

  try {
    const previousDirections = new Map<string, { horse: Enemy['direction']; wagon: Enemy['direction'] }>();
    const views = new Map<number, GameView>();
    let groupId: string | undefined;
    let horseTurnFrame = -1;
    let wagonTurnFrame = -1;
    let view = session.observe();

    for (let frame = 0; frame < 200; frame += 1) {
      view = session.advance({ deltaMs: 100 });
      if (CAPTURED_FRAMES.has(view.frame)) views.set(view.frame, view);
      for (const pair of groupedWagonPairs(view)) {
        const currentGroupId = pair.horse.groupId;
        if (!currentGroupId) continue;
        const previous = previousDirections.get(currentGroupId);
        if (groupId === undefined && previous?.horse === 'west' && pair.horse.direction === 'south') {
          groupId = currentGroupId;
          horseTurnFrame = view.frame;
        }
        if (currentGroupId === groupId && previous?.wagon === 'west' && pair.wagon.direction === 'south') {
          wagonTurnFrame = view.frame;
        }
        previousDirections.set(currentGroupId, { horse: pair.horse.direction, wagon: pair.wagon.direction });
      }
    }

    if (!groupId || horseTurnFrame !== 109 || wagonTurnFrame !== 124 || views.size !== CAPTURED_FRAMES.size) {
      throw new Error('The official Level 9 seed-1 route did not produce its expected branch frames');
    }
    return { scenarioId: scenario.id, groupId, horseTurnFrame, wagonTurnFrame, views };
  } finally {
    session.close();
  }
}
