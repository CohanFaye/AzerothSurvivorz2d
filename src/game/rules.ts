import {
  ALL_LOCATIONS,
  ALL_SPELLS,
  CORE_UPGRADES,
  RACE_CLASSES,
  WOW_CLASSES,
  WOW_DUNGEONS,
  WOW_RACES,
  WOW_ZONES,
} from './data';
import {
  ARMOR_SET_BONUS_SLOTS,
  ARMOR_SLOT_COUNT,
  ARMOR_TIER_PRICES,
  ARMOR_TIERS,
  getClassTierGear,
  getEquippedArmorSlots,
  getExtraSlotBonus,
  getWeaponTierBonus,
  SlotTier,
  TierNumber,
  WEAPON_TIER_BONUSES,
} from './armor';
import { CLASS_TALENT_TREES } from './talents';
import {
  ArmorSetDef,
  CardinalDir,
  ClassDef,
  ClassSavedStats,
  DungeonDifficulty,
  EnemyArchetype,
  MetaBonuses,
  MetaState,
  RaceDef,
  SpellWithClass,
  SpriteAnimFrame,
  TalentDef,
  TalentSpecDef,
  UpgradeChoice,
  XpShardKind,
  ZoneDef,
} from './types';

export function createDefaultMeta(): MetaState {
  return {
    gold: 0,
    ownedPieces: {},
    equippedPieces: {},
    unlockedRaces: ['human'],
    unlockedClasses: ['warrior'],
    unlockedZones: ['elwynn'],
    clearedZones: [],
    clearedHeroicDungeons: [],
    classSavedLevels: { warrior: 1 },
    classSavedSpells: {},
    classSavedUpgrades: {},
    classStats: {},
    talentPoints: 0,
    talents: {},
  };
}

export function loadMetaFromRaw(raw: string | null): MetaState {
  const meta = createDefaultMeta();
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<MetaState>;
      if (typeof parsed.gold === 'number' && Number.isFinite(parsed.gold)) {
        meta.gold = Math.max(0, parsed.gold);
      }
      if (parsed.ownedPieces && typeof parsed.ownedPieces === 'object') {
        meta.ownedPieces = { ...parsed.ownedPieces };
      }
      if (parsed.equippedPieces && typeof parsed.equippedPieces === 'object') {
        meta.equippedPieces = Object.fromEntries(
          Object.entries(parsed.equippedPieces).map(([k, v]) => [k, { ...v }])
        );
      }
      if (Array.isArray(parsed.unlockedRaces) && parsed.unlockedRaces.length) {
        meta.unlockedRaces = [...parsed.unlockedRaces];
      }
      if (Array.isArray(parsed.unlockedClasses) && parsed.unlockedClasses.length) {
        meta.unlockedClasses = [...parsed.unlockedClasses];
      }
      if (Array.isArray(parsed.unlockedZones) && parsed.unlockedZones.length) {
        meta.unlockedZones = [...parsed.unlockedZones];
      }
      if (Array.isArray(parsed.clearedZones)) {
        meta.clearedZones = parsed.clearedZones.filter((z): z is string => typeof z === 'string');
      }
      if (Array.isArray(parsed.clearedHeroicDungeons)) {
        meta.clearedHeroicDungeons = parsed.clearedHeroicDungeons.filter(
          (z): z is string => typeof z === 'string'
        );
      }
      if (parsed.classSavedLevels && typeof parsed.classSavedLevels === 'object') {
        meta.classSavedLevels = { ...parsed.classSavedLevels };
      }
      if (parsed.classSavedSpells && typeof parsed.classSavedSpells === 'object') {
        meta.classSavedSpells = Object.fromEntries(
          Object.entries(parsed.classSavedSpells).map(([k, v]) => [k, { ...v }])
        );
      }
      if (parsed.classSavedUpgrades && typeof parsed.classSavedUpgrades === 'object') {
        meta.classSavedUpgrades = Object.fromEntries(
          Object.entries(parsed.classSavedUpgrades).map(([k, v]) => [k, { ...v }])
        );
      }
      if (parsed.classStats && typeof parsed.classStats === 'object') {
        meta.classStats = Object.fromEntries(
          Object.entries(parsed.classStats).map(([k, v]) => [k, { ...v }])
        );
      }
      if (typeof parsed.talentPoints === 'number' && Number.isFinite(parsed.talentPoints)) {
        meta.talentPoints = Math.max(0, parsed.talentPoints);
      }
      if (parsed.talents && typeof parsed.talents === 'object') {
        meta.talents = { ...parsed.talents };
      }
      if (typeof parsed.lastRaceId === 'string' && parsed.lastRaceId.length > 0) {
        meta.lastRaceId = parsed.lastRaceId;
      }
      if (typeof parsed.lastClassId === 'string' && parsed.lastClassId.length > 0) {
        meta.lastClassId = parsed.lastClassId;
      }
      if (typeof parsed.lastZoneId === 'string' && parsed.lastZoneId.length > 0) {
        meta.lastZoneId = parsed.lastZoneId;
      }
      if (parsed.lastDungeonDifficulty === 'normal' || parsed.lastDungeonDifficulty === 'heroic') {
        meta.lastDungeonDifficulty = parsed.lastDungeonDifficulty;
      }
    } catch {
      // Ignore corrupt saved state and fall back to defaults
    }
  }
  if (!meta.unlockedRaces.includes('human')) meta.unlockedRaces.push('human');
  if (!meta.unlockedClasses.includes('warrior')) meta.unlockedClasses.push('warrior');
  if (!meta.unlockedZones.includes('elwynn')) meta.unlockedZones.push('elwynn');
  if (!meta.classSavedLevels.warrior) meta.classSavedLevels.warrior = 1;
  return meta;
}

/** Set to false after BETA testing to restore normal progression unlocks. */
export const BETA_UNLOCK_ALL = false;

export function applyBetaUnlocks(meta: MetaState): MetaState {
  const next: MetaState = {
    ...meta,
    unlockedClasses: Array.from(
      new Set([...meta.unlockedClasses, ...WOW_CLASSES.map((c) => c.id)])
    ),
    unlockedRaces: Array.from(
      new Set([...meta.unlockedRaces, ...WOW_RACES.map((r) => r.id)])
    ),
    unlockedZones: Array.from(
      new Set([...meta.unlockedZones, ...WOW_ZONES.map((z) => z.id)])
    ),
    clearedZones: Array.from(
      new Set([
        ...(meta.clearedZones || []),
        ...ALL_LOCATIONS.map((loc) => loc.id),
      ])
    ),
    clearedHeroicDungeons: meta.clearedHeroicDungeons
      ? [...meta.clearedHeroicDungeons]
      : [],
    classSavedLevels: { ...meta.classSavedLevels },
    ownedPieces: { ...meta.ownedPieces },
    gold: Math.max(meta.gold, 99999),
    talentPoints: Math.max(meta.talentPoints, 100),
  };

  for (const cls of WOW_CLASSES) {
    if (!next.classSavedLevels[cls.id]) {
      next.classSavedLevels[cls.id] = 1;
    }
    for (const tier of ARMOR_TIERS) {
      next.ownedPieces[`${cls.id}_t${tier}`] = Array.from({ length: ARMOR_SLOT_COUNT }, (_, i) => i);
    }
  }

  return next;
}

export function isBetaUnlockedSave(meta: MetaState): boolean {
  const hasAllClasses = WOW_CLASSES.every((c) => meta.unlockedClasses.includes(c.id));
  const hasAllRaces = WOW_RACES.every((r) => meta.unlockedRaces.includes(r.id));
  const hasAllZones = WOW_ZONES.every((z) => meta.unlockedZones.includes(z.id));
  const hasAllCleared = ALL_LOCATIONS.every((loc) => meta.clearedZones?.includes(loc.id));
  const hasAllGear = WOW_CLASSES.every((c) =>
    ARMOR_TIERS.every((t) => (meta.ownedPieces[`${c.id}_t${t}`]?.length ?? 0) >= ARMOR_SLOT_COUNT)
  );
  return hasAllClasses && hasAllRaces && hasAllZones && hasAllCleared && hasAllGear;
}

export function getClassById(id: string): ClassDef {
  return WOW_CLASSES.find((c) => c.id === id) || WOW_CLASSES[0];
}

export function getRaceById(id: string): RaceDef {
  return WOW_RACES.find((r) => r.id === id) || WOW_RACES[0];
}

export function getZoneById(id: string): ZoneDef {
  return ALL_LOCATIONS.find((z) => z.id === id) || WOW_ZONES[0];
}

export function getDungeonForZone(zoneId: string): ZoneDef | null {
  return WOW_DUNGEONS.find((d) => d.requiredZoneId === zoneId) || null;
}

export function getRequiredZoneForDungeon(dungeonId: string): ZoneDef | null {
  const dungeon = WOW_DUNGEONS.find((d) => d.id === dungeonId);
  if (!dungeon?.requiredZoneId) return null;
  return WOW_ZONES.find((z) => z.id === dungeon.requiredZoneId) || null;
}

export function isZoneCleared(meta: MetaState, zoneId: string): boolean {
  if (meta.clearedZones?.includes(zoneId)) return true;
  // Backward compatibility: pre-patch saves that already unlocked the next zone proved this zone was cleared
  const idx = WOW_ZONES.findIndex((z) => z.id === zoneId);
  if (idx >= 0 && idx + 1 < WOW_ZONES.length) {
    return meta.unlockedZones.includes(WOW_ZONES[idx + 1].id);
  }
  return false;
}

export function isDungeonHeroicUnlocked(meta: MetaState, dungeonId: string): boolean {
  const dungeon = WOW_DUNGEONS.find((d) => d.id === dungeonId);
  if (!dungeon) return false;
  return !!meta.clearedZones?.includes(dungeonId) || !!meta.clearedHeroicDungeons?.includes(dungeonId);
}

export function isDungeonHeroicCleared(meta: MetaState, dungeonId: string): boolean {
  return !!meta.clearedHeroicDungeons?.includes(dungeonId);
}

export function resolveDungeonDifficulty(
  meta: MetaState,
  zoneId: string,
  requested: DungeonDifficulty = 'normal'
): DungeonDifficulty {
  if (requested === 'heroic' && isDungeonHeroicUnlocked(meta, zoneId)) {
    return 'heroic';
  }
  return 'normal';
}

export const HEROIC_STAT_MULT = 2;

export function getEnemyStatMultiplier(
  isDungeon: boolean,
  difficulty: DungeonDifficulty = 'normal'
): number {
  return isDungeon && difficulty === 'heroic' ? HEROIC_STAT_MULT : 1;
}

export function getSpellById(id: string): SpellWithClass | undefined {
  return ALL_SPELLS.find((s) => s.id === id);
}

export const MAX_LEVEL = 999;

export function clampLevel(level: number): number {
  if (typeof level !== 'number' || !Number.isFinite(level)) return 1;
  return Math.min(MAX_LEVEL, Math.max(1, Math.floor(level)));
}

export function getSavedClassLevel(meta: MetaState, clsId: string): number {
  const lv = meta.classSavedLevels?.[clsId];
  return clampLevel(Number(lv) || 1);
}

export function getSavedClassSpells(meta: MetaState, clsId: string): Record<string, number> {
  const cls = getClassById(clsId);
  const starterId = cls.spells[0].id;
  const saved = meta.classSavedSpells?.[clsId] || {};
  const validSpellIds = new Set(cls.spells.map((s) => s.id));
  const out: Record<string, number> = { [starterId]: 1 };
  for (const [spId, rank] of Object.entries(saved)) {
    if (validSpellIds.has(spId) && typeof rank === 'number' && Number.isFinite(rank) && rank >= 1) {
      out[spId] = Math.max(out[spId] || 0, Math.floor(rank));
    }
  }
  return out;
}

export function getSavedClassUpgrades(meta: MetaState, clsId: string): Record<string, number> {
  const saved = meta.classSavedUpgrades?.[clsId] || {};
  const out: Record<string, number> = {};
  for (const [upId, stacks] of Object.entries(saved)) {
    if (upId === 'core_heal') continue;
    if (typeof stacks === 'number' && Number.isFinite(stacks) && stacks > 0) {
      out[upId] = Math.floor(stacks);
    }
  }
  return out;
}

export function getClassStats(meta: MetaState, clsId: string): ClassSavedStats {
  const savedLv = getSavedClassLevel(meta, clsId);
  const raw = meta.classStats?.[clsId];
  return {
    zonesCleared: Math.max(0, Number(raw?.zonesCleared) || 0),
    bestLevel: clampLevel(Math.max(savedLv, Number(raw?.bestLevel) || 1)),
    totalKills: Math.max(0, Number(raw?.totalKills) || 0),
    totalGoldEarned: Math.max(0, Number(raw?.totalGoldEarned) || 0),
    runsCompleted: Math.max(0, Number(raw?.runsCompleted) || 0),
    runsAttempted: Math.max(0, Number(raw?.runsAttempted) || 0),
    lastClearedZoneId: raw?.lastClearedZoneId,
  };
}

export function saveClassBuildOnClear(
  meta: MetaState,
  clsId: string,
  zoneId: string,
  level: number,
  spellLevels: Record<string, number>,
  upgradeStacks: Record<string, number>
): void {
  const cls = getClassById(clsId);
  const validSpellIds = new Set(cls.spells.map((s) => s.id));
  const clampedLevel = clampLevel(level);
  const prevSavedLv = getSavedClassLevel(meta, clsId);
  if (clampedLevel > prevSavedLv) {
    meta.classSavedLevels[clsId] = clampedLevel;
  }

  if (!meta.classSavedSpells) meta.classSavedSpells = {};
  const mergedSpells = getSavedClassSpells(meta, clsId);
  for (const [spId, rank] of Object.entries(spellLevels)) {
    if (validSpellIds.has(spId) && rank >= 1) {
      mergedSpells[spId] = Math.max(mergedSpells[spId] || 0, Math.floor(rank));
    }
  }
  meta.classSavedSpells[clsId] = mergedSpells;

  if (!meta.classSavedUpgrades) meta.classSavedUpgrades = {};
  const mergedUpgrades = getSavedClassUpgrades(meta, clsId);
  for (const [upId, stacks] of Object.entries(upgradeStacks)) {
    if (upId === 'core_heal') continue;
    if (stacks > 0) {
      mergedUpgrades[upId] = Math.max(mergedUpgrades[upId] || 0, Math.floor(stacks));
    }
  }
  meta.classSavedUpgrades[clsId] = mergedUpgrades;

  if (!meta.classStats) meta.classStats = {};
  const stats = getClassStats(meta, clsId);
  stats.zonesCleared += 1;
  stats.runsCompleted += 1;
  stats.bestLevel = clampLevel(Math.max(stats.bestLevel, clampedLevel));
  stats.lastClearedZoneId = zoneId;
  meta.classStats[clsId] = stats;
}

export function recordRunStats(
  meta: MetaState,
  clsId: string,
  kills: number,
  goldEarned: number
): void {
  if (!meta.classStats) meta.classStats = {};
  const stats = getClassStats(meta, clsId);
  stats.runsAttempted += 1;
  stats.totalKills += Math.max(0, Math.floor(kills));
  stats.totalGoldEarned += Math.max(0, Math.floor(goldEarned));
  meta.classStats[clsId] = stats;
}

export interface RunCommitPayload {
  classId: string;
  zoneId: string;
  victory: boolean;
  level: number;
  kills: number;
  runGold: number;
  runTalentPoints: number;
  spellLevels: Record<string, number>;
  upgradeStacks: Record<string, number>;
  dungeonDifficulty?: DungeonDifficulty;
}

/**
 * Commits rewards and stats earned during a run into persistent MetaState.
 * Only called when a run completes (victory or defeat); ending a round early
 * skips this so gold, TP, stats, level, skills, upgrades, and zone unlocks revert.
 */
export function commitRunRewardsToMeta(
  meta: MetaState,
  payload: RunCommitPayload
): { zoneUnlockedNext: boolean } {
  const safeGold = Number.isFinite(payload.runGold) ? Math.max(0, Math.floor(payload.runGold)) : 0;
  const safeTp = Number.isFinite(payload.runTalentPoints)
    ? Math.max(0, Math.floor(payload.runTalentPoints))
    : 0;

  meta.gold += safeGold;
  meta.talentPoints += safeTp;
  recordRunStats(meta, payload.classId, payload.kills, safeGold);

  let zoneUnlockedNext = false;
  if (payload.victory) {
    saveClassBuildOnClear(
      meta,
      payload.classId,
      payload.zoneId,
      payload.level,
      payload.spellLevels,
      payload.upgradeStacks
    );
    if (!meta.clearedZones) meta.clearedZones = [];
    if (!meta.clearedZones.includes(payload.zoneId)) {
      meta.clearedZones.push(payload.zoneId);
    }
    const isDungeon = WOW_DUNGEONS.some((d) => d.id === payload.zoneId);
    if (isDungeon && payload.dungeonDifficulty === 'heroic') {
      if (!meta.clearedHeroicDungeons) meta.clearedHeroicDungeons = [];
      if (!meta.clearedHeroicDungeons.includes(payload.zoneId)) {
        meta.clearedHeroicDungeons.push(payload.zoneId);
      }
    }
    zoneUnlockedNext = !!unlockNextZone(meta, payload.zoneId);
  }
  return { zoneUnlockedNext };
}

export const UPGRADE_VALUES = {
  dmg: 0.056, // 60% reduction from 0.14
  cdrMult: 0.964, // 60% reduction from 9% CDR -> 3.6% CDR
  area: 0.056, // 60% reduction from 0.14
  spd: 0.04, // 60% reduction from 0.10
  hp: 11, // 60% reduction from 28 (rounded to whole HP)
  armor: 1.6, // 60% reduction from 4
  regen: 0.24, // 60% reduction from 0.6
  leech: 0.008, // 60% reduction from 0.02
  magMult: 1.104, // 60% reduction from +26% -> +10.4%
  healPct: 0.22, // 60% reduction from 55%
  spellRankDmg: 0.096, // 60% reduction from +24%
} as const;

export const CRIT_CHANCE = 0.15;
export const CRIT_MULTIPLIER = 1.65;

export function formatWholeDamage(value: number, min = 1): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.round(value));
}

export function rollCrit(
  baseDmg: number,
  chance = CRIT_CHANCE,
  multiplier = CRIT_MULTIPLIER,
  rng: () => number = Math.random
): { damage: number; isCrit: boolean } {
  const isCrit = baseDmg > 0 && rng() < chance;
  return {
    damage: isCrit ? Math.round(baseDmg * multiplier) : baseDmg,
    isCrit,
  };
}

export const CHEST_KILL_INTERVAL = 100;

export function computeOnScreenChestPosition(
  playerX: number,
  playerY: number,
  viewW: number,
  viewH: number,
  rng: () => number = Math.random
): { x: number; y: number } {
  const safeW = Math.max(240, viewW);
  const safeH = Math.max(240, viewH);
  const halfW = safeW * 0.5;
  const halfH = safeH * 0.5;
  const marginX = Math.min(84, safeW * 0.14);
  const marginTop = Math.min(118, safeH * 0.22);
  const marginBottom = Math.min(104, safeH * 0.2);

  const minX = playerX - halfW + marginX;
  const maxX = playerX + halfW - marginX;
  const minY = playerY - halfH + marginTop;
  const maxY = playerY + halfH - marginBottom;

  const minDist = Math.min(120, Math.min(maxX - minX, maxY - minY) * 0.35);

  for (let attempt = 0; attempt < 16; attempt++) {
    const x = minX + rng() * Math.max(0, maxX - minX);
    const y = minY + rng() * Math.max(0, maxY - minY);
    if (Math.hypot(x - playerX, y - playerY) >= minDist) {
      return { x, y };
    }
  }

  // Deterministic on-screen fallback offset if random draws landed too close
  const angle = rng() * Math.PI * 2;
  const fx = Math.max(minX, Math.min(maxX, playerX + Math.cos(angle) * Math.max(minDist, 96)));
  const fy = Math.max(minY, Math.min(maxY, playerY + Math.sin(angle) * Math.max(minDist, 96)));
  return { x: fx, y: fy };
}

export interface ClassStatBreakdown {
  baseHp: number;
  raceScaleHp: number;
  raceBonusHp: number;
  talents: MetaBonuses;
  armorSet: MetaBonuses;
  weapon: MetaBonuses;
  gear: MetaBonuses;
  upgrades: {
    hp: number;
    dmg: number;
    cdrMult: number;
    area: number;
    armor: number;
    regen: number;
    leech: number;
    spd: number;
    pickupMult: number;
  };
  race: ReturnType<typeof getRacePassiveMultipliers>;
  totals: {
    maxHp: number;
    dmgMult: number;
    cdMult: number;
    areaMult: number;
    armor: number;
    regen: number;
    lifesteal: number;
    speed: number;
    pickupRange: number;
    xpMult: number;
    goldMult: number;
  };
}

export function computeClassStatBreakdown(
  meta: MetaState,
  raceId: string,
  clsId: string,
  upgradeStacks?: Record<string, number>
): ClassStatBreakdown {
  const cls = getClassById(clsId);
  const race = getRaceById(raceId);
  const passive = getRacePassiveMultipliers(race.id);
  const talents = computeTalentBonuses(meta, cls.id);
  const gearSplit = computeGearBonuses(meta, cls.id);
  const up = upgradeStacks ?? getSavedClassUpgrades(meta, cls.id);

  const raceScaleHp = race.scale * 9;
  const upHp = (up.core_hp || 0) * UPGRADE_VALUES.hp;
  const upDmg = (up.core_dmg || 0) * UPGRADE_VALUES.dmg;
  const upCdrMult = Math.pow(UPGRADE_VALUES.cdrMult, up.core_cdr || 0);
  const upArea = (up.core_area || 0) * UPGRADE_VALUES.area;
  const upArmor = (up.core_arm || 0) * UPGRADE_VALUES.armor;
  const upRegen = (up.core_reg || 0) * UPGRADE_VALUES.regen;
  const upLeech = (up.core_leech || 0) * UPGRADE_VALUES.leech;
  const upSpd = (up.core_spd || 0) * UPGRADE_VALUES.spd;
  const upPickupMult = Math.pow(UPGRADE_VALUES.magMult, up.core_mag || 0);

  const b = {
    dmg: talents.dmg + gearSplit.total.dmg,
    cd: talents.cd + gearSplit.total.cd,
    area: talents.area + gearSplit.total.area,
    spd: talents.spd + gearSplit.total.spd,
    hp: talents.hp + gearSplit.total.hp,
    armor: talents.armor + gearSplit.total.armor,
    regen: talents.regen + gearSplit.total.regen,
    leech: talents.leech + gearSplit.total.leech,
  };

  return {
    baseHp: cls.hp,
    raceScaleHp,
    raceBonusHp: passive.bonusHp,
    talents,
    armorSet: gearSplit.armorSet,
    weapon: gearSplit.weapon,
    gear: gearSplit.total,
    upgrades: {
      hp: upHp,
      dmg: upDmg,
      cdrMult: upCdrMult,
      area: upArea,
      armor: upArmor,
      regen: upRegen,
      leech: upLeech,
      spd: upSpd,
      pickupMult: upPickupMult,
    },
    race: passive,
    totals: {
      maxHp: Math.round(cls.hp + raceScaleHp + b.hp + passive.bonusHp + upHp),
      dmgMult: (1 + b.dmg + upDmg) * passive.dmgMult,
      cdMult: Math.max(0.4, (1 - b.cd) * passive.cdrMult * upCdrMult),
      areaMult: (1 + b.area + upArea) * passive.areaMult,
      armor: b.armor + passive.bonusArmor + upArmor,
      regen: 0.4 + b.regen + passive.bonusRegen + upRegen,
      lifesteal: b.leech + upLeech,
      speed: 175 * (1 + b.spd) * passive.moveMult * (1 + upSpd),
      pickupRange: 78 * upPickupMult,
      xpMult: passive.xpMult,
      goldMult: passive.goldMult,
    },
  };
}

export function computeClassEffectiveStats(
  meta: MetaState,
  raceId: string,
  clsId: string,
  upgradeStacks?: Record<string, number>
): {
  maxHp: number;
  dmgMult: number;
  cdMult: number;
  areaMult: number;
  armor: number;
  regen: number;
  lifesteal: number;
  speed: number;
  pickupRange: number;
  xpMult: number;
  goldMult: number;
} {
  return computeClassStatBreakdown(meta, raceId, clsId, upgradeStacks).totals;
}

export function isRaceUnlocked(meta: MetaState, id: string): boolean {
  return meta.unlockedRaces.includes(id);
}

export function isClassUnlocked(meta: MetaState, id: string): boolean {
  return meta.unlockedClasses.includes(id);
}

export function isZoneUnlocked(meta: MetaState, id: string): boolean {
  const dungeon = WOW_DUNGEONS.find((d) => d.id === id);
  if (dungeon) {
    return !!dungeon.requiredZoneId && isZoneCleared(meta, dungeon.requiredZoneId);
  }
  return meta.unlockedZones.includes(id);
}

export function canCombo(raceId: string, classId: string): boolean {
  const allowed = RACE_CLASSES[raceId];
  return !allowed || allowed.includes(classId);
}

export function getCompatibleRacesForClass(classId: string): RaceDef[] {
  return WOW_RACES.filter((r) => canCombo(r.id, classId));
}

export function getCompatibleClassesForRace(raceId: string): ClassDef[] {
  return WOW_CLASSES.filter((c) => canCombo(raceId, c.id));
}

export function resolveCombo(
  meta: MetaState,
  changed: 'race' | 'class',
  raceId: string,
  classId: string
): { raceId: string; classId: string; notice?: string; tone?: 'amber' | 'rose' } {
  if (canCombo(raceId, classId)) {
    return { raceId, classId };
  }
  if (changed === 'race') {
    const candidate = WOW_CLASSES.find(
      (k) => isClassUnlocked(meta, k.id) && canCombo(raceId, k.id)
    );
    const nextClass = candidate ? candidate.id : 'warrior';
    const wasName = getClassById(classId).name;
    const raceName = getRaceById(raceId).name;
    return {
      raceId,
      classId: nextClass,
      notice: `${raceName} cannot play ${wasName} — switched to ${getClassById(nextClass).name}.`,
      tone: 'amber',
    };
  }
  const candidateRace = WOW_RACES.find(
    (k) => isRaceUnlocked(meta, k.id) && canCombo(k.id, classId)
  );
  const className = getClassById(classId).name;
  if (candidateRace) {
    return {
      raceId: candidateRace.id,
      classId,
      notice: `Switched to ${candidateRace.name} for ${className}.`,
      tone: 'amber',
    };
  }
  return {
    raceId,
    classId,
    notice: `No unlocked race can play ${className}. Unlock a compatible race first.`,
    tone: 'rose',
  };
}

export function unlockNextZone(meta: MetaState, zoneId: string): ZoneDef | null {
  const idx = WOW_ZONES.findIndex((z) => z.id === zoneId);
  if (idx >= 0 && idx + 1 < WOW_ZONES.length) {
    const next = WOW_ZONES[idx + 1];
    if (!meta.unlockedZones.includes(next.id)) {
      meta.unlockedZones.push(next.id);
      return next;
    }
  }
  return null;
}

export function getClassTalentTree(clsId: string): TalentSpecDef[] {
  return CLASS_TALENT_TREES[clsId] || CLASS_TALENT_TREES.warrior;
}

export function getClassTalents(clsId = 'warrior'): TalentDef[] {
  return getClassTalentTree(clsId).flatMap((spec) => spec.nodes);
}

export function findTalentNode(
  clsId: string,
  talentId: string
): { spec: TalentSpecDef; node: TalentDef } | null {
  for (const spec of getClassTalentTree(clsId)) {
    const node = spec.nodes.find((n) => n.id === talentId);
    if (node) return { spec, node };
  }
  return null;
}

export function getSpecPointsSpent(meta: MetaState, clsId: string, specId: string): number {
  const tree = getClassTalentTree(clsId);
  const spec = tree.find((s) => s.id === specId);
  if (!spec) return 0;
  const tMap = meta.talents[clsId] || {};
  return spec.nodes.reduce((sum, n) => sum + (tMap[n.id] || 0), 0);
}

export function getClassPointsSpent(meta: MetaState, clsId: string): number {
  const tree = getClassTalentTree(clsId);
  const tMap = meta.talents[clsId] || {};
  return tree.reduce(
    (total, spec) => total + spec.nodes.reduce((sum, n) => sum + (tMap[n.id] || 0), 0),
    0
  );
}

export function isTalentUnlocked(
  meta: MetaState,
  clsId: string,
  talentId: string
): { unlocked: boolean; reason?: string } {
  const found = findTalentNode(clsId, talentId);
  if (!found) return { unlocked: false, reason: 'Unknown talent' };
  const { spec, node } = found;
  const tMap = meta.talents[clsId] || {};

  if (node.requiresSpecPts && getSpecPointsSpent(meta, clsId, spec.id) < node.requiresSpecPts) {
    return {
      unlocked: false,
      reason: `Requires ${node.requiresSpecPts} pts in ${spec.name}`,
    };
  }
  if (node.req && (tMap[node.req] || 0) < 1) {
    const parent = spec.nodes.find((n) => n.id === node.req);
    return {
      unlocked: false,
      reason: parent ? `Requires ${parent.name}` : 'Prerequisite not met',
    };
  }
  if (node.reqAny && node.reqAny.length > 0) {
    const met = node.reqAny.some((id) => (tMap[id] || 0) >= 1);
    if (!met) {
      const names = node.reqAny
        .map((id) => spec.nodes.find((n) => n.id === id)?.name)
        .filter(Boolean)
        .join(' or ');
      return {
        unlocked: false,
        reason: names ? `Requires ${names}` : 'Prerequisite not met',
      };
    }
  }
  return { unlocked: true };
}

const SET_BONUS_META: Record<TierNumber, { b2: string; b4: string }> = {
  1: { b2: '+12% Damage & +25 Max HP', b4: '-10% Cooldowns & +5 Armor' },
  2: { b2: '+24% Damage & +15% Area', b4: '+2.5 Regen/s & +4% Leech' },
  3: { b2: '+36% Damage & +55 Max HP', b4: '-14% Cooldowns & +10 Armor' },
  4: { b2: '+48% Damage & +22% Area', b4: '+4.0 Regen/s & +6% Leech' },
  5: { b2: '+65% Damage & +90 Max HP', b4: '-18% Cooldowns, +16 Armor & +8% Leech' },
};

export function buildArmorSets(clsId: string): ArmorSetDef[] {
  return ARMOR_TIERS.map((tier) => {
    const gear = getClassTierGear(clsId, tier);
    return {
      id: `${clsId}_t${tier}`,
      tier,
      price: ARMOR_TIER_PRICES[tier],
      name: gear.name,
      pieces: [...gear.pieces],
      b2: SET_BONUS_META[tier].b2,
      b4: SET_BONUS_META[tier].b4,
      weaponBonus: WEAPON_TIER_BONUSES[tier].label,
    };
  });
}

export function getOwnedSetCount(meta: MetaState, setId: string): number {
  return (meta.ownedPieces[setId] || []).length;
}

export function getEquippedSetCount(meta: MetaState, clsId: string, tier: TierNumber): number {
  const slots = getEquippedArmorSlots(meta.ownedPieces, clsId, meta.equippedPieces);
  return ARMOR_SET_BONUS_SLOTS.filter((idx) => slots[idx] === tier).length;
}

export function computeTalentBonuses(meta: MetaState, clsId: string): MetaBonuses {
  let dmg = 0;
  let cd = 0;
  let area = 0;
  let spd = 0;
  let hp = 0;
  let armor = 0;
  let regen = 0;
  let leech = 0;

  const tMap = meta.talents[clsId] || {};
  for (const spec of getClassTalentTree(clsId)) {
    for (const node of spec.nodes) {
      const rank = tMap[node.id] || 0;
      if (rank <= 0) continue;
      if (node.effects.dmg) dmg += node.effects.dmg * rank;
      if (node.effects.cd) cd += node.effects.cd * rank;
      if (node.effects.area) area += node.effects.area * rank;
      if (node.effects.spd) spd += node.effects.spd * rank;
      if (node.effects.hp) hp += node.effects.hp * rank;
      if (node.effects.armor) armor += node.effects.armor * rank;
      if (node.effects.regen) regen += node.effects.regen * rank;
      if (node.effects.leech) leech += node.effects.leech * rank;
    }
  }

  return { dmg, cd, area, spd, hp, armor, regen, leech };
}

export function computeGearBonuses(
  meta: MetaState,
  clsId: string
): { armorSet: MetaBonuses; weapon: MetaBonuses; total: MetaBonuses } {
  const empty = (): MetaBonuses => ({
    dmg: 0,
    cd: 0,
    area: 0,
    spd: 0,
    hp: 0,
    armor: 0,
    regen: 0,
    leech: 0,
  });
  const weapon = empty();
  const armorSet = empty();
  const equippedSlots = getEquippedArmorSlots(meta.ownedPieces, clsId, meta.equippedPieces);

  // Equipped tier weapon direct stat bonus (slot 4)
  const weaponBonus = getWeaponTierBonus(equippedSlots[4]);
  if (weaponBonus) {
    weapon.dmg += weaponBonus.dmg;
    weapon.cd += weaponBonus.cd;
    weapon.area += weaponBonus.area;
    weapon.leech += weaponBonus.leech;
  }

  // Direct stat bonuses from extra armor & jewelry slots (indices 5..14)
  for (let idx = 5; idx < ARMOR_SLOT_COUNT; idx++) {
    const bonus = getExtraSlotBonus(idx, equippedSlots[idx]);
    if (!bonus) continue;
    if (bonus.dmg) armorSet.dmg += bonus.dmg;
    if (bonus.cd) armorSet.cd += bonus.cd;
    if (bonus.area) armorSet.area += bonus.area;
    if (bonus.spd) armorSet.spd += bonus.spd;
    if (bonus.hp) armorSet.hp += bonus.hp;
    if (bonus.armor) armorSet.armor += bonus.armor;
    if (bonus.regen) armorSet.regen += bonus.regen;
    if (bonus.leech) armorSet.leech += bonus.leech;
  }

  // Equipped tier set bonuses (2pc and 4pc)
  ARMOR_TIERS.forEach((tier) => {
    const cnt = ARMOR_SET_BONUS_SLOTS.filter((idx) => equippedSlots[idx] === tier).length;
    if (tier === 1) {
      if (cnt >= 2) {
        armorSet.dmg += 0.12;
        armorSet.hp += 25;
      }
      if (cnt >= 4) {
        armorSet.cd += 0.10;
        armorSet.armor += 5;
      }
    } else if (tier === 2) {
      if (cnt >= 2) {
        armorSet.dmg += 0.24;
        armorSet.area += 0.15;
      }
      if (cnt >= 4) {
        armorSet.regen += 2.5;
        armorSet.leech += 0.04;
      }
    } else if (tier === 3) {
      if (cnt >= 2) {
        armorSet.dmg += 0.36;
        armorSet.hp += 55;
      }
      if (cnt >= 4) {
        armorSet.cd += 0.14;
        armorSet.armor += 10;
      }
    } else if (tier === 4) {
      if (cnt >= 2) {
        armorSet.dmg += 0.48;
        armorSet.area += 0.22;
      }
      if (cnt >= 4) {
        armorSet.regen += 4.0;
        armorSet.leech += 0.06;
      }
    } else if (tier === 5) {
      if (cnt >= 2) {
        armorSet.dmg += 0.65;
        armorSet.hp += 90;
      }
      if (cnt >= 4) {
        armorSet.cd += 0.18;
        armorSet.armor += 16;
        armorSet.leech += 0.08;
      }
    }
  });

  return {
    armorSet,
    weapon,
    total: {
      dmg: armorSet.dmg + weapon.dmg,
      cd: armorSet.cd + weapon.cd,
      area: armorSet.area + weapon.area,
      spd: armorSet.spd + weapon.spd,
      hp: armorSet.hp + weapon.hp,
      armor: armorSet.armor + weapon.armor,
      regen: armorSet.regen + weapon.regen,
      leech: armorSet.leech + weapon.leech,
    },
  };
}

export function computeMetaBonuses(meta: MetaState, clsId: string): MetaBonuses {
  const t = computeTalentBonuses(meta, clsId);
  const g = computeGearBonuses(meta, clsId).total;
  return {
    dmg: t.dmg + g.dmg,
    cd: t.cd + g.cd,
    area: t.area + g.area,
    spd: t.spd + g.spd,
    hp: t.hp + g.hp,
    armor: t.armor + g.armor,
    regen: t.regen + g.regen,
    leech: t.leech + g.leech,
  };
}

export function calculateXpToNext(level: number): number {
  const lv = clampLevel(level);
  if (lv <= 50) {
    return Math.round(12 * Math.pow(1.16, lv - 1));
  }
  const base50 = 12 * Math.pow(1.16, 49);
  return Math.round(base50 + (lv - 50) * 1800);
}

export function calculateBossHp(level: number): number {
  const lv = clampLevel(level);
  if (lv <= 50) {
    return Math.round(2400 * Math.pow(1.12, lv - 1));
  }
  const base50 = 2400 * Math.pow(1.12, 49);
  return Math.round(base50 + (lv - 50) * 25000);
}

export function calculateEnemyHp(elapsedSec: number): number {
  const tScale = 1 + elapsedSec / 90;
  return Math.round((24 + elapsedSec * 0.42) * tScale);
}

export function buildUpgradePool(
  classId: string,
  spellLevels: Record<string, number>
): UpgradeChoice[] {
  const cls = getClassById(classId);
  const pool: UpgradeChoice[] = [];

  // 10 shared core upgrades
  CORE_UPGRADES.forEach((u) => {
    pool.push({
      id: u.id,
      name: u.name,
      desc: u.desc,
      icon: u.icon,
      color: u.color,
      isNewSkill: false,
      kind: 'core',
    });
  });

  // 20 class-specific upgrades (strictly active class's 5 spells x 4)
  cls.spells.forEach((sp) => {
    const curLv = spellLevels[sp.id] || 0;
    const isNew = curLv === 0;
    for (let i = 0; i < 4; i++) {
      pool.push({
        id: `cls_${sp.id}_${i}`,
        name: isNew ? `Learn ${sp.name}` : `${sp.name} Rank ${curLv + 1}`,
        desc: isNew
          ? `New ${cls.name} ability unlocked!`
          : `+9.6% damage & stronger ${sp.kind}`,
        icon: cls.icon,
        color: sp.color,
        isNewSkill: isNew,
        kind: 'spell',
        spellId: sp.id,
        spellKind: sp.kind,
      });
    }
  });

  return pool;
}

export function getUpgradeDedupeKey(choice: UpgradeChoice): string {
  return choice.kind === 'spell' && choice.spellId
    ? `spell:${choice.spellId}`
    : `core:${choice.id}`;
}

export function hasDuplicateUpgradeChoices(choices: UpgradeChoice[]): boolean {
  const seenKeys = new Set<string>();
  const seenNames = new Set<string>();
  for (const choice of choices) {
    const key = getUpgradeDedupeKey(choice);
    if (seenKeys.has(key) || seenNames.has(choice.name)) {
      return true;
    }
    seenKeys.add(key);
    seenNames.add(choice.name);
  }
  return false;
}

export function pickUpgradeChoices(
  classId: string,
  spellLevels: Record<string, number>,
  rng: () => number = Math.random
): UpgradeChoice[] {
  const pool = buildUpgradePool(classId, spellLevels);
  const chosen: UpgradeChoice[] = [];
  let remaining = pool;
  while (chosen.length < 3 && remaining.length > 0) {
    const idx = Math.min(remaining.length - 1, Math.max(0, Math.floor(rng() * remaining.length)));
    const pick = remaining[idx];
    const pickKey = getUpgradeDedupeKey(pick);
    chosen.push(pick);
    remaining = remaining.filter(
      (c) => getUpgradeDedupeKey(c) !== pickKey && c.name !== pick.name
    );
  }
  return chosen;
}

export function formatClock(seconds: number, totalSeconds = 600): string {
  const elapsed = Math.max(0, Math.min(totalSeconds, Math.floor(seconds)));
  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const ss = String(elapsed % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export function getEnemyArchetype(name: string, isBoss: boolean): EnemyArchetype {
  if (isBoss) return 'brute';
  const l = name.toLowerCase();
  if (/golem|brute|giant|ogre|treant|mammoth|yeti|magnataur|crusher|enforcer|warden|lord|colossus|sentinel|breaker/.test(l)) {
    return 'brute';
  }
  if (/wolf|raptor|panther|lion|boar|hound|outrider|raider|marauder|charger|direhorn|stalker|ravager|centaur/.test(l)) {
    return 'charger';
  }
  if (/wisp|spirit|sprite|wasp|skitter|brood|swarm|spider|bat|harpy|wyrm|drake|roc|devil|sporeling|vermin|rat|drone/.test(l)) {
    return 'swarmer';
  }
  if (/cultist|shaman|geomancer|zealot|weaver|tidecaller|trickster|wraith|fiend|naga|jinyu|merc|pillager|bandit|corsair/.test(l)) {
    return 'weaver';
  }
  return 'chaser';
}

export function getRacePassiveMultipliers(raceId: string): {
  xpMult: number;
  goldMult: number;
  bonusArmor: number;
  moveMult: number;
  cdrMult: number;
  bonusHp: number;
  dmgMult: number;
  areaMult: number;
  bonusRegen: number;
} {
  switch (raceId) {
    case 'human': return { xpMult: 1.05, goldMult: 1, bonusArmor: 0, moveMult: 1, cdrMult: 1, bonusHp: 0, dmgMult: 1, areaMult: 1, bonusRegen: 0 };
    case 'dwarf': return { xpMult: 1, goldMult: 1, bonusArmor: 4, moveMult: 1, cdrMult: 1, bonusHp: 0, dmgMult: 1, areaMult: 1, bonusRegen: 0 };
    case 'darkiron': return { xpMult: 1, goldMult: 1, bonusArmor: 6, moveMult: 1, cdrMult: 1, bonusHp: 0, dmgMult: 1, areaMult: 1, bonusRegen: 0 };
    case 'nightelf': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1.06, cdrMult: 1, bonusHp: 0, dmgMult: 1, areaMult: 1, bonusRegen: 0 };
    case 'troll': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1.07, cdrMult: 1, bonusHp: 0, dmgMult: 1, areaMult: 1, bonusRegen: 0 };
    case 'haranir': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1.08, cdrMult: 1, bonusHp: 0, dmgMult: 1, areaMult: 1, bonusRegen: 0 };
    case 'skyelf': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1.09, cdrMult: 1, bonusHp: 0, dmgMult: 1, areaMult: 1, bonusRegen: 0 };
    case 'gnome': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1, cdrMult: 0.92, bonusHp: 0, dmgMult: 1, areaMult: 1, bonusRegen: 0 };
    case 'mechagnome': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1, cdrMult: 0.90, bonusHp: 0, dmgMult: 1, areaMult: 1, bonusRegen: 0 };
    case 'bloodelf': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1, cdrMult: 0.93, bonusHp: 0, dmgMult: 1, areaMult: 1, bonusRegen: 0 };
    case 'draenei': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1, cdrMult: 1, bonusHp: 18, dmgMult: 1, areaMult: 1, bonusRegen: 0 };
    case 'lightforged': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1, cdrMult: 1, bonusHp: 22, dmgMult: 1, areaMult: 1, bonusRegen: 0 };
    case 'pandaren': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1, cdrMult: 1, bonusHp: 24, dmgMult: 1, areaMult: 1, bonusRegen: 0 };
    case 'earthen': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1, cdrMult: 1, bonusHp: 26, dmgMult: 1, areaMult: 1, bonusRegen: 0 };
    case 'kultiran': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1, cdrMult: 1, bonusHp: 28, dmgMult: 1, areaMult: 1, bonusRegen: 0 };
    case 'tauren': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1, cdrMult: 1, bonusHp: 32, dmgMult: 1, areaMult: 1, bonusRegen: 0 };
    case 'highmountain': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1, cdrMult: 1, bonusHp: 34, dmgMult: 1, areaMult: 1, bonusRegen: 0 };
    case 'worgen': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1, cdrMult: 1, bonusHp: 0, dmgMult: 1.08, areaMult: 1, bonusRegen: 0 };
    case 'maghar': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1, cdrMult: 1, bonusHp: 0, dmgMult: 1.09, areaMult: 1, bonusRegen: 0 };
    case 'orc':
    case 'zandalari': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1, cdrMult: 1, bonusHp: 0, dmgMult: 1.10, areaMult: 1, bonusRegen: 0 };
    case 'voidelf': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1, cdrMult: 1, bonusHp: 0, dmgMult: 1, areaMult: 1.07, bonusRegen: 0 };
    case 'nightborne': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1, cdrMult: 1, bonusHp: 0, dmgMult: 1, areaMult: 1.08, bonusRegen: 0 };
    case 'dracthyr': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1, cdrMult: 1, bonusHp: 0, dmgMult: 1, areaMult: 1.10, bonusRegen: 0 };
    case 'undead': return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1, cdrMult: 1, bonusHp: 0, dmgMult: 1, areaMult: 1, bonusRegen: 1.2 };
    case 'goblin': return { xpMult: 1, goldMult: 1.15, bonusArmor: 0, moveMult: 1, cdrMult: 1, bonusHp: 0, dmgMult: 1, areaMult: 1, bonusRegen: 0 };
    case 'vulpera': return { xpMult: 1, goldMult: 1.12, bonusArmor: 0, moveMult: 1, cdrMult: 1, bonusHp: 0, dmgMult: 1, areaMult: 1, bonusRegen: 0 };
    default: return { xpMult: 1, goldMult: 1, bonusArmor: 0, moveMult: 1, cdrMult: 1, bonusHp: 0, dmgMult: 1, areaMult: 1, bonusRegen: 0 };
  }
}

export function spendTalentPoint(
  meta: MetaState,
  clsId: string,
  talentId: string
): boolean {
  if (meta.talentPoints <= 0) return false;
  const found = findTalentNode(clsId, talentId);
  if (!found) return false;
  if (!isTalentUnlocked(meta, clsId, talentId).unlocked) return false;
  if (!meta.talents[clsId]) meta.talents[clsId] = {};
  const cur = meta.talents[clsId][talentId] || 0;
  if (cur >= found.node.max) return false;
  meta.talentPoints -= 1;
  meta.talents[clsId][talentId] = cur + 1;
  return true;
}

export function resetClassTalents(meta: MetaState, clsId: string): number {
  const spent = getClassPointsSpent(meta, clsId);
  if (spent <= 0) return 0;
  meta.talentPoints += spent;
  const tMap = { ...(meta.talents[clsId] || {}) };
  for (const spec of getClassTalentTree(clsId)) {
    for (const node of spec.nodes) {
      delete tMap[node.id];
    }
  }
  meta.talents[clsId] = tMap;
  return spent;
}

export function purchaseArmorPiece(
  meta: MetaState,
  setId: string,
  pieceIndex: number,
  price: number
): boolean {
  const owned = meta.ownedPieces[setId] || [];
  if (owned.includes(pieceIndex)) return false;
  if (meta.gold < price) return false;
  meta.gold -= price;
  meta.ownedPieces[setId] = [...owned, pieceIndex];
  const match = setId.match(/^(.+)_t([1-5])$/);
  if (match) {
    const clsId = match[1];
    const tier = Number(match[2]) as SlotTier;
    if (!meta.equippedPieces) meta.equippedPieces = {};
    if (!meta.equippedPieces[clsId]) meta.equippedPieces[clsId] = {};
    meta.equippedPieces[clsId][pieceIndex] = tier;
  }
  return true;
}

export function toggleOrPurchaseArmorPiece(
  meta: MetaState,
  clsId: string,
  tier: TierNumber,
  pieceIndex: number,
  price: number
): 'bought' | 'equipped' | 'unequipped' | 'insufficient_gold' {
  const setId = `${clsId}_t${tier}`;
  const owned = meta.ownedPieces[setId] || [];
  if (!meta.equippedPieces) meta.equippedPieces = {};
  if (!meta.equippedPieces[clsId]) meta.equippedPieces[clsId] = {};

  if (!owned.includes(pieceIndex)) {
    if (meta.gold < price) return 'insufficient_gold';
    meta.gold -= price;
    meta.ownedPieces[setId] = [...owned, pieceIndex];
    meta.equippedPieces[clsId][pieceIndex] = tier;
    return 'bought';
  }

  const slots = getEquippedArmorSlots(meta.ownedPieces, clsId, meta.equippedPieces);
  if (slots[pieceIndex] === tier) {
    meta.equippedPieces[clsId][pieceIndex] = 0;
    return 'unequipped';
  }
  meta.equippedPieces[clsId][pieceIndex] = tier;
  return 'equipped';
}

export function resolveInitialSelection(meta: MetaState): {
  raceId: string;
  classId: string;
  zoneId: string;
} {
  const classId =
    meta.lastClassId &&
    isClassUnlocked(meta, meta.lastClassId) &&
    WOW_CLASSES.some((c) => c.id === meta.lastClassId)
      ? meta.lastClassId
      : 'warrior';
  const raceId =
    meta.lastRaceId &&
    isRaceUnlocked(meta, meta.lastRaceId) &&
    WOW_RACES.some((r) => r.id === meta.lastRaceId)
      ? meta.lastRaceId
      : 'human';
  const zoneId =
    meta.lastZoneId &&
    isZoneUnlocked(meta, meta.lastZoneId) &&
    ALL_LOCATIONS.some((z) => z.id === meta.lastZoneId)
      ? meta.lastZoneId
      : 'elwynn';
  const resolved = resolveCombo(meta, 'class', raceId, classId);
  return {
    raceId: resolved.raceId,
    classId: resolved.classId,
    zoneId,
  };
}

export function computeAimAngle(
  originX: number,
  originY: number,
  targetX: number,
  targetY: number,
  fallbackAngle = 0
): number {
  const dx = targetX - originX;
  const dy = targetY - originY;
  if (Math.hypot(dx, dy) < 1e-3) {
    return fallbackAngle;
  }
  return Math.atan2(dy, dx);
}

export function isTargetInArc(
  dx: number,
  dy: number,
  range: number,
  targetRadius: number,
  aimAngle: number,
  arcSpan: number,
  pointBlankGrace = 26
): boolean {
  const dist = Math.hypot(dx, dy);
  if (dist > range + targetRadius) return false;
  if (dist <= targetRadius + pointBlankGrace) return true;
  const targetAngle = Math.atan2(dy, dx);
  let diff = targetAngle - aimAngle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return Math.abs(diff) <= arcSpan * 0.5;
}

export const ZONE_COUNTDOWN_SEC = 10;

export function getCountdownWholeSecond(remainingSec: number): number {
  if (!Number.isFinite(remainingSec) || remainingSec <= 0) return 0;
  return Math.min(ZONE_COUNTDOWN_SEC, Math.ceil(remainingSec - 1e-6));
}

export function getCountdownUrgency(secondsLeft: number): 'ready' | 'final' | 'fight' {
  if (!Number.isFinite(secondsLeft) || secondsLeft <= 0) return 'fight';
  return secondsLeft <= 3 ? 'final' : 'ready';
}

export const ZONE_XP_SHARD_VALUE = 2.5;
export const ZONE_BOSS_XP_SHARD_VALUE = 20;
export const DUNGEON_XP_SHARD_MULT = 1.5; // +50% compared to Zone XP
export const HEROIC_XP_SHARD_MULT = 2.5; // +150% compared to Zone XP

export function getXpShardKind(
  isDungeon: boolean,
  difficulty: DungeonDifficulty = 'normal'
): XpShardKind {
  if (!isDungeon) return 'zone';
  return difficulty === 'heroic' ? 'dungeon_heroic' : 'dungeon';
}

export function getXpShardValue(
  isDungeon: boolean,
  isBoss = false,
  difficulty: DungeonDifficulty = 'normal'
): number {
  const base = isBoss ? ZONE_BOSS_XP_SHARD_VALUE : ZONE_XP_SHARD_VALUE;
  if (!isDungeon) return base;
  return difficulty === 'heroic'
    ? base * HEROIC_XP_SHARD_MULT
    : base * DUNGEON_XP_SHARD_MULT;
}

export interface XpShardStyle {
  label: string;
  glow: string;
  core: string;
  highlight: string;
  burst: string;
  rim?: string;
  glowRadius: number;
  halfH: number;
  halfW: number;
  burstCount: number;
}

export function getXpShardStyle(kind: XpShardKind): XpShardStyle {
  if (kind === 'dungeon_heroic') {
    return {
      label: 'Dungeon Heroic XP Shard',
      glow: 'rgba(239,68,68,0.44)',
      core: '#ef4444',
      highlight: '#fee2e2',
      burst: '#f87171',
      rim: '#fca5a5',
      glowRadius: 14,
      halfH: 8.5,
      halfW: 6.5,
      burstCount: 8,
    };
  }
  if (kind === 'dungeon') {
    return {
      label: 'Dungeon XP Shard',
      glow: 'rgba(168,85,247,0.32)',
      core: '#a855f7',
      highlight: '#f3e8ff',
      burst: '#c084fc',
      rim: '#f5d07a',
      glowRadius: 12,
      halfH: 7.5,
      halfW: 6,
      burstCount: 6,
    };
  }
  return {
    label: 'Zone XP Shard',
    glow: 'rgba(56,189,248,0.22)',
    core: '#38bdf8',
    highlight: '#e0f2fe',
    burst: '#38bdf8',
    glowRadius: 9.5,
    halfH: 6,
    halfW: 5,
    burstCount: 4,
  };
}

/**
 * Map a radian angle (0 = right, +PI/2 = down, PI = left, -PI/2 = up) to a
 * cardinal sprite direction with an optional hysteresis margin around diagonals
 * to prevent rapid flickering.
 */
export function angleToCardinalDir(angle: number, prevDir?: CardinalDir): CardinalDir {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const absX = Math.abs(cos);
  const absY = Math.abs(sin);
  const hysteresis = prevDir ? 0.16 : 0;

  if (prevDir === 'left' || prevDir === 'right') {
    if (absY <= absX + hysteresis) {
      return cos >= 0 ? 'right' : 'left';
    }
    return sin >= 0 ? 'down' : 'up';
  }
  if (prevDir === 'up' || prevDir === 'down') {
    if (absX <= absY + hysteresis) {
      return sin >= 0 ? 'down' : 'up';
    }
    return cos >= 0 ? 'right' : 'left';
  }
  if (absX >= absY) {
    return cos >= 0 ? 'right' : 'left';
  }
  return sin >= 0 ? 'down' : 'up';
}

export function vectorToCardinalDir(
  dx: number,
  dy: number,
  prevDir: CardinalDir = 'down'
): CardinalDir {
  if (Math.hypot(dx, dy) < 0.001) return prevDir;
  return angleToCardinalDir(Math.atan2(dy, dx), prevDir);
}

export function cardinalDirToAngle(dir: CardinalDir): number {
  switch (dir) {
    case 'right':
      return 0;
    case 'down':
      return Math.PI * 0.5;
    case 'left':
      return Math.PI;
    case 'up':
      return -Math.PI * 0.5;
  }
}

/**
 * Returns the hero's weapon/hand world offset relative to sprite center so
 * beams, projectiles, and cleave arcs emerge cleanly from the character's
 * held weapon or cast hand across all 4 cardinal directions.
 */
export function getWeaponMountOffset(
  dir: CardinalDir,
  spriteSize: number,
  aimAngle?: number
): { x: number; y: number } {
  const r = spriteSize * 0.34;
  if (dir === 'up') {
    return { x: spriteSize * 0.14, y: -spriteSize * 0.28 };
  }
  if (dir === 'down') {
    return { x: spriteSize * 0.22, y: spriteSize * 0.1 };
  }
  if (dir === 'left') {
    return { x: -r, y: aimAngle !== undefined ? Math.sin(aimAngle) * spriteSize * 0.12 - 2 : -2 };
  }
  return { x: r, y: aimAngle !== undefined ? Math.sin(aimAngle) * spriteSize * 0.12 - 2 : -2 };
}

/**
 * Maps accumulated walk distance to a 4-frame running cycle (0..3).
 * Frame 0 is neutral contact / idle stance.
 */
export function getRunFrame(walkDist: number, moving: boolean): SpriteAnimFrame {
  if (!moving) return 0;
  return (Math.floor(walkDist / 11) % 4) as SpriteAnimFrame;
}

/**
 * Converts remaining attack animation timer into discrete pose frames:
 * 0 = resting, 1 = wind-up/lift, 2 = active strike/release.
 */
export function getAttackPoseFromTimer(timer: number, duration: number): 0 | 1 | 2 {
  if (timer <= 0 || duration <= 0) return 0;
  const elapsedRatio = 1 - Math.max(0, Math.min(1, timer / duration));
  return elapsedRatio < 0.32 ? 1 : 2;
}

