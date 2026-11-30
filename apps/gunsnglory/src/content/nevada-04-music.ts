export const nevada04AmbientMusic = 'music_atmo_nevada' as const;

/** Nevada.java battleLoops, selected with the APK's zero-based wave counter. */
export const nevada04BattleMusicLoops = Object.freeze([
  'music_nevada',
  'music_loop3',
  'music_loop4',
] as const);

export type Nevada04MusicTrack =
  | typeof nevada04AmbientMusic
  | typeof nevada04BattleMusicLoops[number];

export function nevada04BattleMusicForWave(waveIndex: number): Nevada04MusicTrack {
  if (!Number.isSafeInteger(waveIndex) || waveIndex < 0) {
    throw new RangeError('Hoover Valley wave index must be a non-negative safe integer');
  }
  return nevada04BattleMusicLoops[waveIndex % nevada04BattleMusicLoops.length]!;
}
