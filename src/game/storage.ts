import { ALL_LOCATIONS, META_KEY, WOW_CLASSES, WOW_RACES } from './data';
import {
  applyBetaUnlocks,
  BETA_UNLOCK_ALL,
  clampLevel,
  createDefaultMeta,
  isBetaUnlockedSave,
  loadMetaFromRaw,
} from './rules';
import { DungeonDifficulty, MetaState, UpgradeChoice } from './types';

export const META_BACKUP_KEY = `${META_KEY}_backup`;
export const RUN_KEY = 'azeroth_survivors_run_v1';
export const PREFS_KEY = 'azeroth_survivors_prefs_v1';
export const BETA_RELOCK_KEY = 'azeroth_survivors_beta_relock_v1';

export interface SavedRunSnapshot {
  version: 1;
  savedAt: number;
  raceId: string;
  classId: string;
  zoneId: string;
  dungeonDifficulty?: DungeonDifficulty;
  time: number;
  zoneDuration: number;
  bossSpawned: boolean;
  bossDefeated: boolean;
  zoneUnlockedNext: boolean;
  level: number;
  xp: number;
  xpToNext: number;
  kills: number;
  nextTalentKillThreshold: number;
  nextChestKillThreshold?: number;
  chests?: { x: number; y: number }[];
  runGold: number;
  runTalentPoints?: number;
  goldRemainder: number;
  hp: number;
  maxHp: number;
  x: number;
  y: number;
  facing: number;
  spellLevels: Record<string, number>;
  upgradeStacks: Record<string, number>;
  pendingLevelUps: number;
  upgradeChoices: UpgradeChoice[];
}

export interface ExportedSaveBundle {
  app: 'azeroth-survivors';
  version: 1;
  exportedAt: number;
  meta: MetaState;
  savedRun: SavedRunSnapshot | null;
}

const VALID_CLASS_IDS = new Set(WOW_CLASSES.map((c) => c.id));
const VALID_RACE_IDS = new Set(WOW_RACES.map((r) => r.id));
const VALID_ZONE_IDS = new Set(ALL_LOCATIONS.map((z) => z.id));

function isFiniteNum(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

export function sanitizeSavedRun(raw: unknown): SavedRunSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<SavedRunSnapshot>;
  if (
    typeof obj.classId !== 'string' ||
    !VALID_CLASS_IDS.has(obj.classId) ||
    typeof obj.raceId !== 'string' ||
    !VALID_RACE_IDS.has(obj.raceId) ||
    typeof obj.zoneId !== 'string' ||
    !VALID_ZONE_IDS.has(obj.zoneId)
  ) {
    return null;
  }

  const cls = WOW_CLASSES.find((c) => c.id === obj.classId);
  if (!cls) return null;
  const validSpells = new Set(cls.spells.map((s) => s.id));
  const spellLevels: Record<string, number> = { [cls.spells[0].id]: 1 };
  if (obj.spellLevels && typeof obj.spellLevels === 'object') {
    for (const [id, lv] of Object.entries(obj.spellLevels)) {
      if (validSpells.has(id) && isFiniteNum(lv) && lv >= 1) {
        spellLevels[id] = Math.max(spellLevels[id] || 0, Math.floor(lv));
      }
    }
  }

  const upgradeStacks: Record<string, number> = {};
  if (obj.upgradeStacks && typeof obj.upgradeStacks === 'object') {
    for (const [id, count] of Object.entries(obj.upgradeStacks)) {
      if (isFiniteNum(count) && count > 0) {
        upgradeStacks[id] = Math.floor(count);
      }
    }
  }

  const maxHp = isFiniteNum(obj.maxHp) ? Math.max(1, obj.maxHp) : 80;
  const hp = isFiniteNum(obj.hp) ? Math.max(1, Math.min(maxHp, obj.hp)) : maxHp;
  const zoneDuration = isFiniteNum(obj.zoneDuration) ? Math.max(60, obj.zoneDuration) : 600;
  const time = isFiniteNum(obj.time) ? Math.max(0, obj.time) : 0;
  const level = isFiniteNum(obj.level) ? clampLevel(obj.level) : 1;
  const kills = isFiniteNum(obj.kills) ? Math.max(0, Math.floor(obj.kills)) : 0;
  const defaultNextTp = Math.max(500, (Math.floor(kills / 500) + 1) * 500);
  const defaultNextChest = Math.max(100, (Math.floor(kills / 100) + 1) * 100);
  const chests = Array.isArray(obj.chests)
    ? obj.chests
        .filter(
          (c): c is { x: number; y: number } =>
            !!c && typeof c === 'object' && isFiniteNum((c as { x?: unknown }).x) && isFiniteNum((c as { y?: unknown }).y)
        )
        .slice(0, 50)
        .map((c) => ({ x: c.x, y: c.y }))
    : [];

  return {
    version: 1,
    savedAt: isFiniteNum(obj.savedAt) ? obj.savedAt : Date.now(),
    raceId: obj.raceId,
    classId: obj.classId,
    zoneId: obj.zoneId,
    dungeonDifficulty: obj.dungeonDifficulty === 'heroic' ? 'heroic' : 'normal',
    time,
    zoneDuration,
    bossSpawned: Boolean(obj.bossSpawned),
    bossDefeated: Boolean(obj.bossDefeated),
    zoneUnlockedNext: Boolean(obj.zoneUnlockedNext),
    level,
    xp: isFiniteNum(obj.xp) ? Math.max(0, obj.xp) : 0,
    xpToNext: isFiniteNum(obj.xpToNext) ? Math.max(1, obj.xpToNext) : 12,
    kills,
    nextTalentKillThreshold: isFiniteNum(obj.nextTalentKillThreshold)
      ? Math.max(kills + 1, Math.floor(obj.nextTalentKillThreshold))
      : defaultNextTp,
    nextChestKillThreshold: isFiniteNum(obj.nextChestKillThreshold)
      ? Math.max(kills + 1, Math.floor(obj.nextChestKillThreshold))
      : defaultNextChest,
    chests,
    runGold: isFiniteNum(obj.runGold) ? Math.max(0, Math.floor(obj.runGold)) : 0,
    runTalentPoints: isFiniteNum(obj.runTalentPoints) ? Math.max(0, Math.floor(obj.runTalentPoints)) : 0,
    goldRemainder: isFiniteNum(obj.goldRemainder) ? Math.max(0, Math.min(0.9999, obj.goldRemainder)) : 0,
    hp,
    maxHp,
    x: isFiniteNum(obj.x) ? obj.x : 0,
    y: isFiniteNum(obj.y) ? obj.y : 0,
    facing: obj.facing === -1 ? -1 : 1,
    spellLevels,
    upgradeStacks,
    pendingLevelUps: isFiniteNum(obj.pendingLevelUps) ? Math.max(0, Math.floor(obj.pendingLevelUps)) : 0,
    upgradeChoices: Array.isArray(obj.upgradeChoices) ? obj.upgradeChoices.slice(0, 3) : [],
  };
}

export function serializeSaveBundle(
  meta: MetaState,
  savedRun: SavedRunSnapshot | null
): string {
  const bundle: ExportedSaveBundle = {
    app: 'azeroth-survivors',
    version: 1,
    exportedAt: Date.now(),
    meta,
    savedRun,
  };
  return JSON.stringify(bundle, null, 2);
}

export function parseSaveBundle(
  raw: string
): { meta: MetaState; savedRun: SavedRunSnapshot | null } | null {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return null;
    const obj = parsed as Partial<ExportedSaveBundle & MetaState>;

    // Support both wrapped backup bundles and legacy raw MetaState JSON
    if (obj.meta && typeof obj.meta === 'object') {
      const meta = loadMetaFromRaw(JSON.stringify(obj.meta));
      const savedRun = obj.savedRun ? sanitizeSavedRun(obj.savedRun) : null;
      return { meta, savedRun };
    }

    if (
      isFiniteNum(obj.gold) ||
      Array.isArray(obj.unlockedClasses) ||
      typeof obj.classSavedLevels === 'object'
    ) {
      return {
        meta: loadMetaFromRaw(JSON.stringify(obj)),
        savedRun: null,
      };
    }
    return null;
  } catch {
    return null;
  }
}

function tryParseMetaJson(raw: string | null): MetaState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return loadMetaFromRaw(raw);
  } catch {
    return null;
  }
}

export function loadSavedMeta(): MetaState {
  let loaded: MetaState | null = null;
  try {
    const primary = tryParseMetaJson(window.localStorage.getItem(META_KEY));
    if (primary) {
      loaded = primary;
    } else {
      const backup = tryParseMetaJson(window.localStorage.getItem(META_BACKUP_KEY));
      if (backup) {
        window.localStorage.setItem(META_KEY, JSON.stringify(backup));
        loaded = backup;
      }
    }
  } catch {
    // Storage unavailable
  }

  let meta = loaded ?? createDefaultMeta();
  if (BETA_UNLOCK_ALL) {
    return applyBetaUnlocks(meta);
  }

  // One-time cleanup: relock any local save that was populated by BETA_UNLOCK_ALL
  try {
    if (!window.localStorage.getItem(BETA_RELOCK_KEY)) {
      if (loaded && isBetaUnlockedSave(loaded)) {
        meta = createDefaultMeta();
        persistMeta(meta);
        const savedRun = loadSavedRun();
        if (
          savedRun &&
          (!meta.unlockedClasses.includes(savedRun.classId) ||
            !meta.unlockedRaces.includes(savedRun.raceId) ||
            !meta.unlockedZones.includes(savedRun.zoneId))
        ) {
          clearSavedRun();
        }
      }
      window.localStorage.setItem(BETA_RELOCK_KEY, '1');
    }
  } catch {
    // Ignore storage errors
  }

  return meta;
}

export function persistMeta(meta: MetaState): void {
  try {
    const json = JSON.stringify(meta);
    window.localStorage.setItem(META_KEY, json);
    window.localStorage.setItem(META_BACKUP_KEY, json);
  } catch {
    // Ignore storage quota errors
  }
}

export function hasExistingLocalSave(): boolean {
  try {
    return Boolean(
      window.localStorage.getItem(META_KEY) ||
        window.localStorage.getItem(META_BACKUP_KEY)
    );
  } catch {
    return false;
  }
}

export function ensureLocalSaveInitialized(meta: MetaState): { isNewSave: boolean } {
  const existed = hasExistingLocalSave();
  if (!existed) {
    persistMeta(meta);
  }
  return { isNewSave: !existed };
}

export function loadSavedRun(): SavedRunSnapshot | null {
  try {
    const raw = window.localStorage.getItem(RUN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return sanitizeSavedRun(parsed);
  } catch {
    return null;
  }
}

export function persistSavedRun(run: SavedRunSnapshot): void {
  try {
    window.localStorage.setItem(RUN_KEY, JSON.stringify(run));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearSavedRun(): void {
  try {
    window.localStorage.removeItem(RUN_KEY);
  } catch {
    // Ignore storage errors
  }
}

export interface AudioPrefs {
  muted: boolean;
  musicVolume: number;
  sfxVolume: number;
}

function clampUnit(v: unknown, fallback: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  return Math.max(0, Math.min(1, v));
}

export function loadAudioPrefs(): AudioPrefs {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return { muted: false, musicVolume: 0.72, sfxVolume: 0.85 };
    const parsed = JSON.parse(raw) as Partial<AudioPrefs>;
    return {
      muted: Boolean(parsed.muted),
      musicVolume: clampUnit(parsed.musicVolume, 0.72),
      sfxVolume: clampUnit(parsed.sfxVolume, 0.85),
    };
  } catch {
    return { muted: false, musicVolume: 0.72, sfxVolume: 0.85 };
  }
}

export function persistAudioPrefs(prefs: AudioPrefs): void {
  try {
    window.localStorage.setItem(
      PREFS_KEY,
      JSON.stringify({
        muted: Boolean(prefs.muted),
        musicVolume: clampUnit(prefs.musicVolume, 0.72),
        sfxVolume: clampUnit(prefs.sfxVolume, 0.85),
      })
    );
  } catch {
    // Ignore storage errors
  }
}

export function loadMutedPref(): boolean {
  return loadAudioPrefs().muted;
}

export function persistMutedPref(muted: boolean): void {
  const prev = loadAudioPrefs();
  persistAudioPrefs({ ...prev, muted });
}

export function requestPersistentStorage(): void {
  try {
    if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.persist) {
      navigator.storage.persist().catch(() => {});
    }
  } catch {
    // Unsupported
  }
}

export function downloadSaveFile(meta: MetaState, savedRun: SavedRunSnapshot | null): void {
  const json = serializeSaveBundle(meta, savedRun);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const a = document.createElement('a');
  a.href = url;
  a.download = `azeroth-survivorz-2d-save-${dateStamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
