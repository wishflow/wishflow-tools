import {
  nevada01AmbientMusic,
  nevada01BattleMusicForWave,
  nevada01BattleMusicLoops,
} from './nevada-01-music';

/** Reno uses Nevada's shared ambience and battle-track cycle. */
export const nevada03AmbientMusic = nevada01AmbientMusic;
export const nevada03BattleMusicLoops = nevada01BattleMusicLoops;
export type Nevada03MusicTrack = typeof nevada03AmbientMusic | typeof nevada03BattleMusicLoops[number];

export function nevada03BattleMusicForWave(waveIndex: number): Nevada03MusicTrack {
  return nevada01BattleMusicForWave(waveIndex);
}
