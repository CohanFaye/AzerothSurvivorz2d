import { GameScreenState } from './types';

export type MusicTrack = 'none' | 'menu' | 'battle' | 'boss';

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function resolveMusicTrack(screen: GameScreenState, bossActive: boolean): MusicTrack {
  if (screen === 'title') return 'menu';
  if (screen === 'gameover') return 'none';
  return bossActive ? 'boss' : 'battle';
}

export function getBattleIntensity(elapsedSec: number, kills: number, bossActive: boolean): number {
  if (bossActive) return 4;
  if (elapsedSec >= 240 || kills >= 320) return 3;
  if (elapsedSec >= 60 || kills >= 60) return 2;
  return 1;
}

// D minor pentatonic ascending chime degrees for Vampire Survivors-style gem combos
export const PICKUP_COMBO_MIDI = [74, 77, 79, 81, 84, 86, 89, 91];

export function getPickupComboFreq(comboIndex: number): number {
  const clamped = Math.max(0, Math.min(PICKUP_COMBO_MIDI.length - 1, Math.floor(comboIndex)));
  return midiToFreq(PICKUP_COMBO_MIDI[clamped]);
}

export interface TrackChordBar {
  root: number; // MIDI bass root
  tones: number[]; // Chord voicing MIDI notes (low-mid to mid)
  arp: number[]; // 8 or 16-step arpeggio MIDI notes
}

export interface MelodyNote {
  step: number; // 0..127 (16th-note step in 8-bar loop)
  midi: number;
  len: number; // length in 16th-note steps
  vel?: number; // 0..1
}

export interface TrackPattern {
  id: Exclude<MusicTrack, 'none'>;
  bpm: number;
  bars: number;
  stepsPerBar: number;
  totalSteps: number;
  chords: TrackChordBar[];
  melody: MelodyNote[];
  counter: MelodyNote[];
  kickSteps: number[]; // within a 16-step bar
  snareSteps: number[];
  hatSteps: number[];
  brassHitBars: number[]; // bar indices with big orchestral hits
}

// -----------------------------------------------------------------------------
// MENU TRACK: Noble Azeroth Fantasy Tavern / Stormwind Citadel (92 BPM, D minor)
// -----------------------------------------------------------------------------
const MENU_CHORDS: TrackChordBar[] = [
  // Bar 0: Dm
  { root: 38, tones: [50, 57, 62, 65], arp: [50, 57, 62, 65, 69, 65, 62, 57] },
  // Bar 1: C
  { root: 36, tones: [48, 55, 60, 64], arp: [48, 55, 60, 64, 67, 64, 60, 55] },
  // Bar 2: Bbmaj7
  { root: 34, tones: [46, 53, 57, 62], arp: [46, 53, 58, 62, 65, 62, 58, 53] },
  // Bar 3: A7sus4 -> A
  { root: 33, tones: [45, 52, 57, 61], arp: [45, 52, 57, 61, 64, 61, 57, 52] },
  // Bar 4: Dm
  { root: 38, tones: [50, 57, 62, 65], arp: [50, 57, 62, 65, 69, 74, 69, 65] },
  // Bar 5: F
  { root: 41, tones: [53, 57, 60, 65], arp: [53, 57, 60, 65, 69, 65, 60, 57] },
  // Bar 6: Gm
  { root: 43, tones: [50, 55, 58, 62], arp: [50, 55, 58, 62, 67, 62, 58, 55] },
  // Bar 7: A7
  { root: 33, tones: [45, 52, 57, 61], arp: [45, 52, 55, 61, 64, 61, 57, 52] },
];

const MENU_MELODY: MelodyNote[] = [
  // Bar 0 (Dm)
  { step: 0, midi: 69, len: 6, vel: 0.9 },
  { step: 6, midi: 74, len: 4, vel: 0.85 },
  { step: 10, midi: 72, len: 2, vel: 0.75 },
  { step: 12, midi: 69, len: 4, vel: 0.8 },
  // Bar 1 (C)
  { step: 16, midi: 67, len: 8, vel: 0.85 },
  { step: 24, midi: 64, len: 4, vel: 0.75 },
  { step: 28, midi: 67, len: 4, vel: 0.8 },
  // Bar 2 (Bb)
  { step: 32, midi: 69, len: 4, vel: 0.85 },
  { step: 36, midi: 65, len: 4, vel: 0.8 },
  { step: 40, midi: 62, len: 8, vel: 0.85 },
  // Bar 3 (A)
  { step: 48, midi: 64, len: 10, vel: 0.88 },
  { step: 58, midi: 61, len: 2, vel: 0.7 },
  { step: 60, midi: 64, len: 4, vel: 0.78 },
  // Bar 4 (Dm)
  { step: 64, midi: 74, len: 6, vel: 0.95 },
  { step: 70, midi: 77, len: 4, vel: 0.92 },
  { step: 74, midi: 76, len: 2, vel: 0.82 },
  { step: 76, midi: 74, len: 4, vel: 0.88 },
  // Bar 5 (F)
  { step: 80, midi: 72, len: 6, vel: 0.9 },
  { step: 86, midi: 69, len: 4, vel: 0.85 },
  { step: 90, midi: 72, len: 6, vel: 0.88 },
  // Bar 6 (Gm)
  { step: 96, midi: 70, len: 6, vel: 0.9 },
  { step: 102, midi: 67, len: 4, vel: 0.82 },
  { step: 106, midi: 69, len: 2, vel: 0.76 },
  { step: 108, midi: 70, len: 4, vel: 0.82 },
  // Bar 7 (A7)
  { step: 112, midi: 69, len: 6, vel: 0.9 },
  { step: 118, midi: 67, len: 4, vel: 0.8 },
  { step: 122, midi: 64, len: 6, vel: 0.82 },
];

export const MENU_TRACK: TrackPattern = {
  id: 'menu',
  bpm: 92,
  bars: 8,
  stepsPerBar: 16,
  totalSteps: 128,
  chords: MENU_CHORDS,
  melody: MENU_MELODY,
  counter: [
    { step: 0, midi: 57, len: 16, vel: 0.55 },
    { step: 16, midi: 55, len: 16, vel: 0.55 },
    { step: 32, midi: 53, len: 16, vel: 0.55 },
    { step: 48, midi: 52, len: 16, vel: 0.55 },
    { step: 64, midi: 62, len: 16, vel: 0.6 },
    { step: 80, midi: 60, len: 16, vel: 0.6 },
    { step: 96, midi: 58, len: 16, vel: 0.6 },
    { step: 112, midi: 57, len: 8, vel: 0.55 },
    { step: 120, midi: 55, len: 8, vel: 0.55 },
  ],
  kickSteps: [0, 8],
  snareSteps: [],
  hatSteps: [4, 12],
  brassHitBars: [0, 4],
};

// -----------------------------------------------------------------------------
// BATTLE TRACK: Vampire Survivors Gothic Pulse x WoW Anthem (134 BPM, D minor)
// -----------------------------------------------------------------------------
const BATTLE_CHORDS: TrackChordBar[] = [
  // Bar 0: Dm
  { root: 38, tones: [50, 57, 62, 65], arp: [62, 65, 69, 74, 69, 65, 62, 69, 62, 65, 69, 77, 74, 69, 65, 62] },
  // Bar 1: Bb
  { root: 34, tones: [46, 53, 58, 62], arp: [58, 62, 65, 70, 65, 62, 58, 65, 58, 62, 65, 74, 70, 65, 62, 58] },
  // Bar 2: C
  { root: 36, tones: [48, 55, 60, 64], arp: [60, 64, 67, 72, 67, 64, 60, 67, 60, 64, 67, 76, 72, 67, 64, 60] },
  // Bar 3: A (harmonic minor tension!)
  { root: 33, tones: [45, 52, 57, 61], arp: [57, 61, 64, 69, 64, 61, 57, 64, 61, 64, 67, 73, 69, 64, 61, 57] },
  // Bar 4: Dm
  { root: 38, tones: [50, 57, 62, 65], arp: [62, 65, 69, 74, 77, 74, 69, 65, 62, 65, 69, 74, 81, 77, 74, 69] },
  // Bar 5: Gm
  { root: 43, tones: [50, 55, 58, 62], arp: [55, 58, 62, 67, 70, 67, 62, 58, 55, 58, 62, 67, 74, 70, 67, 62] },
  // Bar 6: Bb
  { root: 34, tones: [46, 53, 58, 62], arp: [58, 62, 65, 70, 74, 70, 65, 62, 58, 62, 65, 70, 77, 74, 70, 65] },
  // Bar 7: A7
  { root: 33, tones: [45, 52, 55, 61], arp: [61, 64, 67, 73, 76, 73, 67, 64, 69, 67, 64, 61, 57, 61, 64, 69] },
];

const BATTLE_MELODY: MelodyNote[] = [
  // Bar 0 (Dm) — heroic stabbing motif
  { step: 0, midi: 74, len: 3, vel: 1.0 },
  { step: 3, midi: 74, len: 1, vel: 0.72 },
  { step: 4, midi: 77, len: 4, vel: 0.96 },
  { step: 8, midi: 76, len: 2, vel: 0.88 },
  { step: 10, midi: 74, len: 2, vel: 0.86 },
  { step: 12, midi: 72, len: 4, vel: 0.9 },
  // Bar 1 (Bb)
  { step: 16, midi: 70, len: 4, vel: 0.95 },
  { step: 20, midi: 74, len: 4, vel: 0.92 },
  { step: 24, midi: 72, len: 2, vel: 0.85 },
  { step: 26, midi: 70, len: 2, vel: 0.84 },
  { step: 28, midi: 69, len: 4, vel: 0.88 },
  // Bar 2 (C)
  { step: 32, midi: 72, len: 3, vel: 0.95 },
  { step: 35, midi: 72, len: 1, vel: 0.75 },
  { step: 36, midi: 76, len: 4, vel: 0.98 },
  { step: 40, midi: 74, len: 2, vel: 0.88 },
  { step: 42, midi: 72, len: 2, vel: 0.85 },
  { step: 44, midi: 69, len: 4, vel: 0.88 },
  // Bar 3 (A7) — soaring baroque turn
  { step: 48, midi: 73, len: 6, vel: 1.0 },
  { step: 54, midi: 76, len: 2, vel: 0.9 },
  { step: 56, midi: 73, len: 2, vel: 0.85 },
  { step: 58, midi: 69, len: 2, vel: 0.82 },
  { step: 60, midi: 73, len: 2, vel: 0.88 },
  { step: 62, midi: 76, len: 2, vel: 0.92 },
  // Bar 4 (Dm) — octave leap climax!
  { step: 64, midi: 81, len: 4, vel: 1.0 },
  { step: 68, midi: 79, len: 2, vel: 0.9 },
  { step: 70, midi: 77, len: 2, vel: 0.9 },
  { step: 72, midi: 74, len: 4, vel: 0.95 },
  { step: 76, midi: 77, len: 2, vel: 0.9 },
  { step: 78, midi: 79, len: 2, vel: 0.92 },
  // Bar 5 (Gm)
  { step: 80, midi: 79, len: 4, vel: 0.96 },
  { step: 84, midi: 77, len: 2, vel: 0.88 },
  { step: 86, midi: 74, len: 2, vel: 0.88 },
  { step: 88, midi: 70, len: 4, vel: 0.92 },
  { step: 92, midi: 74, len: 4, vel: 0.9 },
  // Bar 6 (Bb)
  { step: 96, midi: 74, len: 3, vel: 0.96 },
  { step: 99, midi: 77, len: 3, vel: 0.94 },
  { step: 102, midi: 82, len: 4, vel: 1.0 },
  { step: 106, midi: 81, len: 2, vel: 0.88 },
  { step: 108, midi: 79, len: 2, vel: 0.86 },
  { step: 110, midi: 77, len: 2, vel: 0.84 },
  // Bar 7 (A7) — dramatic turnaround back to Dm
  { step: 112, midi: 76, len: 4, vel: 0.98 },
  { step: 116, midi: 73, len: 2, vel: 0.88 },
  { step: 118, midi: 69, len: 2, vel: 0.84 },
  { step: 120, midi: 73, len: 2, vel: 0.9 },
  { step: 122, midi: 76, len: 2, vel: 0.92 },
  { step: 124, midi: 79, len: 2, vel: 0.96 },
  { step: 126, midi: 76, len: 2, vel: 0.9 },
];

export const BATTLE_TRACK: TrackPattern = {
  id: 'battle',
  bpm: 134,
  bars: 8,
  stepsPerBar: 16,
  totalSteps: 128,
  chords: BATTLE_CHORDS,
  melody: BATTLE_MELODY,
  counter: [
    { step: 0, midi: 62, len: 8, vel: 0.72 },
    { step: 8, midi: 65, len: 8, vel: 0.72 },
    { step: 16, midi: 58, len: 8, vel: 0.72 },
    { step: 24, midi: 62, len: 8, vel: 0.72 },
    { step: 32, midi: 60, len: 8, vel: 0.72 },
    { step: 40, midi: 64, len: 8, vel: 0.72 },
    { step: 48, midi: 61, len: 12, vel: 0.76 },
    { step: 60, midi: 64, len: 4, vel: 0.76 },
    { step: 64, midi: 69, len: 8, vel: 0.78 },
    { step: 72, midi: 65, len: 8, vel: 0.76 },
    { step: 80, midi: 67, len: 8, vel: 0.78 },
    { step: 88, midi: 62, len: 8, vel: 0.76 },
    { step: 96, midi: 65, len: 8, vel: 0.78 },
    { step: 104, midi: 70, len: 8, vel: 0.8 },
    { step: 112, midi: 69, len: 8, vel: 0.8 },
    { step: 120, midi: 64, len: 8, vel: 0.78 },
  ],
  kickSteps: [0, 4, 6, 8, 12, 14],
  snareSteps: [4, 12],
  hatSteps: [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15],
  brassHitBars: [0, 2, 4, 6, 7],
};

// -----------------------------------------------------------------------------
// BOSS TRACK: Raid Boss Gothic Fury (150 BPM, E Phrygian / Harmonic Tension)
// -----------------------------------------------------------------------------
const BOSS_CHORDS: TrackChordBar[] = [
  // Bar 0: Em
  { root: 40, tones: [47, 52, 55, 59], arp: [64, 67, 71, 76, 71, 67, 64, 71, 64, 67, 71, 79, 76, 71, 67, 64] },
  // Bar 1: F (Phrygian menace!)
  { root: 41, tones: [48, 53, 57, 60], arp: [65, 69, 72, 77, 72, 69, 65, 72, 65, 69, 72, 81, 77, 72, 69, 65] },
  // Bar 2: Em
  { root: 40, tones: [47, 52, 55, 59], arp: [76, 71, 67, 64, 79, 76, 71, 67, 83, 79, 76, 71, 76, 71, 67, 64] },
  // Bar 3: B7 (dim/harmonic pull)
  { root: 35, tones: [47, 51, 54, 59], arp: [59, 63, 66, 71, 75, 71, 66, 63, 59, 63, 66, 71, 78, 75, 71, 66] },
  // Bar 4: C
  { root: 36, tones: [48, 55, 60, 64], arp: [60, 64, 67, 72, 76, 72, 67, 64, 60, 64, 67, 72, 79, 76, 72, 67] },
  // Bar 5: D -> F tension
  { root: 38, tones: [50, 57, 62, 65], arp: [62, 65, 69, 74, 77, 74, 69, 65, 65, 69, 72, 77, 81, 77, 72, 69] },
  // Bar 6: G#dim / B
  { root: 44, tones: [47, 51, 56, 59], arp: [63, 66, 71, 75, 78, 75, 71, 66, 64, 67, 71, 76, 79, 76, 71, 67] },
  // Bar 7: B7 Fury Fill
  { root: 35, tones: [47, 51, 57, 59], arp: [71, 75, 78, 83, 78, 75, 71, 66, 71, 66, 63, 59, 63, 66, 71, 75] },
];

const BOSS_MELODY: MelodyNote[] = [
  // Bar 0 (Em)
  { step: 0, midi: 76, len: 2, vel: 1.0 },
  { step: 2, midi: 76, len: 2, vel: 0.9 },
  { step: 4, midi: 79, len: 4, vel: 1.0 },
  { step: 8, midi: 78, len: 2, vel: 0.92 },
  { step: 10, midi: 76, len: 2, vel: 0.9 },
  { step: 12, midi: 71, len: 4, vel: 0.96 },
  // Bar 1 (F)
  { step: 16, midi: 77, len: 4, vel: 1.0 },
  { step: 20, midi: 76, len: 2, vel: 0.9 },
  { step: 22, midi: 72, len: 2, vel: 0.88 },
  { step: 24, midi: 77, len: 2, vel: 0.95 },
  { step: 26, midi: 81, len: 6, vel: 1.0 },
  // Bar 2 (Em)
  { step: 32, midi: 79, len: 2, vel: 0.95 },
  { step: 34, midi: 76, len: 2, vel: 0.92 },
  { step: 36, midi: 71, len: 4, vel: 0.96 },
  { step: 40, midi: 76, len: 2, vel: 0.92 },
  { step: 42, midi: 79, len: 2, vel: 0.95 },
  { step: 44, midi: 83, len: 4, vel: 1.0 },
  // Bar 3 (B7)
  { step: 48, midi: 83, len: 3, vel: 1.0 },
  { step: 51, midi: 81, len: 1, vel: 0.88 },
  { step: 52, midi: 78, len: 4, vel: 0.98 },
  { step: 56, midi: 75, len: 2, vel: 0.92 },
  { step: 58, midi: 78, len: 2, vel: 0.94 },
  { step: 60, midi: 83, len: 4, vel: 1.0 },
  // Bar 4 (C)
  { step: 64, midi: 84, len: 4, vel: 1.0 },
  { step: 68, midi: 79, len: 2, vel: 0.92 },
  { step: 70, midi: 76, len: 2, vel: 0.9 },
  { step: 72, midi: 79, len: 4, vel: 0.96 },
  { step: 76, midi: 84, len: 4, vel: 1.0 },
  // Bar 5 (Dm/F)
  { step: 80, midi: 86, len: 4, vel: 1.0 },
  { step: 84, midi: 81, len: 2, vel: 0.92 },
  { step: 86, midi: 77, len: 2, vel: 0.9 },
  { step: 88, midi: 81, len: 4, vel: 0.98 },
  { step: 92, midi: 84, len: 4, vel: 1.0 },
  // Bar 6 (B/Em)
  { step: 96, midi: 83, len: 2, vel: 0.98 },
  { step: 98, midi: 80, len: 2, vel: 0.92 },
  { step: 100, midi: 76, len: 4, vel: 0.96 },
  { step: 104, midi: 79, len: 2, vel: 0.95 },
  { step: 106, midi: 83, len: 2, vel: 0.98 },
  { step: 108, midi: 87, len: 4, vel: 1.0 },
  // Bar 7 (B7)
  { step: 112, midi: 83, len: 4, vel: 1.0 },
  { step: 116, midi: 78, len: 2, vel: 0.92 },
  { step: 118, midi: 75, len: 2, vel: 0.9 },
  { step: 120, midi: 78, len: 2, vel: 0.95 },
  { step: 122, midi: 81, len: 2, vel: 0.98 },
  { step: 124, midi: 83, len: 4, vel: 1.0 },
];

export const BOSS_TRACK: TrackPattern = {
  id: 'boss',
  bpm: 150,
  bars: 8,
  stepsPerBar: 16,
  totalSteps: 128,
  chords: BOSS_CHORDS,
  melody: BOSS_MELODY,
  counter: [
    { step: 0, midi: 59, len: 16, vel: 0.8 },
    { step: 16, midi: 60, len: 16, vel: 0.82 },
    { step: 32, midi: 64, len: 16, vel: 0.84 },
    { step: 48, midi: 63, len: 16, vel: 0.85 },
    { step: 64, midi: 64, len: 16, vel: 0.84 },
    { step: 80, midi: 65, len: 16, vel: 0.86 },
    { step: 96, midi: 63, len: 16, vel: 0.86 },
    { step: 112, midi: 66, len: 8, vel: 0.88 },
    { step: 120, midi: 63, len: 8, vel: 0.88 },
  ],
  kickSteps: [0, 2, 4, 6, 8, 9, 10, 12, 14, 15],
  snareSteps: [4, 12, 14],
  hatSteps: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
  brassHitBars: [0, 1, 2, 3, 4, 5, 6, 7],
};

export function getTrackPattern(track: Exclude<MusicTrack, 'none'>): TrackPattern {
  if (track === 'menu') return MENU_TRACK;
  if (track === 'boss') return BOSS_TRACK;
  return BATTLE_TRACK;
}
