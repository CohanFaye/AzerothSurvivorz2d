import { sfx } from './audio';
import { WOW_ZONES } from './data';
import {
  angleToCardinalDir,
  calculateBossHp,
  calculateEnemyHp,
  calculateXpToNext,
  canCombo,
  CHEST_KILL_INTERVAL,
  commitRunRewardsToMeta,
  computeAimAngle,
  computeClassEffectiveStats,
  computeOnScreenChestPosition,
  formatWholeDamage,
  getAttackPoseFromTimer,
  getClassById,
  getCountdownWholeSecond,
  getDungeonForZone,
  getEnemyArchetype,
  getEnemyStatMultiplier,
  getRaceById,
  getRunFrame,
  getSavedClassLevel,
  getSavedClassSpells,
  getSavedClassUpgrades,
  getSpellById,
  getWeaponMountOffset,
  getXpShardKind,
  getXpShardStyle,
  getXpShardValue,
  getZoneById,
  hasDuplicateUpgradeChoices,
  isDungeonHeroicUnlocked,
  isRaceUnlocked,
  isTargetInArc,
  isZoneCleared,
  MAX_LEVEL,
  pickUpgradeChoices,
  resolveDungeonDifficulty,
  rollCrit,
  UPGRADE_VALUES,
  vectorToCardinalDir,
  ZONE_COUNTDOWN_SEC,
} from './rules';
import { readGamepadInput } from './gamepad';
import {
  drawThemedParticle,
  getClassEffectTheme,
  pickThemeParticleColor,
  renderAoeEffect,
  renderBeamEffect,
  renderCleaveEffect,
  renderNovaOrDashEffect,
  renderProjectileEffect,
} from './classEffects';
import { getBattleIntensity, resolveMusicTrack } from './music';
import {
  clearSavedRun,
  loadAudioPrefs,
  loadSavedMeta,
  persistAudioPrefs,
  persistMeta,
  persistMutedPref,
  persistSavedRun,
  requestPersistentStorage,
  SavedRunSnapshot,
} from './storage';

export { loadSavedMeta, persistMeta };
import { getHeroSprite, getNpcSprite } from './sprites';
import { renderZoneAtmosphere, renderZoneBackdrop } from './terrain';
import {
  CardinalDir,
  DungeonDifficulty,
  EnemyArchetype,
  GameScreenState,
  HudSnapshot,
  MetaState,
  SpellBarSlotSnapshot,
  SpellWithClass,
  SpriteAnimFrame,
  ToastMessage,
  UpgradeChoice,
  XpShardKind,
} from './types';

interface Enemy {
  id: number;
  name: string;
  isBoss: boolean;
  archetype: EnemyArchetype;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  speed: number;
  dmg: number;
  radius: number;
  hitFlash: number;
  phase: number;
  stateTimer: number;
  telegraphTimer: number;
  lungeTimer: number;
  lungeDirX: number;
  lungeDirY: number;
  slamRadius: number;
  koTimer: number;
  koMax: number;
  dead: boolean;
  dir: CardinalDir;
  animDist: number;
}

interface Projectile {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  radius: number;
  dmg: number;
  life: number;
  maxLife: number;
  color: string;
  pierce: number;
  hitIds: Set<number>;
}

interface BeamFx {
  x: number;
  y: number;
  angle: number;
  length: number;
  width: number;
  color: string;
  dur: number;
  maxDur: number;
}

interface AoeFx {
  x: number;
  y: number;
  radius: number;
  dur: number;
  maxDur: number;
  dmg: number;
  tick: number;
  color: string;
  kind: 'cleave' | 'nova' | 'aoe' | 'dash' | 'slam';
  arc?: number;
  facing?: number;
  angle?: number;
}

interface Afterimage {
  x: number;
  y: number;
  facing: number;
  dir: CardinalDir;
  frame: SpriteAnimFrame;
  life: number;
  maxLife: number;
  color: string;
}

interface Gem {
  x: number;
  y: number;
  val: number;
  kind: XpShardKind;
  bobPhase: number;
}

interface Chest {
  x: number;
  y: number;
  bobPhase: number;
  spawnTime: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  drag: number;
  grow: number;
  themed: boolean;
  seed: number;
}

interface RunState {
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
  nextChestKillThreshold: number;
  runGold: number;
  runTalentPoints: number;
  hp: number;
  maxHp: number;
  hpGhost: number;
  bossGhost: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: number;
  dir: CardinalDir;
  aimAngle: number;
  attackTimer: number;
  attackDuration: number;
  raceId: string;
  classId: string;
  zoneId: string;
  dungeonDifficulty: DungeonDifficulty;
  walkDist: number;
  squashX: number;
  squashY: number;
  speed: number;
  pickupRange: number;
  dmgMult: number;
  cdMult: number;
  areaMult: number;
  armor: number;
  regen: number;
  lifesteal: number;
  xpMult: number;
  goldMult: number;
  hitFlash: number;
  invulnTimer: number;
  hitstopTimer: number;
  shakeTrauma: number;
  spellLevels: Record<string, number>;
  spellCdTimers: Record<string, number>;
  upgradeStacks: Record<string, number>;
  pendingLevelUps: number;
  upgradeChoices: UpgradeChoice[];
  levelUpOpen: boolean;
  charModalOpen: boolean;
  enemies: Enemy[];
  projectiles: Projectile[];
  beams: BeamFx[];
  aoes: AoeFx[];
  afterimages: Afterimage[];
  gems: Gem[];
  chests: Chest[];
  texts: FloatingText[];
  spawnTimer: number;
  nextEnemyId: number;
  gameOverVictory: boolean;
  gameOverSummary: string;
  goldRemainder: number;
  countdownRemaining: number;
  lastCountdownSec: number;
  fightFlashTimer: number;
}

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onMetaUpdate: (meta: MetaState) => void;
  onToast: (toast: ToastMessage) => void;
}

const PARTICLE_POOL_SIZE = 320;
const ZONE_DURATION_SEC = 600;

export class AzerothEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;
  private rafId: number | null = null;
  private lastTime = 0;
  private viewW = 1280;
  private viewH = 720;
  private resizeObs: ResizeObserver | null = null;

  private meta: MetaState;
  private selectedClassId = 'warrior';
  private selectedRaceId = 'human';
  private selectedZoneId = 'elwynn';
  private selectedDungeonDifficulty: DungeonDifficulty = 'normal';

  private screen: GameScreenState = 'title';
  private run: RunState | null = null;
  private pausedByUser = false;

  private keys = new Set<string>();
  private touchOrigin: { x: number; y: number } | null = null;
  private touchVec = { x: 0, y: 0 };
  private mouseX = 0;
  private mouseY = 0;
  private hasMouseAim = false;
  private aimMode: 'auto' | 'mouse' | 'gamepad' = 'auto';
  private gamepadAimAngle = 0;
  private gamepadMoveX = 0;
  private gamepadMoveY = 0;
  private gamepadConnected = false;
  private prevGpButtons = {
    start: false,
    select: false,
    confirm: false,
    back: false,
    x: false,
    y: false,
    left: false,
    right: false,
  };
  private focusedUpgradeIndex = 0;
  private onControllerOpenChar: (() => void) | null = null;

  private particles: Particle[];
  private particleCursor = 0;
  private lastHudPush = 0;
  private toastCounter = 0;
  private titleTourTime = 0;
  private runSaveTimer = 0;
  private musicEnabled = true;

  constructor(
    canvas: HTMLCanvasElement,
    initialMeta: MetaState,
    callbacks: EngineCallbacks,
    options?: { deferMusic?: boolean }
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not acquire 2D canvas context');
    this.ctx = context;
    this.meta = initialMeta;
    this.callbacks = callbacks;
    this.musicEnabled = !options?.deferMusic;

    const audioPrefs = loadAudioPrefs();
    sfx.setMuted(audioPrefs.muted);
    sfx.setMusicVolume(audioPrefs.musicVolume);
    sfx.setSfxVolume(audioPrefs.sfxVolume);
    requestPersistentStorage();

    this.particles = Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 3,
      life: 0,
      maxLife: 1,
      color: '#ffffff',
      drag: 0.94,
      grow: 0,
      themed: false,
      seed: 0,
    }));

    this.handleResize();
    this.bindEvents();
    this.syncBodyState();
    this.pushHud(true);

    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  public setSelection(
    raceId: string,
    classId: string,
    zoneId: string,
    dungeonDifficulty: DungeonDifficulty = 'normal'
  ): void {
    this.selectedRaceId = raceId;
    this.selectedClassId = classId;
    this.selectedZoneId = zoneId;
    this.selectedDungeonDifficulty = resolveDungeonDifficulty(
      this.meta,
      zoneId,
      dungeonDifficulty
    );
    this.pushHud(true);
  }

  public setMeta(meta: MetaState): void {
    this.meta = meta;
    persistMeta(this.meta);
    if (this.run) this.applyMetaStatsToRun();
    this.pushHud(true);
  }

  public getMeta(): MetaState {
    return this.meta;
  }

  public getScreen(): GameScreenState {
    return this.screen;
  }

  public toggleMute(): boolean {
    const muted = sfx.toggleMute();
    persistMutedPref(muted);
    this.pushHud(true);
    return muted;
  }

  public setMusicVolume(val: number): void {
    sfx.setMusicVolume(val);
    persistAudioPrefs({
      muted: sfx.isMuted(),
      musicVolume: sfx.getMusicVolume(),
      sfxVolume: sfx.getSfxVolume(),
    });
  }

  public setSfxVolume(val: number): void {
    sfx.setSfxVolume(val);
    persistAudioPrefs({
      muted: sfx.isMuted(),
      musicVolume: sfx.getMusicVolume(),
      sfxVolume: sfx.getSfxVolume(),
    });
  }

  public setCharModalOpen(open: boolean): void {
    if (!this.run) return;
    this.run.charModalOpen = open;
    if (open) this.saveRunCheckpoint();
    this.syncPauseState();
    this.pushHud(true);
  }

  public togglePause(): void {
    if (!this.run || this.screen === 'gameover' || this.screen === 'title') return;
    if (this.run.levelUpOpen || this.run.charModalOpen) return;
    this.pausedByUser = !this.pausedByUser;
    sfx.pause(this.pausedByUser);
    if (this.pausedByUser) this.saveRunCheckpoint();
    this.syncPauseState();
    this.pushHud(true);
  }

  public saveRunCheckpoint(): SavedRunSnapshot | null {
    const r = this.run;
    if (!r || this.screen === 'gameover' || this.screen === 'title') return null;
    const snapshot: SavedRunSnapshot = {
      version: 1,
      savedAt: Date.now(),
      raceId: r.raceId,
      classId: r.classId,
      zoneId: r.zoneId,
      dungeonDifficulty: r.dungeonDifficulty,
      time: r.time,
      zoneDuration: r.zoneDuration,
      bossSpawned: r.bossSpawned,
      bossDefeated: r.bossDefeated,
      zoneUnlockedNext: r.zoneUnlockedNext,
      level: r.level,
      xp: r.xp,
      xpToNext: r.xpToNext,
      kills: r.kills,
      nextTalentKillThreshold: r.nextTalentKillThreshold,
      nextChestKillThreshold: r.nextChestKillThreshold,
      chests: r.chests.map((c) => ({ x: c.x, y: c.y })),
      runGold: r.runGold,
      runTalentPoints: r.runTalentPoints,
      goldRemainder: r.goldRemainder,
      hp: Math.max(1, r.hp),
      maxHp: r.maxHp,
      x: r.x,
      y: r.y,
      facing: r.facing >= 0 ? 1 : -1,
      spellLevels: { ...r.spellLevels },
      upgradeStacks: { ...r.upgradeStacks },
      pendingLevelUps: r.pendingLevelUps,
      upgradeChoices: r.upgradeChoices.map((c) => ({ ...c })),
    };
    persistSavedRun(snapshot);
    return snapshot;
  }

  public flushAllSaves(): void {
    // Every meta mutation already persists immediately via persistMeta().
    // Only flush the active mid-run checkpoint on exit so stale tabs never
    // overwrite newer meta progress or corrupt-recovery backups.
    if (this.run && this.screen !== 'gameover' && this.screen !== 'title') {
      this.saveRunCheckpoint();
    }
  }

  public resumeFromPause(): void {
    if (!this.run || this.screen === 'gameover' || this.screen === 'title') return;
    this.pausedByUser = false;
    this.run.charModalOpen = false;
    sfx.pause(false);
    this.syncPauseState();
    this.pushHud(true);
  }

  private syncPauseState(): void {
    if (!this.run) return;
    const isPaused = this.pausedByUser || this.run.levelUpOpen || this.run.charModalOpen;
    this.screen = isPaused ? 'paused' : 'playing';
    this.syncBodyState();
  }

  private syncBodyState(): void {
    document.body.dataset.state = this.screen;
    this.syncMusic();
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    this.syncMusic();
  }

  public setControllerOpenCharHandler(cb: (() => void) | null): void {
    this.onControllerOpenChar = cb;
  }

  private syncMusic(): void {
    if (!this.musicEnabled) {
      sfx.setMusicTrack('none');
      sfx.setMusicDuck(false);
      return;
    }
    const r = this.run;
    const bossActive = !!r && r.enemies.some((e) => e.isBoss && !e.dead);
    const track = resolveMusicTrack(this.screen, bossActive);
    sfx.setMusicTrack(track);
    sfx.setMusicDuck(this.screen === 'paused' || (!!r && r.countdownRemaining > 0));
    if (r) {
      sfx.setMusicIntensity(getBattleIntensity(r.time, r.kills, bossActive));
    } else {
      sfx.setMusicIntensity(1);
    }
  }

  public skipCountdown(): void {
    const r = this.run;
    if (!r || r.countdownRemaining <= 0) return;
    r.countdownRemaining = 0;
    r.lastCountdownSec = 0;
    r.fightFlashTimer = 0.85;
    sfx.unlock();
    sfx.startRun();
    this.syncMusic();
    this.pushHud(true);
  }

  private emitToast(text: string, tone: ToastMessage['tone'] = 'amber'): void {
    this.toastCounter += 1;
    this.callbacks.onToast({ id: this.toastCounter, text, tone });
  }

  private clearParticles(): void {
    for (let i = 0; i < this.particles.length; i++) {
      this.particles[i].active = false;
    }
  }

  private spawnParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
    life: number,
    color: string,
    drag = 0.92,
    grow = 0,
    themed = false
  ): void {
    const p = this.particles[this.particleCursor];
    this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.size = size;
    p.life = life;
    p.maxLife = life;
    p.color = color;
    p.drag = drag;
    p.grow = grow;
    p.themed = themed;
    p.seed = Math.random();
  }

  private spawnBurst(x: number, y: number, color: string, count: number, speed = 130, size = 3.5): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = speed * (0.45 + Math.random() * 0.75);
      this.spawnParticle(
        x,
        y,
        Math.cos(a) * spd,
        Math.sin(a) * spd,
        size * (0.7 + Math.random() * 0.6),
        0.24 + Math.random() * 0.28,
        color,
        0.9,
        -1.8,
        false
      );
    }
  }

  private spawnThemedBurst(
    x: number,
    y: number,
    classId: string,
    count: number,
    speed = 135,
    size = 4.0,
    lifeBase = 0.34
  ): void {
    const theme = getClassEffectTheme(classId);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = speed * (0.42 + Math.random() * 0.78);
      // Falling motifs (leaves) drift slightly higher on spawn before fluttering downward
      const vyBoost = theme.motif === 'leaves' ? -35 : 0;
      const life = theme.motif === 'leaves' ? lifeBase + 0.45 + Math.random() * 0.35 : lifeBase + Math.random() * 0.26;
      this.spawnParticle(
        x,
        y,
        Math.cos(a) * spd,
        Math.sin(a) * spd + vyBoost,
        size * (0.72 + Math.random() * 0.62),
        life,
        pickThemeParticleColor(classId, i),
        theme.motif === 'leaves' ? 0.94 : 0.9,
        theme.motif === 'leaves' ? -0.6 : -1.5,
        true
      );
    }
  }

  public startRun(difficultyOverride?: DungeonDifficulty): boolean {
    if (!canCombo(this.selectedRaceId, this.selectedClassId) || !isRaceUnlocked(this.meta, this.selectedRaceId)) {
      this.emitToast('Pick an unlocked race compatible with this class.', 'rose');
      return false;
    }
    const cls = getClassById(this.selectedClassId);
    const race = getRaceById(this.selectedRaceId);
    const zone = getZoneById(this.selectedZoneId);
    const requestedDiff = difficultyOverride ?? this.selectedDungeonDifficulty;
    const effectiveDifficulty = resolveDungeonDifficulty(this.meta, zone.id, requestedDiff);
    this.selectedDungeonDifficulty = effectiveDifficulty;
    const startLv = getSavedClassLevel(this.meta, cls.id);
    const savedSpells = getSavedClassSpells(this.meta, cls.id);
    const savedUpgrades = getSavedClassUpgrades(this.meta, cls.id);
    const initialCdTimers: Record<string, number> = {};
    Object.keys(savedSpells).forEach((spId, idx) => {
      initialCdTimers[spId] = 0.15 + idx * 0.08;
    });
    const eff = computeClassEffectiveStats(this.meta, race.id, cls.id, savedUpgrades);
    const maxHp = eff.maxHp;

    this.keys.clear();
    this.touchOrigin = null;
    this.touchVec = { x: 0, y: 0 };
    this.pausedByUser = false;
    this.clearParticles();

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    this.run = {
      time: 0,
      zoneDuration: ZONE_DURATION_SEC,
      bossSpawned: false,
      bossDefeated: false,
      zoneUnlockedNext: false,
      level: startLv,
      xp: 0,
      xpToNext: calculateXpToNext(startLv),
      kills: 0,
      nextTalentKillThreshold: 500,
      nextChestKillThreshold: CHEST_KILL_INTERVAL,
      runGold: 0,
      runTalentPoints: 0,
      hp: maxHp,
      maxHp,
      hpGhost: maxHp,
      bossGhost: 1,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      facing: 1,
      dir: 'down',
      aimAngle: 0,
      attackTimer: 0,
      attackDuration: 0.24,
      raceId: race.id,
      classId: cls.id,
      zoneId: zone.id,
      dungeonDifficulty: effectiveDifficulty,
      walkDist: 0,
      squashX: 1,
      squashY: 1,
      speed: eff.speed,
      pickupRange: eff.pickupRange,
      dmgMult: eff.dmgMult,
      cdMult: eff.cdMult,
      areaMult: eff.areaMult,
      armor: eff.armor,
      regen: eff.regen,
      lifesteal: eff.lifesteal,
      xpMult: eff.xpMult,
      goldMult: eff.goldMult,
      hitFlash: 0,
      invulnTimer: 0,
      hitstopTimer: 0,
      shakeTrauma: 0,
      spellLevels: savedSpells,
      spellCdTimers: initialCdTimers,
      upgradeStacks: savedUpgrades,
      pendingLevelUps: 0,
      upgradeChoices: [],
      levelUpOpen: false,
      charModalOpen: false,
      enemies: [],
      projectiles: [],
      beams: [],
      aoes: [],
      afterimages: [],
      gems: [],
      chests: [],
      texts: [],
      spawnTimer: 0.55,
      nextEnemyId: 1,
      gameOverVictory: false,
      gameOverSummary: '',
      goldRemainder: 0,
      countdownRemaining: ZONE_COUNTDOWN_SEC,
      lastCountdownSec: ZONE_COUNTDOWN_SEC,
      fightFlashTimer: 0,
    };

    this.meta.lastRaceId = race.id;
    this.meta.lastClassId = cls.id;
    this.meta.lastZoneId = zone.id;
    this.meta.lastDungeonDifficulty = effectiveDifficulty;
    this.runSaveTimer = 0;
    persistMeta(this.meta);
    this.saveRunCheckpoint();
    this.callbacks.onMetaUpdate({ ...this.meta });

    this.screen = 'playing';
    this.syncBodyState();
    sfx.unlock();
    sfx.countdownTick(ZONE_COUNTDOWN_SEC);
    this.pushHud(true);
    return true;
  }

  public resumeSavedRun(snapshot: SavedRunSnapshot): boolean {
    const cls = getClassById(snapshot.classId);
    const race = getRaceById(snapshot.raceId);
    const zone = getZoneById(snapshot.zoneId);

    this.selectedRaceId = race.id;
    this.selectedClassId = cls.id;
    this.selectedZoneId = zone.id;
    const effectiveDifficulty = resolveDungeonDifficulty(
      this.meta,
      zone.id,
      snapshot.dungeonDifficulty ?? 'normal'
    );
    this.selectedDungeonDifficulty = effectiveDifficulty;

    const eff = computeClassEffectiveStats(this.meta, race.id, cls.id, snapshot.upgradeStacks);
    const maxHp = Math.max(eff.maxHp, snapshot.maxHp);
    const hp = Math.max(1, Math.min(maxHp, snapshot.hp));
    const initialCdTimers: Record<string, number> = {};
    Object.keys(snapshot.spellLevels).forEach((spId, idx) => {
      initialCdTimers[spId] = 0.25 + idx * 0.1;
    });

    this.keys.clear();
    this.touchOrigin = null;
    this.touchVec = { x: 0, y: 0 };
    this.pausedByUser = false;
    this.clearParticles();

    const needsChoices = snapshot.pendingLevelUps > 0;
    const choices = needsChoices
      ? snapshot.upgradeChoices.length === 3 &&
        !hasDuplicateUpgradeChoices(snapshot.upgradeChoices)
        ? snapshot.upgradeChoices
        : pickUpgradeChoices(cls.id, snapshot.spellLevels)
      : [];

    this.run = {
      time: snapshot.time,
      zoneDuration: snapshot.zoneDuration || ZONE_DURATION_SEC,
      bossSpawned: snapshot.bossSpawned,
      bossDefeated: snapshot.bossDefeated,
      zoneUnlockedNext: snapshot.zoneUnlockedNext,
      level: snapshot.level,
      xp: snapshot.xp,
      xpToNext: snapshot.xpToNext || calculateXpToNext(snapshot.level),
      kills: snapshot.kills,
      nextTalentKillThreshold: snapshot.nextTalentKillThreshold,
      nextChestKillThreshold:
        snapshot.nextChestKillThreshold ??
        Math.max(CHEST_KILL_INTERVAL, (Math.floor(snapshot.kills / CHEST_KILL_INTERVAL) + 1) * CHEST_KILL_INTERVAL),
      runGold: snapshot.runGold,
      runTalentPoints: snapshot.runTalentPoints ?? 0,
      hp,
      maxHp,
      hpGhost: hp,
      bossGhost: 1,
      x: snapshot.x,
      y: snapshot.y,
      vx: 0,
      vy: 0,
      facing: snapshot.facing,
      dir: snapshot.facing < 0 ? 'left' : 'right',
      aimAngle: snapshot.facing >= 0 ? 0 : Math.PI,
      attackTimer: 0,
      attackDuration: 0.24,
      raceId: race.id,
      classId: cls.id,
      zoneId: zone.id,
      dungeonDifficulty: effectiveDifficulty,
      walkDist: 0,
      squashX: 1,
      squashY: 1,
      speed: eff.speed,
      pickupRange: eff.pickupRange,
      dmgMult: eff.dmgMult,
      cdMult: eff.cdMult,
      areaMult: eff.areaMult,
      armor: eff.armor,
      regen: eff.regen,
      lifesteal: eff.lifesteal,
      xpMult: eff.xpMult,
      goldMult: eff.goldMult,
      hitFlash: 0,
      invulnTimer: 1.0,
      hitstopTimer: 0,
      shakeTrauma: 0,
      spellLevels: { ...snapshot.spellLevels },
      spellCdTimers: initialCdTimers,
      upgradeStacks: { ...snapshot.upgradeStacks },
      pendingLevelUps: snapshot.pendingLevelUps,
      upgradeChoices: choices,
      levelUpOpen: needsChoices,
      charModalOpen: false,
      enemies: [],
      projectiles: [],
      beams: [],
      aoes: [],
      afterimages: [],
      gems: [],
      chests: (snapshot.chests || []).map((c) => ({
        x: c.x,
        y: c.y,
        bobPhase: Math.random() * Math.PI * 2,
        spawnTime: snapshot.time,
      })),
      texts: [],
      spawnTimer: 0.7,
      nextEnemyId: 1,
      gameOverVictory: false,
      gameOverSummary: '',
      goldRemainder: snapshot.goldRemainder,
      countdownRemaining: 0,
      lastCountdownSec: 0,
      fightFlashTimer: 0,
    };

    this.meta.lastRaceId = race.id;
    this.meta.lastClassId = cls.id;
    this.meta.lastZoneId = zone.id;
    this.meta.lastDungeonDifficulty = effectiveDifficulty;
    this.runSaveTimer = 0;
    persistMeta(this.meta);
    this.callbacks.onMetaUpdate({ ...this.meta });

    if (snapshot.bossSpawned && !snapshot.bossDefeated) {
      this.spawnEnemy(true);
    }

    this.syncPauseState();
    this.saveRunCheckpoint();
    this.emitToast(`Resumed ${zone.name} run (Lv.${snapshot.level})!`, 'sky');
    this.pushHud(true);
    return true;
  }

  public returnToMenu(): { raceId: string; classId: string; zoneId: string } {
    if (this.run) {
      this.selectedRaceId = this.run.raceId;
      this.selectedClassId = this.run.classId;
      this.selectedZoneId = this.run.zoneId;
    }
    clearSavedRun();
    this.run = null;
    this.pausedByUser = false;
    this.screen = 'title';
    this.keys.clear();
    this.touchOrigin = null;
    this.touchVec = { x: 0, y: 0 };
    this.clearParticles();
    this.syncBodyState();
    this.pushHud(true);
    return {
      raceId: this.selectedRaceId,
      classId: this.selectedClassId,
      zoneId: this.selectedZoneId,
    };
  }

  public applyMetaStatsToRun(): void {
    const r = this.run;
    if (!r) return;
    const eff = computeClassEffectiveStats(this.meta, this.selectedRaceId, this.selectedClassId, r.upgradeStacks);

    const prevMax = r.maxHp;
    r.maxHp = eff.maxHp;
    if (r.maxHp > prevMax) {
      r.hp = Math.min(r.maxHp, r.hp + (r.maxHp - prevMax));
      r.hpGhost = Math.max(r.hpGhost, r.hp);
    }
    r.dmgMult = eff.dmgMult;
    r.cdMult = eff.cdMult;
    r.areaMult = eff.areaMult;
    r.armor = eff.armor;
    r.regen = eff.regen;
    r.lifesteal = eff.lifesteal;
    r.speed = eff.speed;
    r.pickupRange = eff.pickupRange;
    r.xpMult = eff.xpMult;
    r.goldMult = eff.goldMult;
  }

  public chooseUpgrade(index: number): void {
    const r = this.run;
    if (!r || !r.levelUpOpen) return;
    const choice = r.upgradeChoices[index];
    if (!choice) return;

    if (choice.kind === 'core') {
      r.upgradeStacks[choice.id] = (r.upgradeStacks[choice.id] || 0) + 1;
      if (choice.id === 'core_heal') {
        r.hp = Math.min(r.maxHp, r.hp + Math.round(r.maxHp * UPGRADE_VALUES.healPct));
      } else if (choice.id === 'core_hp') {
        r.hp = Math.min(r.maxHp, r.hp + UPGRADE_VALUES.hp);
      }
    } else if (choice.spellId) {
      r.spellLevels[choice.spellId] = (r.spellLevels[choice.spellId] || 0) + 1;
      if (r.spellCdTimers[choice.spellId] === undefined) {
        r.spellCdTimers[choice.spellId] = 0;
      }
    }

    this.applyMetaStatsToRun();
    r.pendingLevelUps = Math.max(0, r.pendingLevelUps - 1);
    sfx.upgradePick();

    if (r.pendingLevelUps > 0) {
      r.upgradeChoices = pickUpgradeChoices(this.selectedClassId, r.spellLevels);
      this.focusedUpgradeIndex = 0;
    } else {
      r.levelUpOpen = false;
      r.upgradeChoices = [];
      this.focusedUpgradeIndex = 0;
    }
    this.syncPauseState();
    this.saveRunCheckpoint();
    this.pushHud(true);
  }

  private handleResize = (): void => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    this.viewW = Math.max(1, Math.round(rect.width || window.innerWidth));
    this.viewH = Math.max(1, Math.round(rect.height || window.innerHeight));
    this.canvas.width = Math.floor(this.viewW * dpr);
    this.canvas.height = Math.floor(this.viewH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
      if (this.screen === 'playing') e.preventDefault();
    }
    this.keys.add(k);

    if (e.repeat) return;

    if (this.screen === 'title' && (k === 'enter' || k === ' ')) {
      if (!(document.activeElement instanceof HTMLButtonElement)) {
        e.preventDefault();
        this.startRun();
      }
      return;
    }

    if (k === 'm') {
      this.toggleMute();
      return;
    }

    if (this.run && this.run.levelUpOpen) {
      if (k === '1') this.chooseUpgrade(0);
      else if (k === '2') this.chooseUpgrade(1);
      else if (k === '3') this.chooseUpgrade(2);
      return;
    }

    if (this.run && this.screen === 'playing' && this.run.countdownRemaining > 0 && (k === ' ' || k === 'enter')) {
      e.preventDefault();
      this.skipCountdown();
      return;
    }

    if ((k === 'escape' || k === 'p') && this.run && this.screen !== 'gameover' && this.screen !== 'title') {
      if (this.run.charModalOpen) {
        return;
      }
      this.togglePause();
    }
    sfx.unlock();
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.key.toLowerCase());
  };

  private handleBlur = (): void => {
    this.keys.clear();
    this.touchOrigin = null;
    this.touchVec = { x: 0, y: 0 };
  };

  private handleMouseMove = (e: MouseEvent): void => {
    const rect = this.canvas.getBoundingClientRect();
    this.mouseX = e.clientX - rect.left;
    this.mouseY = e.clientY - rect.top;
    this.hasMouseAim = true;
    this.aimMode = 'mouse';
  };

  private handleGamepadConnected = (): void => {
    this.gamepadConnected = true;
    this.emitToast('Controller connected (Left Stick Move · Right Stick Aim).', 'sky');
    this.pushHud(true);
  };

  private handleGamepadDisconnected = (): void => {
    const remaining = this.getActiveGamepad();
    this.gamepadConnected = !!remaining;
    if (!remaining) {
      this.gamepadMoveX = 0;
      this.gamepadMoveY = 0;
      if (this.aimMode === 'gamepad') {
        this.aimMode = this.hasMouseAim ? 'mouse' : 'auto';
      }
      this.emitToast('Controller disconnected.', 'amber');
    }
    this.pushHud(true);
  };

  private getActiveGamepad(): Gamepad | null {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return null;
    }
    const pads = navigator.getGamepads();
    for (let i = 0; i < pads.length; i++) {
      const gp = pads[i];
      if (gp && gp.connected) return gp;
    }
    return null;
  }

  private pollGamepad(): void {
    const gp = this.getActiveGamepad();
    if (gp && !this.gamepadConnected) {
      this.gamepadConnected = true;
      this.pushHud(true);
    } else if (!gp && this.gamepadConnected) {
      this.gamepadConnected = false;
      this.gamepadMoveX = 0;
      this.gamepadMoveY = 0;
      if (this.aimMode === 'gamepad') {
        this.aimMode = this.hasMouseAim ? 'mouse' : 'auto';
      }
      this.pushHud(true);
    }

    const input = readGamepadInput(gp);
    this.gamepadMoveX = input.moveX;
    this.gamepadMoveY = input.moveY;

    if (input.aimActive) {
      this.aimMode = 'gamepad';
      this.gamepadAimAngle = input.aimAngle;
      if (this.run && this.screen === 'playing') {
        this.run.aimAngle = input.aimAngle;
        this.run.dir = angleToCardinalDir(input.aimAngle, this.run.dir);
        if (Math.abs(input.aimX) > 0.1) {
          this.run.facing = input.aimX >= 0 ? 1 : -1;
        }
      }
    }

    const leftInput = input.navLeftPressed || input.lbPressed;
    const rightInput = input.navRightPressed || input.rbPressed;

    const startEdge = input.startPressed && !this.prevGpButtons.start;
    const selectEdge = input.selectPressed && !this.prevGpButtons.select;
    const confirmEdge = input.confirmPressed && !this.prevGpButtons.confirm;
    const backEdge = input.backPressed && !this.prevGpButtons.back;
    const xEdge = input.xPressed && !this.prevGpButtons.x;
    const yEdge = input.yPressed && !this.prevGpButtons.y;
    const leftEdge = leftInput && !this.prevGpButtons.left;
    const rightEdge = rightInput && !this.prevGpButtons.right;

    this.prevGpButtons = {
      start: input.startPressed,
      select: input.selectPressed,
      confirm: input.confirmPressed,
      back: input.backPressed,
      x: input.xPressed,
      y: input.yPressed,
      left: leftInput,
      right: rightInput,
    };

    if (this.run && this.run.levelUpOpen) {
      const count = this.run.upgradeChoices.length;
      if (count > 0) {
        if (leftEdge) {
          this.focusedUpgradeIndex = (this.focusedUpgradeIndex + count - 1) % count;
          this.pushHud(true);
        } else if (rightEdge) {
          this.focusedUpgradeIndex = (this.focusedUpgradeIndex + 1) % count;
          this.pushHud(true);
        } else if (confirmEdge) {
          this.chooseUpgrade(this.focusedUpgradeIndex);
        }
      }
      return;
    }

    if (this.screen === 'playing' && this.run && !this.run.charModalOpen) {
      if ((this.run.countdownRemaining ?? 0) > 0 && (confirmEdge || startEdge)) {
        this.skipCountdown();
        return;
      }
      if (startEdge) {
        this.togglePause();
      } else if (xEdge) {
        this.toggleMute();
      } else if (yEdge || selectEdge) {
        this.onControllerOpenChar?.();
      }
      return;
    }

    if (this.screen === 'paused' && this.run && !this.run.charModalOpen && this.pausedByUser) {
      if (startEdge || backEdge) {
        this.resumeFromPause();
      }
    }
  }

  private handleTouchStart = (e: TouchEvent): void => {
    sfx.unlock();
    this.hasMouseAim = false;
    this.aimMode = 'auto';
    if (!this.run || this.screen !== 'playing') return;
    const t = e.touches[0];
    this.touchOrigin = { x: t.clientX, y: t.clientY };
    this.touchVec = { x: 0, y: 0 };
  };

  private handleTouchMove = (e: TouchEvent): void => {
    if (!this.touchOrigin) return;
    const t = e.touches[0];
    const dx = t.clientX - this.touchOrigin.x;
    const dy = t.clientY - this.touchOrigin.y;
    const len = Math.hypot(dx, dy) || 1;
    const mag = Math.min(1, len / 46);
    this.touchVec = { x: (dx / len) * mag, y: (dy / len) * mag };
  };

  private handleTouchEnd = (): void => {
    this.touchOrigin = null;
    this.touchVec = { x: 0, y: 0 };
  };

  private handleVisibilityOrExit = (): void => {
    this.handleBlur();
    if (document.visibilityState === 'hidden') {
      this.flushAllSaves();
    }
  };

  private handlePageExit = (): void => {
    this.flushAllSaves();
  };

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('mousemove', this.handleMouseMove, { passive: true });
    window.addEventListener('blur', this.handleBlur);
    window.addEventListener('pagehide', this.handlePageExit);
    window.addEventListener('beforeunload', this.handlePageExit);
    window.addEventListener('gamepadconnected', this.handleGamepadConnected);
    window.addEventListener('gamepaddisconnected', this.handleGamepadDisconnected);
    document.addEventListener('visibilitychange', this.handleVisibilityOrExit);
    this.canvas.addEventListener('touchstart', this.handleTouchStart, { passive: true });
    this.canvas.addEventListener('touchmove', this.handleTouchMove, { passive: true });
    this.canvas.addEventListener('touchend', this.handleTouchEnd);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObs = new ResizeObserver(this.handleResize);
      this.resizeObs.observe(this.canvas);
    }
  }

  public destroy(): void {
    this.flushAllSaves();
    sfx.setMusicTrack('none');
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('blur', this.handleBlur);
    window.removeEventListener('pagehide', this.handlePageExit);
    window.removeEventListener('beforeunload', this.handlePageExit);
    window.removeEventListener('gamepadconnected', this.handleGamepadConnected);
    window.removeEventListener('gamepaddisconnected', this.handleGamepadDisconnected);
    document.removeEventListener('visibilitychange', this.handleVisibilityOrExit);
    this.canvas.removeEventListener('touchstart', this.handleTouchStart);
    this.canvas.removeEventListener('touchmove', this.handleTouchMove);
    this.canvas.removeEventListener('touchend', this.handleTouchEnd);
    this.resizeObs?.disconnect();
  }

  private spawnText(x: number, y: number, text: string, color: string, scale = 1): void {
    const r = this.run;
    if (!r) return;
    r.texts.push({ x, y, vy: -36, text, color, life: 0.85, maxLife: 0.85, scale });
  }

  private spawnEnemy(isBoss: boolean): void {
    const r = this.run;
    if (!r) return;
    const zone = getZoneById(this.selectedZoneId);
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.max(this.viewW, this.viewH) * 0.56 + 64;
    const ex = r.x + Math.cos(angle) * dist;
    const ey = r.y + Math.sin(angle) * dist;

    const statMult = getEnemyStatMultiplier(!!zone.isDungeon, r.dungeonDifficulty);
    const isHeroic = statMult > 1;

    if (isBoss) {
      sfx.boss();
      sfx.setMusicTrack('boss');
      sfx.setMusicIntensity(4);
      const hp = Math.round(calculateBossHp(r.level) * statMult);
      r.enemies.push({
        id: r.nextEnemyId++,
        name: isHeroic ? `${zone.boss} (Heroic)` : zone.boss,
        isBoss: true,
        archetype: 'brute',
        x: ex,
        y: ey,
        vx: 0,
        vy: 0,
        hp,
        maxHp: hp,
        speed: 80 * statMult,
        dmg: Math.round(28 * statMult),
        radius: 34,
        hitFlash: 0,
        phase: Math.random() * Math.PI * 2,
        stateTimer: 4.5,
        telegraphTimer: 0,
        lungeTimer: 0,
        lungeDirX: 0,
        lungeDirY: 0,
        slamRadius: 120,
        koTimer: 0,
        koMax: 0.55,
        dead: false,
        dir: vectorToCardinalDir(r.x - ex, r.y - ey, 'down'),
        animDist: 0,
      });
      r.bossGhost = 1;
      r.shakeTrauma = Math.min(1, r.shakeTrauma + 0.55);
      this.spawnText(
        r.x,
        r.y - 54,
        `${isHeroic ? 'HEROIC ' : ''}${zone.boss.toUpperCase()} ARRIVES!`,
        isHeroic ? '#ef4444' : '#fb7185',
        1.25
      );
      this.emitToast(
        `${isHeroic ? '[Heroic] ' : ''}${zone.boss} has entered ${zone.name}!`,
        'rose'
      );
      this.pushHud(true);
      return;
    }

    const name = zone.npcs[Math.floor(Math.random() * zone.npcs.length)];
    const arch = getEnemyArchetype(name, false);
    let hp = calculateEnemyHp(r.time);
    let speed = 64 + Math.random() * 28;
    let dmg = (9 + Math.floor(r.time / 45)) * 2;
    let radius = 17;

    if (arch === 'brute') {
      hp = Math.round(hp * 1.48);
      speed *= 0.82;
      dmg = Math.round(dmg * 1.25);
      radius = 21;
    } else if (arch === 'swarmer') {
      hp = Math.round(hp * 0.72);
      speed *= 1.22;
      radius = 14;
    } else if (arch === 'charger') {
      hp = Math.round(hp * 0.96);
      speed *= 1.05;
    } else if (arch === 'weaver') {
      hp = Math.round(hp * 0.92);
      speed *= 0.95;
    }

    if (isHeroic) {
      hp = Math.round(hp * statMult);
      speed *= statMult;
      dmg = Math.round(dmg * statMult);
    }

    r.enemies.push({
      id: r.nextEnemyId++,
      name,
      isBoss: false,
      archetype: arch,
      x: ex,
      y: ey,
      vx: 0,
      vy: 0,
      hp,
      maxHp: hp,
      speed,
      dmg,
      radius,
      hitFlash: 0,
      phase: Math.random() * Math.PI * 2,
      stateTimer: 2.2 + Math.random() * 2.5,
      telegraphTimer: 0,
      lungeTimer: 0,
      lungeDirX: 0,
      lungeDirY: 0,
      slamRadius: 0,
      koTimer: 0,
      koMax: 0.28,
      dead: false,
      dir: vectorToCardinalDir(r.x - ex, r.y - ey, 'down'),
      animDist: Math.random() * 44,
    });
  }

  private damageEnemy(
    e: Enemy,
    dmg: number,
    knockX = 0,
    knockY = 0,
    color = '#fbbf24',
    isMelee = false
  ): void {
    const r = this.run;
    if (!r || e.dead) return;
    const crit = rollCrit(dmg);
    const finalDmg = crit.damage;
    e.hp -= finalDmg;
    e.hitFlash = 0.09;
    if (!e.isBoss && (knockX || knockY)) {
      const kLen = Math.hypot(knockX, knockY) || 1;
      e.x += (knockX / kLen) * 5.5;
      e.y += (knockY / kLen) * 5.5;
    }
    if (crit.isCrit) {
      this.spawnBurst(e.x, e.y, '#fde047', 4, 130, 3.2);
      this.spawnThemedBurst(e.x, e.y, r.classId, 5, 135, 3.8, 0.28);
    } else {
      this.spawnThemedBurst(e.x, e.y, r.classId, e.isBoss ? 5 : 3, 105, 3.2, 0.26);
    }

    const weapon = getClassById(r.classId).weapon;
    const hitKind = isMelee ? 'melee' : 'spell';
    if (crit.isCrit) {
      r.shakeTrauma = Math.min(1, Math.max(r.shakeTrauma + 0.22, 0.58));
      this.spawnText(e.x, e.y - 24, `${formatWholeDamage(finalDmg)}!`, '#fde047', 2.05);
      sfx.crit(hitKind, weapon);
    } else if (e.hp > 0) {
      sfx.hit(hitKind, weapon);
    }

    if (r.lifesteal > 0) {
      r.hp = Math.min(r.maxHp, r.hp + finalDmg * r.lifesteal);
    }

    if (e.hp <= 0) {
      e.dead = true;
      e.koTimer = e.koMax;
      r.kills += 1;

      const goldGainRaw = 1 * r.goldMult;
      r.goldRemainder += goldGainRaw;
      const wholeGold = Math.floor(r.goldRemainder);
      r.goldRemainder -= wholeGold;
      const award = Math.max(1, wholeGold);
      r.runGold += award;

      this.spawnBurst(e.x, e.y, e.isBoss ? '#fbbf24' : '#fde68a', e.isBoss ? 28 : 11, e.isBoss ? 220 : 140, e.isBoss ? 5 : 3.4);
      this.spawnText(e.x, e.y - 12, `+${award}g`, '#fde047', e.isBoss ? 1.3 : 0.95);
      if (e.isBoss) {
        sfx.bossKill();
      } else {
        sfx.enemyKill();
      }

      if (e.isBoss) {
        r.hitstopTimer = 0.08;
        r.shakeTrauma = Math.min(1, r.shakeTrauma + 0.85);
      } else {
        r.shakeTrauma = Math.min(1, r.shakeTrauma + 0.08);
      }

      if (r.kills >= r.nextTalentKillThreshold) {
        r.runTalentPoints += 1;
        r.nextTalentKillThreshold += 500;
        sfx.talentEarned();
        this.spawnText(r.x, r.y - 44, '+1 TALENT POINT!', '#34d399', 1.15);
        this.emitToast('Earned +1 Talent Point! Finish the round to keep it.', 'emerald');
      }

      while (r.kills >= r.nextChestKillThreshold) {
        this.spawnUpgradeChest();
        r.nextChestKillThreshold += CHEST_KILL_INTERVAL;
      }

      if (e.isBoss && !r.bossDefeated) {
        r.bossDefeated = true;
        r.runGold += 250;
        this.finishRun(true);
      } else {
        const isDungeon = !!getZoneById(r.zoneId).isDungeon;
        r.gems.push({
          x: e.x,
          y: e.y,
          val: getXpShardValue(isDungeon, e.isBoss, r.dungeonDifficulty),
          kind: getXpShardKind(isDungeon, r.dungeonDifficulty),
          bobPhase: Math.random() * 6.283,
        });
      }
    }
  }

  private nearestEnemy(): Enemy | null {
    const r = this.run;
    if (!r) return null;
    let best: Enemy | null = null;
    let bestDist = Infinity;
    for (let i = 0; i < r.enemies.length; i++) {
      const e = r.enemies[i];
      if (e.dead) continue;
      const d = Math.hypot(e.x - r.x, e.y - r.y);
      if (d < bestDist) {
        bestDist = d;
        best = e;
      }
    }
    return best;
  }

  private spawnUpgradeChest(): void {
    const r = this.run;
    if (!r) return;
    const pos = computeOnScreenChestPosition(r.x, r.y, this.viewW, this.viewH);
    r.chests.push({ x: pos.x, y: pos.y, bobPhase: 0, spawnTime: r.time });
    this.spawnBurst(pos.x, pos.y, '#fbbf24', 18, 165, 3.8);
    this.spawnText(pos.x, pos.y - 26, 'UPGRADE CHEST!', '#fde047', 1.15);
    sfx.chestSpawn();
    this.emitToast('An Upgrade Chest spawned on screen!', 'amber');
  }

  private getAimAngle(fallbackTarget?: { x: number; y: number } | null): number {
    const r = this.run;
    if (!r) return 0;
    const defaultAngle = r.facing > 0 ? 0 : Math.PI;
    if (this.aimMode === 'gamepad') {
      return this.gamepadAimAngle;
    }
    if (this.aimMode === 'mouse' && this.hasMouseAim) {
      return computeAimAngle(this.viewW * 0.5, this.viewH * 0.5, this.mouseX, this.mouseY, r.aimAngle ?? defaultAngle);
    }
    if (fallbackTarget) {
      return computeAimAngle(r.x, r.y, fallbackTarget.x, fallbackTarget.y, defaultAngle);
    }
    return defaultAngle;
  }

  private castSpell(sp: SpellWithClass): void {
    const r = this.run;
    if (!r) return;
    const lv = r.spellLevels[sp.id] || 1;
    const dmg = sp.dmg * (1 + (lv - 1) * UPGRADE_VALUES.spellRankDmg) * r.dmgMult;
    const area = r.areaMult;
    const weapon = getClassById(r.classId).weapon;
    sfx.cast(sp.kind, weapon);

    const race = getRaceById(r.raceId);
    const heroSpriteSize = Math.round(56 * race.scale);
    r.attackDuration = sp.kind === 'cleave' || sp.kind === 'proj' ? 0.22 : 0.26;
    r.attackTimer = r.attackDuration;

    if (sp.kind === 'cleave') {
      const range = (sp.range || 90) * area;
      const arcSpan = sp.arc || 1.5;
      const angle = this.getAimAngle(this.nearestEnemy());
      const aimFacing = Math.cos(angle) >= 0 ? 1 : -1;
      r.facing = aimFacing;
      r.dir = angleToCardinalDir(angle, r.dir);
      const mount = getWeaponMountOffset(r.dir, heroSpriteSize, angle);
      r.aoes.push({
        x: r.x + mount.x * 0.45,
        y: r.y + mount.y * 0.45,
        radius: range,
        dur: 0.2,
        maxDur: 0.2,
        dmg: 0,
        tick: 99,
        color: sp.color,
        kind: 'cleave',
        arc: arcSpan,
        facing: aimFacing,
        angle,
      });
      r.enemies.forEach((e) => {
        if (e.dead) return;
        const dx = e.x - r.x;
        const dy = e.y - r.y;
        if (isTargetInArc(dx, dy, range, e.radius, angle, arcSpan)) {
          this.damageEnemy(e, dmg, dx, dy, sp.color, true);
        }
      });
      r.squashX = 1.12;
      r.squashY = 0.9;
    } else if (sp.kind === 'dash') {
      const angle = this.hasMouseAim
        ? this.getAimAngle()
        : Math.hypot(r.vx, r.vy) > 5
          ? Math.atan2(r.vy, r.vx)
          : r.facing > 0
            ? 0
            : Math.PI;
      const nx = Math.cos(angle);
      const ny = Math.sin(angle);
      const aimFacing = nx >= 0 ? 1 : -1;
      r.facing = aimFacing;
      r.dir = angleToCardinalDir(angle, r.dir);
      const dashFrame = getRunFrame(r.walkDist, true);
      const dist = sp.range || 210;
      const startX = r.x;
      const startY = r.y;
      const tx = r.x + nx * dist;
      const ty = r.y + ny * dist;

      for (let i = 0; i < 4; i++) {
        const f = i / 4;
        r.afterimages.push({
          x: startX + (tx - startX) * f,
          y: startY + (ty - startY) * f,
          facing: aimFacing,
          dir: r.dir,
          frame: dashFrame,
          life: 0.28 + f * 0.08,
          maxLife: 0.36,
          color: sp.color,
        });
      }
      this.spawnThemedBurst(startX, startY, r.classId, 10, 125, 3.8);
      r.aoes.push({
        x: tx,
        y: ty,
        radius: 82 * area,
        dur: 0.28,
        maxDur: 0.28,
        dmg: 0,
        tick: 99,
        color: sp.color,
        kind: 'dash',
      });
      this.spawnThemedBurst(tx, ty, r.classId, 14, 165, 4.2);
      r.enemies.forEach((e) => {
        if (e.dead) return;
        const dx = e.x - startX;
        const dy = e.y - startY;
        const proj = dx * nx + dy * ny;
        const perp = Math.abs(-dx * ny + dy * nx);
        const alongPath = proj >= -e.radius && proj <= dist + e.radius && perp <= 46 * area + e.radius;
        const atEnd = Math.hypot(e.x - tx, e.y - ty) <= 88 * area + e.radius;
        if (alongPath || atEnd) {
          this.damageEnemy(e, dmg, nx, ny, sp.color, true);
        }
      });
      r.squashX = 1.18;
      r.squashY = 0.86;
      r.shakeTrauma = Math.min(1, r.shakeTrauma + 0.14);
    } else if (sp.kind === 'nova') {
      const rad = (sp.radius || 125) * area;
      r.aoes.push({
        x: r.x,
        y: r.y,
        radius: rad,
        dur: 0.34,
        maxDur: 0.34,
        dmg: 0,
        tick: 99,
        color: sp.color,
        kind: 'nova',
      });
      r.enemies.forEach((e) => {
        if (e.dead) return;
        const dx = e.x - r.x;
        const dy = e.y - r.y;
        if (Math.hypot(dx, dy) <= rad + e.radius) {
          this.damageEnemy(e, dmg, dx, dy, sp.color);
        }
      });
      this.spawnThemedBurst(r.x, r.y, r.classId, 18, 200, 4.2);
      r.squashX = 0.92;
      r.squashY = 1.12;
    } else if (sp.kind === 'aoe') {
      let tx = r.x;
      let ty = r.y;
      const live = r.enemies.filter((e) => !e.dead);
      if (live.length) {
        const target = live[Math.floor(Math.random() * live.length)];
        tx = target.x;
        ty = target.y;
      }
      r.aoes.push({
        x: tx,
        y: ty,
        radius: (sp.radius || 125) * area,
        dur: sp.dur || 2.5,
        maxDur: sp.dur || 2.5,
        dmg: dmg * 0.45,
        tick: 0.35,
        color: sp.color,
        kind: 'aoe',
      });
    } else if (sp.kind === 'beam') {
      const angle = this.getAimAngle(this.nearestEnemy());
      r.facing = Math.cos(angle) >= 0 ? 1 : -1;
      r.dir = angleToCardinalDir(angle, r.dir);
      const mount = getWeaponMountOffset(r.dir, heroSpriteSize, angle);
      const bx = r.x + mount.x;
      const by = r.y + mount.y;
      const length = (sp.range || 260) * area;
      const width = (sp.width || 40) * area;
      r.beams.push({
        x: bx,
        y: by,
        angle,
        length,
        width,
        color: sp.color,
        dur: 0.24,
        maxDur: 0.24,
      });
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      r.enemies.forEach((e) => {
        if (e.dead) return;
        const dx = e.x - bx;
        const dy = e.y - by;
        const proj = dx * cos + dy * sin;
        if (proj < -e.radius || proj > length + e.radius) return;
        const perp = Math.abs(-dx * sin + dy * cos);
        if (perp <= width * 0.5 + e.radius) {
          this.damageEnemy(e, dmg, cos, sin, sp.color);
        }
      });
      r.shakeTrauma = Math.min(1, r.shakeTrauma + 0.14);
    } else {
      const angle = this.getAimAngle(this.nearestEnemy());
      r.facing = Math.cos(angle) >= 0 ? 1 : -1;
      r.dir = angleToCardinalDir(angle, r.dir);
      const mount = getWeaponMountOffset(r.dir, heroSpriteSize, angle);
      const px = r.x + mount.x;
      const py = r.y + mount.y;
      const spd = sp.speed || 460;
      r.projectiles.push({
        x: px,
        y: py,
        prevX: px,
        prevY: py,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        radius: 9.5 * area,
        dmg,
        life: 1.45,
        maxLife: 1.45,
        color: sp.color,
        pierce: 1 + Math.floor(lv / 2),
        hitIds: new Set<number>(),
      });
    }
  }

  private finishRun(victory: boolean): void {
    const r = this.run;
    if (!r || this.screen === 'gameover') return;
    const isVictory = victory || r.bossDefeated;
    r.gameOverVictory = isVictory;
    const zone = getZoneById(this.selectedZoneId);
    const wasZoneCleared = isZoneCleared(this.meta, this.selectedZoneId);
    const wasHeroicUnlocked = zone.isDungeon
      ? isDungeonHeroicUnlocked(this.meta, this.selectedZoneId)
      : false;
    const { zoneUnlockedNext } = commitRunRewardsToMeta(this.meta, {
      classId: this.selectedClassId,
      zoneId: this.selectedZoneId,
      victory: isVictory,
      level: r.level,
      kills: r.kills,
      runGold: r.runGold,
      runTalentPoints: r.runTalentPoints,
      spellLevels: r.spellLevels,
      upgradeStacks: r.upgradeStacks,
      dungeonDifficulty: r.dungeonDifficulty,
    });
    r.zoneUnlockedNext = zoneUnlockedNext;
    clearSavedRun();
    persistMeta(this.meta);
    this.callbacks.onMetaUpdate({ ...this.meta });

    const cls = getClassById(this.selectedClassId);
    const race = getRaceById(this.selectedRaceId);
    const savedLv = getSavedClassLevel(this.meta, cls.id);
    const modePrefix = zone.isDungeon && r.dungeonDifficulty === 'heroic' ? 'Heroic ' : '';

    if (victory || r.bossDefeated) {
      const unlockedNames: string[] = [];
      if (!zone.isDungeon) {
        const nextIdx = WOW_ZONES.findIndex((z) => z.id === this.selectedZoneId) + 1;
        if (r.zoneUnlockedNext && nextIdx > 0 && nextIdx < WOW_ZONES.length) {
          unlockedNames.push(WOW_ZONES[nextIdx].name);
        }
        const linkedDungeon = !wasZoneCleared ? getDungeonForZone(this.selectedZoneId) : null;
        if (linkedDungeon) {
          unlockedNames.push(`${linkedDungeon.name} (Dungeon)`);
        }
      } else if (!wasHeroicUnlocked && isDungeonHeroicUnlocked(this.meta, this.selectedZoneId)) {
        unlockedNames.push(`Heroic mode for ${zone.name}`);
      }
      const nextMsg = unlockedNames.length ? ` Unlocked ${unlockedNames.join(' & ')}.` : '';
      sfx.victory();
      r.gameOverSummary = `${modePrefix}${zone.name} boss defeated! +250g bonus. Lv.${savedLv}, skills & upgrades saved for ${cls.name}.${nextMsg}`;
    } else {
      sfx.defeat();
      r.gameOverSummary = `${race.name} ${cls.name} fell in ${modePrefix}${zone.name}. Unsaved run progress lost; ${cls.name} keeps Lv.${savedLv} & saved build.`;
    }

    this.screen = 'gameover';
    this.syncBodyState();
    this.pushHud(true);
  }

  private updateParticles(dt: number): void {
    const theme = getClassEffectTheme(this.selectedClassId);
    const t = performance.now() * 0.005;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      if (p.themed) {
        p.vy += theme.particleGravity * dt;
        if (theme.particleSway > 0) {
          p.x += Math.sin(t + p.seed * 12) * theme.particleSway * dt;
        }
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy *= Math.pow(p.drag, dt * 60);
      p.size = Math.max(0.4, p.size + p.grow * dt);
    }
  }

  private update(dt: number): void {
    this.updateParticles(dt);

    if (this.screen === 'title') {
      this.titleTourTime += dt;
      return;
    }

    const r = this.run;
    if (!r || this.screen !== 'playing') return;

    // Visual-only timers always tick smoothly even during hitstop
    if (r.hitFlash > 0) r.hitFlash -= dt;
    if (r.attackTimer > 0) r.attackTimer = Math.max(0, r.attackTimer - dt);
    if (r.shakeTrauma > 0) r.shakeTrauma = Math.max(0, r.shakeTrauma - dt * 1.9);
    r.squashX += (1 - r.squashX) * Math.min(1, dt * 14);
    r.squashY += (1 - r.squashY) * Math.min(1, dt * 14);

    // Delayed ghost bars trail smoothly behind actual HP
    if (r.hpGhost > r.hp) {
      r.hpGhost = Math.max(r.hp, r.hpGhost - (r.hpGhost - r.hp) * Math.min(1, dt * 4.2) - dt * 8);
    } else {
      r.hpGhost = r.hp;
    }

    if (r.fightFlashTimer > 0) r.fightFlashTimer = Math.max(0, r.fightFlashTimer - dt);

    if (r.hitstopTimer > 0) {
      r.hitstopTimer -= dt;
      return;
    }

    // Player movement (touch + controller left stick/D-pad + keyboard)
    let ix = this.touchVec.x + this.gamepadMoveX;
    let iy = this.touchVec.y + this.gamepadMoveY;
    if (this.keys.has('w') || this.keys.has('arrowup')) iy -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) iy += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) ix -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) ix += 1;
    const len = Math.hypot(ix, iy);
    if (len > 1) {
      ix /= len;
      iy /= len;
    }
    r.vx = ix * r.speed;
    r.vy = iy * r.speed;
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    const moveStep = Math.hypot(r.vx, r.vy) * dt;
    r.walkDist += moveStep;
    if (this.aimMode === 'gamepad') {
      r.aimAngle = this.gamepadAimAngle;
      r.dir = angleToCardinalDir(this.gamepadAimAngle, r.dir);
      if (Math.abs(Math.cos(this.gamepadAimAngle)) > 0.1) {
        r.facing = Math.cos(this.gamepadAimAngle) >= 0 ? 1 : -1;
      }
    } else if (this.aimMode === 'mouse' && this.hasMouseAim) {
      r.aimAngle = computeAimAngle(this.viewW * 0.5, this.viewH * 0.5, this.mouseX, this.mouseY, r.aimAngle);
      r.dir = angleToCardinalDir(r.aimAngle, r.dir);
      const aimDx = this.mouseX - this.viewW * 0.5;
      if (Math.abs(aimDx) > 4) r.facing = aimDx >= 0 ? 1 : -1;
    } else if (Math.hypot(ix, iy) > 0.05) {
      r.dir = vectorToCardinalDir(ix, iy, r.dir);
      r.aimAngle = Math.atan2(iy, ix);
      if (Math.abs(ix) > 0.05) r.facing = ix > 0 ? 1 : -1;
    }

    // 10-second zone entry prep countdown before combat starts
    if (r.countdownRemaining > 0) {
      r.countdownRemaining = Math.max(0, r.countdownRemaining - dt);
      const sec = getCountdownWholeSecond(r.countdownRemaining);
      if (sec > 0 && sec < r.lastCountdownSec) {
        r.lastCountdownSec = sec;
        sfx.countdownTick(sec);
        this.pushHud(true);
      } else if (sec === 0) {
        r.lastCountdownSec = 0;
        r.fightFlashTimer = 0.85;
        sfx.startRun();
        this.syncMusic();
        this.pushHud(true);
      }
      return;
    }

    r.time += dt;
    this.syncMusic();

    // Regen & invuln
    r.hp = Math.min(r.maxHp, r.hp + r.regen * dt);
    if (r.invulnTimer > 0) r.invulnTimer -= dt;

    // Multi-knob enemy spawning & 10:00 Boss
    r.spawnTimer -= dt;
    const liveEnemies = r.enemies.reduce((acc, e) => acc + (e.dead ? 0 : 1), 0);
    const cap = Math.min(82, 42 + Math.floor(r.time / 18));
    if (r.spawnTimer <= 0 && liveEnemies < cap) {
      this.spawnEnemy(false);
      r.spawnTimer = Math.max(0.28, 1.08 - r.time / 680);
    }
    if (!r.bossSpawned && r.time >= r.zoneDuration) {
      r.bossSpawned = true;
      this.spawnEnemy(true);
    }

    // Auto-cast unlocked spells
    Object.keys(r.spellLevels).forEach((spId) => {
      const sp = getSpellById(spId);
      if (!sp) return;
      r.spellCdTimers[spId] = (r.spellCdTimers[spId] || 0) - dt;
      if (r.spellCdTimers[spId] <= 0) {
        this.castSpell(sp);
        r.spellCdTimers[spId] = sp.cd * r.cdMult;
      }
    });

    // Afterimages
    for (let i = r.afterimages.length - 1; i >= 0; i--) {
      r.afterimages[i].life -= dt;
      if (r.afterimages[i].life <= 0) r.afterimages.splice(i, 1);
    }

    // Beams
    for (let i = r.beams.length - 1; i >= 0; i--) {
      r.beams[i].dur -= dt;
      if (r.beams[i].dur <= 0) r.beams.splice(i, 1);
    }

    // Projectiles
    for (let i = r.projectiles.length - 1; i >= 0; i--) {
      const p = r.projectiles[i];
      p.prevX = p.x;
      p.prevY = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      for (let j = 0; j < r.enemies.length; j++) {
        const e = r.enemies[j];
        if (e.dead || p.hitIds.has(e.id)) continue;
        if (Math.hypot(e.x - p.x, e.y - p.y) <= p.radius + e.radius) {
          p.hitIds.add(e.id);
          this.damageEnemy(e, p.dmg, p.vx, p.vy, p.color);
          p.pierce -= 1;
          if (p.pierce <= 0) {
            p.life = 0;
            break;
          }
        }
      }
      if (p.life <= 0) r.projectiles.splice(i, 1);
    }

    // AoEs
    for (let i = r.aoes.length - 1; i >= 0; i--) {
      const a = r.aoes[i];
      a.dur -= dt;
      if (a.dmg > 0) {
        a.tick -= dt;
        if (a.tick <= 0) {
          a.tick = 0.45;
          if (a.kind === 'aoe') {
            this.spawnThemedBurst(
              a.x + (Math.random() - 0.5) * a.radius * 0.9,
              a.y + (Math.random() - 0.5) * a.radius * 0.9,
              r.classId,
              5,
              75,
              4.0,
              0.42
            );
          }
          r.enemies.forEach((e) => {
            if (!e.dead && Math.hypot(e.x - a.x, e.y - a.y) <= a.radius + e.radius) {
              this.damageEnemy(e, a.dmg, 0, 0, a.color);
            }
          });
        }
      }
      if (a.dur <= 0) r.aoes.splice(i, 1);
    }

    // Enemies with archetype behaviors + KO dissolve + boss slam telegraph
    let bossRef: Enemy | null = null;
    for (let i = r.enemies.length - 1; i >= 0; i--) {
      const e = r.enemies[i];
      if (e.dead) {
        e.koTimer -= dt;
        if (e.koTimer <= 0) r.enemies.splice(i, 1);
        continue;
      }
      if (e.isBoss) bossRef = e;
      if (e.hitFlash > 0) e.hitFlash -= dt;
      e.phase += dt * 4;

      const prevEx = e.x;
      const prevEy = e.y;
      const dx = r.x - e.x;
      const dy = r.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = dx / dist;
      const ny = dy / dist;

      if (e.isBoss) {
        if (e.telegraphTimer > 0) {
          e.telegraphTimer -= dt;
          if (e.telegraphTimer <= 0) {
            r.aoes.push({
              x: e.x,
              y: e.y,
              radius: e.slamRadius,
              dur: 0.32,
              maxDur: 0.32,
              dmg: 0,
              tick: 99,
              color: '#f43f5e',
              kind: 'slam',
            });
            r.shakeTrauma = Math.min(1, r.shakeTrauma + 0.42);
            sfx.bossSlam();
            this.spawnBurst(e.x, e.y, '#fb7185', 18, 210, 4);
            if (dist <= e.slamRadius + 16 && r.invulnTimer <= 0) {
              const taken = formatWholeDamage(e.dmg * 1.15 - r.armor * 0.5, 4);
              r.hp -= taken;
              r.hitFlash = 0.22;
              r.invulnTimer = 0.55;
              sfx.playerHit();
              this.spawnText(r.x, r.y - 26, `-${taken}`, '#f87171', 1.15);
              if (r.hp <= 0) {
                r.hp = 0;
                this.finishRun(false);
                return;
              }
            }
          }
        } else {
          e.stateTimer -= dt;
          e.x += nx * e.speed * dt;
          e.y += ny * e.speed * dt;
          if (e.stateTimer <= 0 && dist < 175) {
            e.telegraphTimer = 0.65;
            e.stateTimer = 4.6;
            sfx.telegraph();
          }
        }
      } else if (e.archetype === 'charger') {
        if (e.lungeTimer > 0) {
          e.lungeTimer -= dt;
          e.x += e.lungeDirX * e.speed * 2.15 * dt;
          e.y += e.lungeDirY * e.speed * 2.15 * dt;
        } else if (e.telegraphTimer > 0) {
          e.telegraphTimer -= dt;
          if (e.telegraphTimer <= 0) {
            e.lungeTimer = 0.28;
            e.stateTimer = 3.2;
          }
        } else {
          e.stateTimer -= dt;
          e.x += nx * e.speed * dt;
          e.y += ny * e.speed * dt;
          if (e.stateTimer <= 0 && dist < 210 && dist > 60) {
            e.telegraphTimer = 0.35;
            e.lungeDirX = nx;
            e.lungeDirY = ny;
          }
        }
      } else if (e.archetype === 'weaver') {
        const strafe = Math.sin(e.phase * 0.7) * 0.55;
        e.x += (nx - ny * strafe) * e.speed * dt;
        e.y += (ny + nx * strafe) * e.speed * dt;
      } else if (e.archetype === 'swarmer') {
        const wobble = Math.sin(e.phase * 1.4) * 0.28;
        e.x += (nx - ny * wobble) * e.speed * dt;
        e.y += (ny + nx * wobble) * e.speed * dt;
      } else {
        e.x += nx * e.speed * dt;
        e.y += ny * e.speed * dt;
      }

      const mdx = e.x - prevEx;
      const mdy = e.y - prevEy;
      const mStep = Math.hypot(mdx, mdy);
      if (mStep > 0.05) {
        e.animDist += mStep;
        e.dir = vectorToCardinalDir(mdx, mdy, e.dir);
      } else {
        e.dir = vectorToCardinalDir(dx, dy, e.dir);
      }

      if (dist < e.radius + 16 && r.invulnTimer <= 0) {
        const taken = formatWholeDamage(e.dmg - r.armor * 0.5, 2);
        r.hp -= taken;
        r.hitFlash = 0.18;
        r.invulnTimer = 0.46;
        r.shakeTrauma = Math.min(1, r.shakeTrauma + 0.32);
        sfx.playerHit();
        this.spawnBurst(r.x, r.y, '#f87171', 8, 120, 3);
        this.spawnText(r.x, r.y - 24, `-${taken}`, '#f87171', 1.05);
        if (r.hp <= 0) {
          r.hp = 0;
          this.finishRun(false);
          return;
        }
      }
    }

    if (bossRef) {
      const targetRatio = Math.max(0, bossRef.hp / bossRef.maxHp);
      if (r.bossGhost > targetRatio) {
        r.bossGhost = Math.max(targetRatio, r.bossGhost - (r.bossGhost - targetRatio) * Math.min(1, dt * 4));
      } else {
        r.bossGhost = targetRatio;
      }
    }

    // XP Gems
    for (let i = r.gems.length - 1; i >= 0; i--) {
      const g = r.gems[i];
      g.bobPhase += dt * 5;
      const dx = r.x - g.x;
      const dy = r.y - g.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < r.pickupRange) {
        const pull = 340 + (1 - dist / r.pickupRange) * 160;
        g.x += (dx / dist) * pull * dt;
        g.y += (dy / dist) * pull * dt;
      }
      if (dist < 22) {
        if (r.level < MAX_LEVEL) {
          r.xp += g.val * r.xpMult;
        }
        sfx.pickup();
        const shardStyle = getXpShardStyle(g.kind);
        this.spawnBurst(g.x, g.y, shardStyle.burst, shardStyle.burstCount, 80, 2.2);
        r.gems.splice(i, 1);
        let leveled = false;
        while (r.level < MAX_LEVEL && r.xp >= r.xpToNext) {
          r.xp -= r.xpToNext;
          r.level += 1;
          r.xpToNext = calculateXpToNext(r.level);
          r.pendingLevelUps += 1;
          leveled = true;
          sfx.levelup();
          this.spawnText(r.x, r.y - 38, `LEVEL ${r.level}!`, '#38bdf8', 1.2);
          this.spawnBurst(r.x, r.y, '#e2b14e', 16, 170, 3.5);
        }
        if (r.level >= MAX_LEVEL) {
          r.xp = 0;
        }
        if (leveled && !r.levelUpOpen) {
          r.levelUpOpen = true;
          this.focusedUpgradeIndex = 0;
          r.upgradeChoices = pickUpgradeChoices(this.selectedClassId, r.spellLevels);
          this.syncPauseState();
          this.saveRunCheckpoint();
          this.pushHud(true);
        }
      }
    }

    // Upgrade Chests (spawned every 100 kills)
    for (let i = r.chests.length - 1; i >= 0; i--) {
      const c = r.chests[i];
      c.bobPhase += dt * 4.5;
      const dist = Math.hypot(r.x - c.x, r.y - c.y);
      if (dist < 34) {
        r.chests.splice(i, 1);
        r.pendingLevelUps += 1;
        sfx.chestOpen();
        this.spawnBurst(c.x, c.y, '#fbbf24', 22, 185, 4);
        this.spawnBurst(c.x, c.y, '#fef08a', 12, 130, 3);
        this.spawnText(r.x, r.y - 42, 'CHEST UPGRADE!', '#f5d07a', 1.25);
        if (!r.levelUpOpen) {
          r.levelUpOpen = true;
          this.focusedUpgradeIndex = 0;
          r.upgradeChoices = pickUpgradeChoices(this.selectedClassId, r.spellLevels);
          this.syncPauseState();
          this.saveRunCheckpoint();
          this.pushHud(true);
        }
      }
    }

    // Floating texts
    for (let i = r.texts.length - 1; i >= 0; i--) {
      const t = r.texts[i];
      t.y += t.vy * dt;
      t.vy *= Math.pow(0.92, dt * 60);
      t.life -= dt;
      if (t.life <= 0) r.texts.splice(i, 1);
    }

    // Periodic autosave checkpoint (every 5 seconds)
    this.runSaveTimer += dt;
    if (this.runSaveTimer >= 5) {
      this.runSaveTimer = 0;
      this.saveRunCheckpoint();
    }
  }

  private render(now: number): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.viewW, this.viewH);

    const zone = getZoneById(this.selectedZoneId);

    // Title screen live world camera tour
    if (this.screen === 'title' || !this.run) {
      const tourX = Math.sin(this.titleTourTime * 0.14) * 420 + this.titleTourTime * 18;
      const tourY = Math.cos(this.titleTourTime * 0.11) * 140;
      renderZoneBackdrop(ctx, zone, tourX, tourY, this.viewW, this.viewH, now);
      renderZoneAtmosphere(ctx, zone, this.viewW, this.viewH, now);
      // Modern obsidian dark scrim over background so menu pops with calm contrast
      ctx.fillStyle = 'rgba(7, 10, 16, 0.36)';
      ctx.fillRect(0, 0, this.viewW, this.viewH);
      return;
    }

    const r = this.run;
    const shake = r.shakeTrauma * r.shakeTrauma * 12;
    const sxOff = shake > 0.1 ? (Math.random() * 2 - 1) * shake : 0;
    const syOff = shake > 0.1 ? (Math.random() * 2 - 1) * shake : 0;
    const camX = r.x - this.viewW * 0.5 + sxOff;
    const camY = r.y - this.viewH * 0.5 + syOff;

    renderZoneBackdrop(ctx, zone, camX, camY, this.viewW, this.viewH, now);

    const heroTheme = getClassEffectTheme(this.selectedClassId);

    // AoEs & ground telegraphs (bespoke class effects; enemy boss slams stay crimson)
    for (let i = 0; i < r.aoes.length; i++) {
      const a = r.aoes[i];
      const ax = a.x - camX;
      const ay = a.y - camY;
      const ratio = Math.max(0, a.dur / a.maxDur);

      if (a.kind === 'slam') {
        const expand = 1 - ratio;
        const rad = a.radius * (0.45 + expand * 0.62);
        ctx.save();
        ctx.globalAlpha = Math.max(0, ratio * 0.35);
        ctx.fillStyle = a.color;
        ctx.beginPath();
        ctx.arc(ax, ay, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = Math.max(0, ratio * 0.92);
        ctx.strokeStyle = a.color;
        ctx.lineWidth = 4 * ratio + 1.5;
        ctx.beginPath();
        ctx.arc(ax, ay, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (a.kind === 'cleave') {
        renderCleaveEffect(ctx, a, ax, ay, ratio, heroTheme, now);
      } else if (a.kind === 'nova' || a.kind === 'dash') {
        renderNovaOrDashEffect(ctx, a, ax, ay, a.radius, ratio, heroTheme, now);
      } else {
        renderAoeEffect(ctx, a, ax, ay, ratio, heroTheme, now);
      }
    }

    // Enemy telegraphs (boss slam ring + charger flash indicator)
    for (let i = 0; i < r.enemies.length; i++) {
      const e = r.enemies[i];
      if (e.dead || e.telegraphTimer <= 0) continue;
      const ex = e.x - camX;
      const ey = e.y - camY;
      ctx.save();
      if (e.isBoss) {
        const prog = 1 - Math.max(0, e.telegraphTimer / 0.65);
        ctx.fillStyle = 'rgba(244, 63, 94, 0.16)';
        ctx.beginPath();
        ctx.arc(ex, ey, e.slamRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(244, 63, 94, 0.28)';
        ctx.beginPath();
        ctx.arc(ex, ey, e.slamRadius * prog, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(ex, ey, e.slamRadius, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ex, ey);
        ctx.lineTo(ex + e.lungeDirX * 52, ey + e.lungeDirY * 52);
        ctx.stroke();
      }
      ctx.restore();
    }

    // XP Shards (Zone: sky-blue · Dungeon: purple+gold +50% XP · Heroic Dungeon: glowing red +150% XP)
    for (let i = 0; i < r.gems.length; i++) {
      const g = r.gems[i];
      const style = getXpShardStyle(g.kind);
      const gx = g.x - camX;
      const gy = g.y - camY + Math.sin(g.bobPhase) * 2.5;
      if (g.kind === 'dungeon_heroic') {
        const pulse = Math.sin(g.bobPhase * 1.6) * 2.2;
        ctx.fillStyle = 'rgba(239,68,68,0.22)';
        ctx.beginPath();
        ctx.arc(gx, gy, style.glowRadius + 4.5 + pulse, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = style.glow;
      ctx.beginPath();
      ctx.arc(gx, gy, style.glowRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = style.core;
      ctx.beginPath();
      ctx.moveTo(gx, gy - style.halfH);
      ctx.lineTo(gx + style.halfW, gy);
      ctx.lineTo(gx, gy + style.halfH);
      ctx.lineTo(gx - style.halfW, gy);
      ctx.closePath();
      ctx.fill();
      if (style.rim) {
        ctx.strokeStyle = style.rim;
        ctx.lineWidth = g.kind === 'dungeon_heroic' ? 1.35 : 1.1;
        ctx.stroke();
      }
      ctx.fillStyle = style.highlight;
      ctx.fillRect(gx - 1.5, gy - 2, 3, 2);
    }

    // Beams (bespoke per-class effects)
    for (let i = 0; i < r.beams.length; i++) {
      const b = r.beams[i];
      const ratio = Math.max(0, b.dur / b.maxDur);
      renderBeamEffect(ctx, b, b.x - camX, b.y - camY, ratio, heroTheme, now);
    }

    // Projectiles with crisp trails & bespoke per-class silhouettes
    for (let i = 0; i < r.projectiles.length; i++) {
      const p = r.projectiles[i];
      renderProjectileEffect(ctx, p, p.x - camX, p.y - camY, heroTheme, now);
    }

    // Dash afterimages (preserve exact 4-direction facing & running stride)
    const cls = getClassById(this.selectedClassId);
    const race = getRaceById(this.selectedRaceId);
    const moving = Math.hypot(r.vx, r.vy) > 5;
    const heroFrame = getRunFrame(r.walkDist, moving);
    const attackPose = getAttackPoseFromTimer(r.attackTimer, r.attackDuration);
    const heroSpr = getHeroSprite(
      this.selectedRaceId,
      this.selectedClassId,
      this.meta.ownedPieces,
      undefined,
      this.meta.equippedPieces,
      r.dir,
      heroFrame,
      attackPose
    );
    const hSize = Math.round(56 * race.scale);
    for (let i = 0; i < r.afterimages.length; i++) {
      const ai = r.afterimages[i];
      const aiSpr = getHeroSprite(
        this.selectedRaceId,
        this.selectedClassId,
        this.meta.ownedPieces,
        undefined,
        this.meta.equippedPieces,
        ai.dir,
        ai.frame,
        attackPose
      );
      ctx.save();
      ctx.globalAlpha = (ai.life / ai.maxLife) * 0.45;
      ctx.translate(ai.x - camX, ai.y - camY);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(aiSpr, -hSize * 0.5, -hSize * 0.55, hSize, hSize);
      ctx.restore();
    }

    // Enemies (4 cardinal directions + animated running cycles)
    for (let i = 0; i < r.enemies.length; i++) {
      const e = r.enemies[i];
      const enemyFrame = e.dead ? 0 : getRunFrame(e.animDist, true);
      const spr = getNpcSprite(e.name, e.isBoss, e.dir, enemyFrame);
      const baseSize = e.isBoss ? 86 : e.archetype === 'brute' ? 52 : 46;
      const sx = e.x - camX;
      const sy = e.y - camY;
      if (sx < -100 || sx > this.viewW + 100 || sy < -100 || sy > this.viewH + 100) continue;

      if (e.isBoss && !e.dead) {
        ctx.save();
        ctx.strokeStyle = 'rgba(226, 177, 78, 0.8)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(sx, sy + baseSize * 0.34, 38, 13, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(sx, sy);
      if (e.dead) {
        const koRatio = Math.max(0, e.koTimer / e.koMax);
        ctx.globalAlpha = koRatio;
        ctx.scale(1 + (1 - koRatio) * 0.16, koRatio * 0.85 + 0.15);
      } else {
        const wobble = Math.sin(e.phase) * 1.4;
        ctx.translate(0, wobble);
      }
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(spr, -baseSize * 0.5, -baseSize * 0.5, baseSize, baseSize);
      if (e.hitFlash > 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.62)';
        ctx.fillRect(-baseSize * 0.38, -baseSize * 0.4, baseSize * 0.76, baseSize * 0.8);
      }
      ctx.restore();

      // Tiny subtle HP bar on injured non-boss brutes
      if (!e.dead && !e.isBoss && e.hp < e.maxHp && e.archetype === 'brute') {
        const bw = 30;
        const pct = Math.max(0, e.hp / e.maxHp);
        ctx.fillStyle = 'rgba(9,12,18,0.8)';
        ctx.fillRect(sx - bw * 0.5, sy - baseSize * 0.58, bw, 4);
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(sx - bw * 0.5, sy - baseSize * 0.58, bw * pct, 4);
      }
    }

    // Hero class aura ring + sprite with distance-synced bob & squash-and-stretch
    const bob = moving ? Math.abs(Math.sin(r.walkDist * 0.065)) * -3.5 : Math.sin(now * 0.004) * 1.0;

    ctx.save();
    ctx.strokeStyle = heroTheme.motif === 'black_neon' ? '#00f5ff' : cls.color;
    if (heroTheme.motif === 'black_neon' || heroTheme.motif === 'neon_glaive' || heroTheme.motif === 'tri_unholy') {
      ctx.shadowColor = heroTheme.glow;
      ctx.shadowBlur = 10;
    }
    ctx.globalAlpha = heroTheme.motif === 'black_neon' ? 0.85 : 0.58;
    ctx.lineWidth = heroTheme.motif === 'black_neon' ? 2.6 : 2.1;
    ctx.beginPath();
    ctx.ellipse(r.x - camX, r.y - camY + hSize * 0.34, hSize * 0.35, hSize * 0.13, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (heroTheme.motif === 'tri_unholy') {
      ctx.strokeStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(r.x - camX, r.y - camY + hSize * 0.34, hSize * 0.41, hSize * 0.16, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#39ff14';
      ctx.beginPath();
      ctx.ellipse(r.x - camX, r.y - camY + hSize * 0.34, hSize * 0.29, hSize * 0.1, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (heroTheme.motif === 'leaves') {
      ctx.strokeStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(r.x - camX, r.y - camY + hSize * 0.34, hSize * 0.41, hSize * 0.16, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Subtle directional mouse / right-stick aim chevron around hero
    if ((this.aimMode === 'mouse' && this.hasMouseAim) || this.aimMode === 'gamepad') {
      if (this.screen === 'playing') {
      const ang = r.aimAngle;
      const dist = hSize * 0.62;
      const ax = r.x - camX + Math.cos(ang) * dist;
      const ay = r.y - camY + Math.sin(ang) * dist;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(ang);
      ctx.fillStyle = 'rgba(245, 208, 122, 0.82)';
      ctx.strokeStyle = 'rgba(9, 13, 21, 0.78)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(7, 0);
      ctx.lineTo(-4, -5);
      ctx.lineTo(-1.5, 0);
      ctx.lineTo(-4, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      }
    }

    ctx.save();
    ctx.translate(r.x - camX, r.y - camY + bob);
    ctx.scale(r.squashX, r.squashY);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(heroSpr, -hSize * 0.5, -hSize * 0.55, hSize, hSize);
    if (r.hitFlash > 0) {
      ctx.fillStyle = 'rgba(248,113,113,0.5)';
      ctx.fillRect(-hSize * 0.38, -hSize * 0.4, hSize * 0.76, hSize * 0.8);
    }
    ctx.restore();

    // Upgrade Chests (every 100 kills) + off-screen directional indicator
    for (let i = 0; i < r.chests.length; i++) {
      const c = r.chests[i];
      const cx = c.x - camX;
      const cy = c.y - camY;
      const onScreen = cx >= -24 && cx <= this.viewW + 24 && cy >= -24 && cy <= this.viewH + 24;
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.008 + c.bobPhase);

      if (onScreen) {
        const cBob = Math.sin(c.bobPhase) * 3.2;
        ctx.save();
        // Ground golden aura ring
        ctx.fillStyle = `rgba(245, 208, 122, ${0.14 + pulse * 0.14})`;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 12, 24 + pulse * 4, 10 + pulse * 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(253, 224, 71, ${0.55 + pulse * 0.35})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 12, 21 + pulse * 3, 8.5 + pulse * 1.5, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Treasure Chest sprite (pixel-crisp wooden chest with gold trim & iron bands)
        const y0 = cy - 4 + cBob;
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(cx - 14, cy + 9, 28, 5);
        // Chest body
        ctx.fillStyle = '#5c3317';
        ctx.fillRect(cx - 15, y0 - 2, 30, 14);
        // Chest arched lid
        ctx.fillStyle = '#7c4720';
        ctx.fillRect(cx - 15, y0 - 11, 30, 10);
        ctx.fillStyle = '#9a5b2b';
        ctx.fillRect(cx - 13, y0 - 13, 26, 4);
        // Gold horizontal trim & seam
        ctx.fillStyle = '#eab308';
        ctx.fillRect(cx - 16, y0 - 3, 32, 3);
        ctx.fillRect(cx - 16, y0 + 10, 32, 2);
        ctx.fillRect(cx - 16, y0 - 11, 2, 23);
        ctx.fillRect(cx + 14, y0 - 11, 2, 23);
        // Gold vertical straps
        ctx.fillStyle = '#facc15';
        ctx.fillRect(cx - 9, y0 - 12, 3, 24);
        ctx.fillRect(cx + 6, y0 - 12, 3, 24);
        // Center lockplate & keyhole
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(cx - 3.5, y0 - 5, 7, 8);
        ctx.fillStyle = '#1e1b18';
        ctx.fillRect(cx - 1, y0 - 2, 2, 3);
        // Dark crisp outline
        ctx.strokeStyle = '#1c1208';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - 15.5, y0 - 11.5, 31, 24);

        // Twinkling sparkle above chest
        const spY = y0 - 19 - pulse * 4;
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(cx - 1, spY - 3, 2, 6);
        ctx.fillRect(cx - 3, spY - 1, 6, 2);
        ctx.restore();
      } else {
        // Off-screen edge pointer so uncollected chests are easy to find
        const ang = Math.atan2(c.y - r.y, c.x - r.x);
        const pad = 42;
        const ex = Math.max(pad, Math.min(this.viewW - pad, this.viewW * 0.5 + Math.cos(ang) * (this.viewW * 0.45)));
        const ey = Math.max(96, Math.min(this.viewH - 96, this.viewH * 0.5 + Math.sin(ang) * (this.viewH * 0.42)));
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(ang);
        ctx.fillStyle = `rgba(250, 204, 21, ${0.78 + pulse * 0.22})`;
        ctx.strokeStyle = 'rgba(12, 10, 8, 0.9)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(-6, -6);
        ctx.lineTo(-3, 0);
        ctx.lineTo(-6, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // Pooled particles (class-themed motifs for spell/attack VFX, crisp circles for pickups/gold)
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      const alpha = Math.max(0, p.life / p.maxLife);
      if (p.themed) {
        drawThemedParticle(
          ctx,
          p.x - camX,
          p.y - camY,
          p.size,
          alpha,
          p.color,
          heroTheme.motif,
          p.seed,
          p.vx,
          p.vy,
          now
        );
      } else {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x - camX, p.y - camY, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Floating Combat / Gold Texts
    for (let i = 0; i < r.texts.length; i++) {
      const t = r.texts[i];
      const lifeRatio = Math.max(0, t.life / t.maxLife);
      const isCritText = t.scale >= 1.6;
      const age = t.maxLife - t.life;
      const popScale = isCritText && age < 0.14 ? 1.32 - (age / 0.14) * 0.32 : 1;
      ctx.save();
      ctx.translate(t.x - camX, t.y - camY);
      ctx.scale(popScale, popScale);
      ctx.globalAlpha = isCritText ? Math.min(1, lifeRatio * 1.35) : lifeRatio;
      const pxSize = Math.round(13 * t.scale);
      ctx.font = `${isCritText ? 900 : 700} ${pxSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = isCritText ? Math.max(4.5, pxSize * 0.2) : 3.5;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(6, 9, 15, 0.94)';
      ctx.strokeText(t.text, 0, 0);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, 0, 0);
      ctx.restore();
    }

    renderZoneAtmosphere(ctx, zone, this.viewW, this.viewH, now);

    // Subtle critical low-HP red peripheral vignette
    const hpRatio = r.hp / r.maxHp;
    if (hpRatio < 0.3 && r.hp > 0) {
      const pulse = 0.14 + Math.sin(now * 0.009) * 0.08;
      const danger = ctx.createRadialGradient(
        this.viewW * 0.5,
        this.viewH * 0.5,
        Math.min(this.viewW, this.viewH) * 0.25,
        this.viewW * 0.5,
        this.viewH * 0.5,
        Math.max(this.viewW, this.viewH) * 0.72
      );
      danger.addColorStop(0, 'rgba(220,38,38,0)');
      danger.addColorStop(1, `rgba(220,38,38,${pulse})`);
      ctx.fillStyle = danger;
      ctx.fillRect(0, 0, this.viewW, this.viewH);
    }
  }

  private pushHud(force = false): void {
    const now = performance.now();
    if (!force && now - this.lastHudPush < 80) return;
    this.lastHudPush = now;

    const cls = getClassById(this.selectedClassId);
    const race = getRaceById(this.selectedRaceId);
    const zone = getZoneById(this.selectedZoneId);
    const savedClassLevel = getSavedClassLevel(this.meta, cls.id);

    if (!this.run) {
      this.callbacks.onHudUpdate({
        screen: this.screen,
        heroName: `${race.name} ${cls.name}`,
        raceId: race.id,
        classId: cls.id,
        classColor: cls.color,
        zoneId: zone.id,
        zoneName: zone.name,
        level: savedClassLevel,
        xp: 0,
        xpToNext: calculateXpToNext(savedClassLevel),
        hp: cls.hp,
        maxHp: cls.hp,
        hpGhost: cls.hp,
        runGold: 0,
        bankGold: this.meta.gold,
        kills: 0,
        talentPoints: this.meta.talentPoints,
        time: 0,
        zoneDuration: ZONE_DURATION_SEC,
        bossActive: false,
        bossName: zone.boss,
        bossHp: 1,
        bossMaxHp: 1,
        bossGhost: 1,
        spells: [],
        pendingLevelUps: 0,
        upgradeChoices: [],
        gameOverVictory: false,
        gameOverSummary: '',
        muted: sfx.isMuted(),
        savedClassLevel,
        armor: 0,
        dmgMult: 1,
        areaMult: 1,
        cdMult: 1,
        regen: 0,
        lifesteal: 0,
        speed: 175,
        focusedUpgradeIndex: 0,
        gamepadConnected: this.gamepadConnected,
        countdownRemaining: 0,
        countdownTotal: ZONE_COUNTDOWN_SEC,
        fightFlashTimer: 0,
        isDungeon: !!zone.isDungeon,
        dungeonDifficulty: resolveDungeonDifficulty(
          this.meta,
          zone.id,
          this.selectedDungeonDifficulty
        ),
      });
      return;
    }

    const r = this.run;
    const boss = r.enemies.find((e) => e.isBoss && !e.dead);
    const spells: SpellBarSlotSnapshot[] = Object.keys(r.spellLevels)
      .map((spId) => {
        const sp = getSpellById(spId);
        if (!sp) return null;
        return {
          id: sp.id,
          name: sp.name,
          kind: sp.kind,
          classId: sp.classId,
          classColor: sp.classColor,
          color: sp.color,
          level: r.spellLevels[spId],
          remaining: Math.max(0, r.spellCdTimers[spId] || 0),
          cooldown: Math.max(0.1, sp.cd * r.cdMult),
        };
      })
      .filter((s): s is SpellBarSlotSnapshot => s !== null);

    this.callbacks.onHudUpdate({
      screen: this.screen,
      heroName: `${race.name} ${cls.name}`,
      raceId: race.id,
      classId: cls.id,
      classColor: cls.color,
      zoneId: zone.id,
      zoneName: zone.name,
      level: r.level,
      xp: r.xp,
      xpToNext: r.xpToNext,
      hp: r.hp,
      maxHp: r.maxHp,
      hpGhost: r.hpGhost,
      runGold: r.runGold,
      bankGold: this.meta.gold,
      kills: r.kills,
      talentPoints: this.meta.talentPoints + r.runTalentPoints,
      time: r.time,
      zoneDuration: r.zoneDuration,
      bossActive: !!boss,
      bossName: zone.boss,
      bossHp: boss ? boss.hp : 0,
      bossMaxHp: boss ? boss.maxHp : 1,
      bossGhost: r.bossGhost,
      spells,
      pendingLevelUps: r.pendingLevelUps,
      upgradeChoices: r.upgradeChoices,
      gameOverVictory: r.gameOverVictory,
      gameOverSummary: r.gameOverSummary,
      muted: sfx.isMuted(),
      savedClassLevel,
      armor: r.armor,
      dmgMult: r.dmgMult,
      areaMult: r.areaMult,
      cdMult: r.cdMult,
      regen: r.regen,
      lifesteal: r.lifesteal,
      speed: r.speed,
      focusedUpgradeIndex: this.focusedUpgradeIndex,
      gamepadConnected: this.gamepadConnected,
      countdownRemaining: r.countdownRemaining,
      countdownTotal: ZONE_COUNTDOWN_SEC,
      fightFlashTimer: r.fightFlashTimer,
      isDungeon: !!zone.isDungeon,
      dungeonDifficulty: r.dungeonDifficulty,
    });
  }

  private loop = (now: number): void => {
    const dt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.pollGamepad();
    this.update(dt);
    this.render(now);
    if (this.run && this.screen === 'playing') {
      this.pushHud(false);
    }
    this.rafId = requestAnimationFrame(this.loop);
  };
}
