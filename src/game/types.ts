export type SpellKind = 'cleave' | 'dash' | 'nova' | 'aoe' | 'beam' | 'proj';

export type CardinalDir = 'down' | 'up' | 'left' | 'right';

export type SpriteAnimFrame = 0 | 1 | 2 | 3;

export interface SpellDef {
  id: string;
  name: string;
  kind: SpellKind;
  cd: number;
  dmg: number;
  range?: number;
  arc?: number;
  radius?: number;
  width?: number;
  dur?: number;
  speed?: number;
  color: string;
}

export interface SpellWithClass extends SpellDef {
  classId: string;
  className: string;
  classIcon: string;
  classColor: string;
}

export interface ClassDef {
  id: string;
  name: string;
  icon: string;
  role: string;
  color: string;
  hp: number;
  weapon: 'axe' | 'hammer' | 'runeblade' | 'warglaive' | 'dagger' | 'staff' | 'bow';
  spells: SpellDef[];
}

export type Faction = 'Alliance' | 'Horde' | 'Neutral' | 'Skyborne';

export interface RaceDef {
  id: string;
  name: string;
  faction: Faction;
  icon: string;
  bonus: string;
  scale: number;
  skin: string;
  hair: string;
  beard?: boolean;
  ears?: 'long';
  horns?: boolean;
  tail?: boolean;
  snout?: boolean;
  wide?: boolean;
  cyber?: boolean;
  tusks?: boolean;
  bone?: boolean;
  antlers?: boolean;
  wings?: boolean;
  wingStyle?: 'feathered';
  quills?: boolean;
}

export interface ZoneDef {
  id: string;
  name: string;
  continent: string;
  boss: string;
  ground: string;
  groundAlt: string;
  road: string;
  tree: string;
  vig: string;
  npcs: string[];
  isDungeon?: boolean;
  requiredZoneId?: string;
}

export interface TalentDef {
  id: string;
  spec: string;
  name: string;
  desc: string;
  max: number;
  row: 0 | 1 | 2;
  col: 0 | 1 | 2;
  req?: string;
  reqAny?: string[];
  requiresSpecPts?: number;
  icon: string;
  effects: Partial<MetaBonuses>;
}

export interface TalentSpecDef {
  id: string;
  name: string;
  color: string;
  tagline: string;
  nodes: TalentDef[];
}

export type ArmorTier = 1 | 2 | 3 | 4 | 5;
export type ArmorSlotTier = 0 | ArmorTier;

export interface ArmorSetDef {
  id: string;
  tier: ArmorTier;
  price: number;
  name: string;
  pieces: string[];
  b2: string;
  b4: string;
  weaponBonus: string;
}

export interface CoreUpgradeDef {
  id: string;
  name: string;
  desc: string;
  icon: string;
  color: string;
}

export interface UpgradeChoice {
  id: string;
  name: string;
  desc: string;
  icon: string;
  color: string;
  isNewSkill: boolean;
  kind: 'core' | 'spell';
  spellId?: string;
  spellKind?: SpellKind;
}

export interface ClassSavedStats {
  zonesCleared: number;
  bestLevel: number;
  totalKills: number;
  totalGoldEarned: number;
  runsCompleted: number;
  runsAttempted: number;
  lastClearedZoneId?: string;
}

export interface MetaState {
  gold: number;
  ownedPieces: Record<string, number[]>;
  equippedPieces?: Record<string, Record<number, ArmorSlotTier>>;
  unlockedRaces: string[];
  unlockedClasses: string[];
  unlockedZones: string[];
  clearedZones?: string[];
  clearedHeroicDungeons?: string[];
  classSavedLevels: Record<string, number>;
  classSavedSpells?: Record<string, Record<string, number>>;
  classSavedUpgrades?: Record<string, Record<string, number>>;
  classStats?: Record<string, ClassSavedStats>;
  talentPoints: number;
  talents: Record<string, Record<string, number>>;
  lastRaceId?: string;
  lastClassId?: string;
  lastZoneId?: string;
  lastDungeonDifficulty?: DungeonDifficulty;
}

export interface MetaBonuses {
  dmg: number;
  cd: number;
  area: number;
  spd: number;
  hp: number;
  armor: number;
  regen: number;
  leech: number;
}

export type GameScreenState = 'title' | 'playing' | 'paused' | 'gameover';

export type EnemyArchetype = 'chaser' | 'swarmer' | 'brute' | 'charger' | 'weaver';

export type DungeonDifficulty = 'normal' | 'heroic';

export type XpShardKind = 'zone' | 'dungeon' | 'dungeon_heroic';

export interface SpellBarSlotSnapshot {
  id: string;
  name: string;
  kind: SpellKind;
  classId: string;
  classColor: string;
  color: string;
  level: number;
  remaining: number;
  cooldown: number;
}

export interface HudSnapshot {
  screen: GameScreenState;
  heroName: string;
  raceId: string;
  classId: string;
  classColor: string;
  zoneId: string;
  zoneName: string;
  level: number;
  xp: number;
  xpToNext: number;
  hp: number;
  maxHp: number;
  hpGhost: number;
  runGold: number;
  bankGold: number;
  kills: number;
  talentPoints: number;
  time: number;
  zoneDuration: number;
  bossActive: boolean;
  bossName: string;
  bossHp: number;
  bossMaxHp: number;
  bossGhost: number;
  spells: SpellBarSlotSnapshot[];
  pendingLevelUps: number;
  upgradeChoices: UpgradeChoice[];
  gameOverVictory: boolean;
  gameOverSummary: string;
  muted: boolean;
  savedClassLevel: number;
  armor: number;
  dmgMult: number;
  areaMult: number;
  cdMult: number;
  regen: number;
  lifesteal: number;
  speed: number;
  focusedUpgradeIndex?: number;
  gamepadConnected?: boolean;
  countdownRemaining?: number;
  countdownTotal?: number;
  fightFlashTimer?: number;
  isDungeon?: boolean;
  dungeonDifficulty?: DungeonDifficulty;
}

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'amber' | 'emerald' | 'rose' | 'sky';
}

export interface ZoneTheme {
  t: string[];
  l: string[];
  d: 'grass' | 'dry' | 'moss' | 'crack' | 'sand' | 'snow';
  a: 'leaf' | 'dust' | 'fog' | 'ember' | 'wisp' | 'void' | 'spore' | 'snow' | 'mana';
}
