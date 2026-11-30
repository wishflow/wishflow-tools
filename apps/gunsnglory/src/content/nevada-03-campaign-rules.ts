import type { PreviewWaveDefinition } from '../game';
import {
  mississippiBaseEnemy,
  mississippiEnemyByType,
} from './mississippi-enemy-designs';
import { nevada01PreviewWave } from './nevada-01-campaign-rules';
import { nevada03RouteDefinitions } from './nevada-03-routes';

/** Original GameDesignData row 42 for global campaign Level 43 (zero-based index 42). */
export const nevada03LevelParametersRaw = Object.freeze([
  50,
  25,
  999,
  25_000,
  3,
  30_000,
  5,
  15,
  65,
  85,
  105,
  89_000,
] as const);

/** Names only fields whose consumers are confirmed by the shared game rules. */
export const nevada03LevelParameters = Object.freeze({
  initialCash: nevada03LevelParametersRaw[0],
  initialLives: nevada03LevelParametersRaw[1],
  maxChests: nevada03LevelParametersRaw[2],
  chestIntervalMs: nevada03LevelParametersRaw[3],
  maxUpgrades: nevada03LevelParametersRaw[4],
  reservedParameter5: nevada03LevelParametersRaw[5],
  awesomeMessageUnit: nevada03LevelParametersRaw[6],
  maxChestsPlayfield: nevada03LevelParametersRaw[7],
  enemyHitPointMultiplierPercentByDifficulty: Object.freeze({
    easy: nevada03LevelParametersRaw[8],
    medium: nevada03LevelParametersRaw[9],
    hard: nevada03LevelParametersRaw[10],
  }),
  gamblerCooldownMs: nevada03LevelParametersRaw[11],
});

export const nevada03MaxUpgrades = nevada03LevelParameters.maxUpgrades;
export const nevada03CampaignAwesomeEnemyTypeThreshold = nevada03LevelParameters.awesomeMessageUnit;
export const nevada03BaseEnemy = mississippiBaseEnemy;
export const nevada03EnemyByType = mississippiEnemyByType;

const uniqueSpawns = [...new Map(nevada03RouteDefinitions.map(({ spawn }) => [
  `${spawn.cell.x},${spawn.cell.y}:${spawn.direction}`, spawn,
])).values()];
const firstRoute = nevada03RouteDefinitions[0]!;
const uniqueExits = [...new Map(nevada03RouteDefinitions.map(({ exit }) => [
  `${exit.x},${exit.y}`,
  exit,
])).values()];

/** Reno opening state with its map46 routes and the Nevada movement baseline. */
export const nevada03PreviewWave: PreviewWaveDefinition = Object.freeze({
  number: 1,
  initialLives: nevada03LevelParameters.initialLives,
  initialCash: nevada03LevelParameters.initialCash,
  enemyHitPointMultiplierPercentByDifficulty: nevada03LevelParameters.enemyHitPointMultiplierPercentByDifficulty,
  enemy: nevada03BaseEnemy,
  spawn: uniqueSpawns[0]!,
  additionalSpawns: Object.freeze(uniqueSpawns.slice(1)),
  routes: nevada03RouteDefinitions,
  baseEnemySpeed: nevada01PreviewWave.baseEnemySpeed,
  speedMultiplierMin: nevada01PreviewWave.speedMultiplierMin,
  speedMultiplierCount: nevada01PreviewWave.speedMultiplierCount,
  escapePenalty: nevada01PreviewWave.escapePenalty,
  redirects: firstRoute.redirects,
  exit: firstRoute.exit,
  additionalExits: Object.freeze(uniqueExits.slice(1)),
});

/** Nevada campaign levels expose all seven original bonus-crate reward types. */
export const nevada03BonusCratePool = Object.freeze({
  totalCount: nevada03LevelParameters.maxChests,
  intervalMs: nevada03LevelParameters.chestIntervalMs,
  simultaneousLimit: nevada03LevelParameters.maxChestsPlayfield,
  rewardTypeCount: 7,
});
