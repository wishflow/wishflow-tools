import type { PreviewWaveDefinition } from '../game';
import {
  mississippiBaseEnemy,
  mississippiEnemyByType,
} from './mississippi-enemy-designs';
import { nevada01PreviewWave } from './nevada-01-campaign-rules';
import { nevada04RouteDefinitions } from './nevada-04-routes';

/** Original GameDesignData index 43, used by global campaign Level 44. */
export const nevada04LevelParametersRaw = Object.freeze([
  130,
  25,
  999,
  25_000,
  3,
  30_000,
  5,
  15,
  75,
  100,
  150,
  119_000,
] as const);

/** Only fields with confirmed consumers receive semantic names. */
export const nevada04LevelParameters = Object.freeze({
  initialCash: nevada04LevelParametersRaw[0],
  initialLives: nevada04LevelParametersRaw[1],
  maxChests: nevada04LevelParametersRaw[2],
  chestIntervalMs: nevada04LevelParametersRaw[3],
  maxUpgrades: nevada04LevelParametersRaw[4],
  reservedParameter5: nevada04LevelParametersRaw[5],
  awesomeMessageUnit: nevada04LevelParametersRaw[6],
  maxChestsPlayfield: nevada04LevelParametersRaw[7],
  enemyHitPointMultiplierPercentByDifficulty: Object.freeze({
    easy: nevada04LevelParametersRaw[8],
    medium: nevada04LevelParametersRaw[9],
    hard: nevada04LevelParametersRaw[10],
  }),
  gamblerCooldownMs: nevada04LevelParametersRaw[11],
});

export const nevada04MaxUpgrades = nevada04LevelParameters.maxUpgrades;
export const nevada04CampaignAwesomeEnemyTypeThreshold = nevada04LevelParameters.awesomeMessageUnit;
export const nevada04BaseEnemy = mississippiBaseEnemy;
export const nevada04EnemyByType = mississippiEnemyByType;

const uniqueSpawns = [...new Map(nevada04RouteDefinitions.map(({ spawn }) => [
  `${spawn.cell.x},${spawn.cell.y}:${spawn.direction}`, spawn,
])).values()];
const firstRoute = nevada04RouteDefinitions[0]!;
const uniqueExits = [...new Map(nevada04RouteDefinitions.map(({ exit }) => [
  `${exit.x},${exit.y}`,
  exit,
])).values()];

/** Hoover Valley opening state with the Nevada movement and exit baseline. */
export const nevada04PreviewWave: PreviewWaveDefinition = Object.freeze({
  number: 1,
  initialLives: nevada04LevelParameters.initialLives,
  initialCash: nevada04LevelParameters.initialCash,
  enemyHitPointMultiplierPercentByDifficulty: nevada04LevelParameters.enemyHitPointMultiplierPercentByDifficulty,
  enemy: nevada04BaseEnemy,
  spawn: uniqueSpawns[0]!,
  additionalSpawns: Object.freeze(uniqueSpawns.slice(1)),
  routes: nevada04RouteDefinitions,
  baseEnemySpeed: nevada01PreviewWave.baseEnemySpeed,
  speedMultiplierMin: nevada01PreviewWave.speedMultiplierMin,
  speedMultiplierCount: nevada01PreviewWave.speedMultiplierCount,
  escapePenalty: nevada01PreviewWave.escapePenalty,
  redirects: firstRoute.redirects,
  exit: firstRoute.exit,
  additionalExits: Object.freeze(uniqueExits.slice(1)),
});

/** Level 44's bonus-chest settings, including the original reward-type pool. */
export const nevada04BonusCratePool = Object.freeze({
  totalCount: nevada04LevelParameters.maxChests,
  intervalMs: nevada04LevelParameters.chestIntervalMs,
  simultaneousLimit: nevada04LevelParameters.maxChestsPlayfield,
  rewardTypeCount: 7,
});
