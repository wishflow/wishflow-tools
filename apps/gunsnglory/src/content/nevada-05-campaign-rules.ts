import type { PreviewWaveDefinition } from '../game';
import { mississippiBaseEnemy, mississippiCampaignAwesomeEnemyTypeThreshold, mississippiEnemyByType } from './mississippi-enemy-designs';
import { nevada01PreviewWave } from './nevada-01-campaign-rules';
import { nevada05RouteDefinitions } from './nevada-05-routes';

/** Original GameDesignData row 44 for global campaign Level 45. */
export const nevada05LevelParametersRaw = Object.freeze([
  350,
  25,
  999,
  25_000,
  3,
  30_000,
  5,
  15,
  75,
  100,
  115,
  118_000,
] as const);

/** Only fields with confirmed consumers receive semantic names. */
export const nevada05LevelParameters = Object.freeze({
  initialCash: nevada05LevelParametersRaw[0],
  initialLives: nevada05LevelParametersRaw[1],
  maxChests: nevada05LevelParametersRaw[2],
  chestIntervalMs: nevada05LevelParametersRaw[3],
  maxUpgrades: nevada05LevelParametersRaw[4],
  reservedParameter5: nevada05LevelParametersRaw[5],
  awesomeMessageUnit: nevada05LevelParametersRaw[6],
  maxChestsPlayfield: nevada05LevelParametersRaw[7],
  enemyHitPointMultiplierPercentByDifficulty: Object.freeze({
    easy: nevada05LevelParametersRaw[8],
    medium: nevada05LevelParametersRaw[9],
    hard: nevada05LevelParametersRaw[10],
  }),
  gamblerCooldownMs: nevada05LevelParametersRaw[11],
});

export const nevada05MaxUpgrades = nevada05LevelParameters.maxUpgrades;
export const nevada05CampaignAwesomeEnemyTypeThreshold = mississippiCampaignAwesomeEnemyTypeThreshold;
export const nevada05BaseEnemy = mississippiBaseEnemy;
export const nevada05EnemyByType = mississippiEnemyByType;

const uniqueSpawns = [...new Map(nevada05RouteDefinitions.map(({ spawn }) => [
  `${spawn.cell.x},${spawn.cell.y}:${spawn.direction}`,
  spawn,
])).values()];
const firstRoute = nevada05RouteDefinitions[0]!;
const uniqueExits = [...new Map(nevada05RouteDefinitions.map(({ exit }) => [
  `${exit.x},${exit.y}`,
  exit,
])).values()];

/** Level 45's initial economy and source-derived Nevada route geometry. */
export const nevada05PreviewWave: PreviewWaveDefinition = Object.freeze({
  number: 1,
  initialLives: nevada05LevelParameters.initialLives,
  initialCash: nevada05LevelParameters.initialCash,
  enemyHitPointMultiplierPercentByDifficulty: nevada05LevelParameters.enemyHitPointMultiplierPercentByDifficulty,
  enemy: nevada05BaseEnemy,
  spawn: uniqueSpawns[0]!,
  additionalSpawns: Object.freeze(uniqueSpawns.slice(1)),
  routes: nevada05RouteDefinitions,
  baseEnemySpeed: nevada01PreviewWave.baseEnemySpeed,
  speedMultiplierMin: nevada01PreviewWave.speedMultiplierMin,
  speedMultiplierCount: nevada01PreviewWave.speedMultiplierCount,
  escapePenalty: nevada01PreviewWave.escapePenalty,
  redirects: firstRoute.redirects,
  exit: firstRoute.exit,
  additionalExits: Object.freeze(uniqueExits.slice(1)),
});

/** Level 45 bonus chest limits and reward pool. */
export const nevada05BonusCratePool = Object.freeze({
  totalCount: nevada05LevelParameters.maxChests,
  intervalMs: nevada05LevelParameters.chestIntervalMs,
  simultaneousLimit: nevada05LevelParameters.maxChestsPlayfield,
  rewardTypeCount: 7,
});
