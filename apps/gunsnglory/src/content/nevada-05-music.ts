import { nevada01AmbientMusic, nevada01BattleMusicForWave, nevada01BattleMusicLoops } from './nevada-01-music';

/** Railroad Crossing uses the Nevada pack ambience. */
export const nevada05AmbientMusic = nevada01AmbientMusic;
/** The APK uses the same three-track Nevada cycle for each zero-based wave index. */
export const nevada05BattleMusicLoops = nevada01BattleMusicLoops;
export type Nevada05MusicTrack = typeof nevada05AmbientMusic | typeof nevada05BattleMusicLoops[number];

export function nevada05BattleMusicForWave(waveIndex: number): Nevada05MusicTrack {
  if (!Number.isSafeInteger(waveIndex) || waveIndex < 0) {
    throw new RangeError('Railroad Crossing wave index must be a non-negative safe integer');
  }
  return nevada01BattleMusicForWave(waveIndex);
}
