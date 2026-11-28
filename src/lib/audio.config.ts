/**
 * Background music for the invitation.
 *
 * `public/audio/mangal-sur.mp3` is an original, synthesized instrumental
 * (Raag Bhoopali · tanpura drone, bansuri-style flute, soft santoor and tabla).
 * To use a different recording, drop an owner-supplied or properly licensed
 * file into `public/audio/` and change `src`. No third-party stream is used.
 */
export const music = {
  src: '/audio/mangal-sur.mp3',
  /** Playback level (0–1). The guest hears a soft background of roughly 18%. */
  volume: 0.18,
  /** Seconds taken to fade in when the invitation opens. */
  fadeInSeconds: 3,
  /** localStorage key that remembers the guest's choice ('on' | 'off'). */
  storageKey: 'pavan-nikita-music',
} as const;
