/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { DungeonDifficultyModal } from './components/DungeonDifficultyModal';
import { GameHud } from './components/GameHud';
import {
  CharacterModal,
  ConfirmModal,
  ConfirmModalAvailability,
  ConfirmModalDetail,
  GameOverModal,
  LevelUpModal,
  PauseModal,
} from './components/Modals';
import { StartScreen } from './components/StartScreen';
import { LoadingScreen } from './components/LoadingScreen';
import { WebsiteHome } from './components/WebsiteHome';
import {
  ARMOR_SET_BONUS_SLOTS,
  ARMOR_SLOT_LABEL_BY_INDEX,
  getEquippedArmorSlots,
  getExtraSlotBonus,
} from './game/armor';
import { sfx } from './game/audio';
import { AzerothEngine, loadSavedMeta, persistMeta } from './game/engine';
import {
  buildArmorSets,
  getClassById,
  getCompatibleClassesForRace,
  getCompatibleRacesForClass,
  getRaceById,
  getRequiredZoneForDungeon,
  getSavedClassLevel,
  getZoneById,
  isClassUnlocked,
  isRaceUnlocked,
  isZoneUnlocked,
  resetClassTalents,
  resolveCombo,
  resolveDungeonDifficulty,
  resolveInitialSelection,
  spendTalentPoint,
  toggleOrPurchaseArmorPiece,
} from './game/rules';
import {
  clearSavedRun,
  downloadSaveFile,
  ensureLocalSaveInitialized,
  hasExistingLocalSave,
  loadAudioPrefs,
  loadSavedRun,
  parseSaveBundle,
  persistSavedRun,
  requestPersistentStorage,
  SavedRunSnapshot,
} from './game/storage';
import { TierNumber } from './game/armor';
import { DungeonDifficulty, HudSnapshot, MetaState, ToastMessage } from './game/types';
import { useGamepadUI } from './game/useGamepadUI';

type EntryPhase = 'website' | 'loading' | 'game';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<AzerothEngine | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastIdRef = useRef(0);

  const [entryPhase, setEntryPhase] = useState<EntryPhase>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'game';
    }
    return 'website';
  });
  const [hasLocalSaveOnSite, setHasLocalSaveOnSite] = useState<boolean>(() =>
    hasExistingLocalSave()
  );
  const [loadingIsNewSave, setLoadingIsNewSave] = useState<boolean>(false);
  const [meta, setMeta] = useState<MetaState>(() => loadSavedMeta());
  const [savedRun, setSavedRun] = useState<SavedRunSnapshot | null>(() => loadSavedRun());
  const [selectedClassId, setSelectedClassId] = useState(() => resolveInitialSelection(loadSavedMeta()).classId);
  const [selectedRaceId, setSelectedRaceId] = useState(() => resolveInitialSelection(loadSavedMeta()).raceId);
  const [selectedZoneId, setSelectedZoneId] = useState(() => resolveInitialSelection(loadSavedMeta()).zoneId);
  const [selectedDungeonDifficulty, setSelectedDungeonDifficulty] = useState<DungeonDifficulty>(() => {
    const saved = loadSavedMeta();
    const initial = resolveInitialSelection(saved);
    return resolveDungeonDifficulty(saved, initial.zoneId, saved.lastDungeonDifficulty ?? 'normal');
  });
  const [dungeonModalZoneId, setDungeonModalZoneId] = useState<string | null>(null);
  const [charOpen, setCharOpen] = useState(false);
  const [charTab, setCharTab] = useState<'stats' | 'talents' | 'gear'>('talents');
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [confirmState, setConfirmState] = useState<
    | { kind: 'end_round' }
    | { kind: 'unlock_class'; classId: string }
    | { kind: 'unlock_race'; raceId: string }
    | { kind: 'buy_gear'; tier: TierNumber; pieceIndex: number; price: number }
    | null
  >(null);

  const [hud, setHud] = useState<HudSnapshot>(() => {
    const saved = loadSavedMeta();
    const initial = resolveInitialSelection(saved);
    const cls = getClassById(initial.classId);
    const race = getRaceById(initial.raceId);
    const zone = getZoneById(initial.zoneId);
    const savedLv = getSavedClassLevel(saved, cls.id);
    return {
      screen: 'title',
      heroName: `${race.name} ${cls.name}`,
      raceId: race.id,
      classId: cls.id,
      classColor: cls.color,
      zoneId: zone.id,
      zoneName: zone.name,
      level: savedLv,
      xp: 0,
      xpToNext: 12,
      hp: cls.hp,
      maxHp: cls.hp,
      hpGhost: cls.hp,
      runGold: 0,
      bankGold: saved.gold,
      kills: 0,
      talentPoints: saved.talentPoints,
      time: 0,
      zoneDuration: 600,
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
      muted: false,
      savedClassLevel: savedLv,
      armor: 0,
      dmgMult: 1,
      areaMult: 1,
      cdMult: 1,
      regen: 0,
      lifesteal: 0,
      speed: 175,
      countdownRemaining: 0,
      countdownTotal: 10,
      fightFlashTimer: 0,
      isDungeon: !!zone.isDungeon,
      dungeonDifficulty: resolveDungeonDifficulty(
        saved,
        zone.id,
        saved.lastDungeonDifficulty ?? 'normal'
      ),
    };
  });

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'amber') => {
    toastIdRef.current += 1;
    setToast({ id: toastIdRef.current, text, tone });
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;

  // Request persistent local browser storage immediately on visit
  useEffect(() => {
    requestPersistentStorage();
  }, []);

  const entryPhaseRef = useRef<EntryPhase>(entryPhase);
  entryPhaseRef.current = entryPhase;
  const engineActive = entryPhase !== 'website';

  // Mount isolated canvas engine when entering loading or game phase
  useEffect(() => {
    if (!engineActive) {
      sfx.setMusicTrack('none');
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const initialMeta = loadSavedMeta();
    ensureLocalSaveInitialized(initialMeta);
    const engine = new AzerothEngine(
      canvas,
      initialMeta,
      {
        onHudUpdate: (snapshot) => {
          setHud(snapshot);
        },
        onMetaUpdate: (nextMeta) => {
          setMeta({ ...nextMeta });
        },
        onToast: (t) => {
          showToastRef.current(t.text, t.tone);
        },
      },
      { deferMusic: entryPhaseRef.current === 'loading' }
    );
    engineRef.current = engine;

    // Sync ?autostart=1 for instant gameplay boot
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      engine.startRun();
    }

    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      engine.destroy();
      engineRef.current = null;
    };
  }, [engineActive]);

  const handlePlayNowFromWebsite = useCallback(() => {
    // Prime browser AudioContext on user gesture while keeping music silent until 100%
    sfx.setMusicTrack('none');
    sfx.unlock();
    requestPersistentStorage();
    const latestMeta = loadSavedMeta();
    const { isNewSave } = ensureLocalSaveInitialized(latestMeta);
    const latestRun = loadSavedRun();
    const resolved = resolveInitialSelection(latestMeta);
    setLoadingIsNewSave(isNewSave);
    setHasLocalSaveOnSite(true);
    setMeta(latestMeta);
    setSavedRun(latestRun);
    setSelectedClassId(resolved.classId);
    setSelectedRaceId(resolved.raceId);
    setSelectedZoneId(resolved.zoneId);
    setSelectedDungeonDifficulty(
      resolveDungeonDifficulty(
        latestMeta,
        resolved.zoneId,
        latestMeta.lastDungeonDifficulty ?? 'normal'
      )
    );
    setEntryPhase('loading');
  }, []);

  const handleLoadingReachFull = useCallback(() => {
    sfx.unlock();
    engineRef.current?.setMusicEnabled(true);
  }, []);

  const handleLoadingComplete = useCallback(() => {
    engineRef.current?.setMusicEnabled(true);
    setEntryPhase('game');
  }, []);

  const handleOpenWebsite = useCallback(() => {
    engineRef.current?.setMusicEnabled(false);
    sfx.setMusicTrack('none');
    setCharOpen(false);
    setDungeonModalZoneId(null);
    setHasLocalSaveOnSite(hasExistingLocalSave());
    setSavedRun(loadSavedRun());
    setMeta(loadSavedMeta());
    setEntryPhase('website');
  }, []);

  // Unlock Web Audio on first user interaction once inside the game (keep website silent)
  useEffect(() => {
    if (entryPhase === 'website') return;
    const unlockOnce = () => {
      sfx.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, [entryPhase]);

  const [musicVolume, setMusicVolume] = useState<number>(() => loadAudioPrefs().musicVolume);
  const [sfxVolume, setSfxVolume] = useState<number>(() => loadAudioPrefs().sfxVolume);

  const handleMusicVolumeChange = (val: number) => {
    setMusicVolume(val);
    engineRef.current?.setMusicVolume(val);
  };

  const handleSfxVolumeChange = (val: number) => {
    setSfxVolume(val);
    engineRef.current?.setSfxVolume(val);
    sfx.uiClick();
  };

  // Keep engine selection synced
  useEffect(() => {
    engineRef.current?.setSelection(
      selectedRaceId,
      selectedClassId,
      selectedZoneId,
      selectedDungeonDifficulty
    );
  }, [engineActive, selectedRaceId, selectedClassId, selectedZoneId, selectedDungeonDifficulty]);

  // Listen for C / Escape keys to toggle or close character sheet cleanly
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'c' && hud.screen !== 'title' && hud.screen !== 'gameover' && hud.pendingLevelUps === 0) {
        setCharOpen((prev) => {
          const next = !prev;
          engineRef.current?.setCharModalOpen(next);
          return next;
        });
      } else if (k === 'escape' && charOpen) {
        setCharOpen(false);
        engineRef.current?.setCharModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hud.screen, hud.pendingLevelUps, charOpen]);

  const cloneMeta = (m: MetaState): MetaState => ({
    ...m,
    ownedPieces: { ...m.ownedPieces },
    equippedPieces: m.equippedPieces
      ? Object.fromEntries(
          Object.entries(m.equippedPieces).map(([k, v]) => [k, { ...v }])
        )
      : {},
    unlockedRaces: [...m.unlockedRaces],
    unlockedClasses: [...m.unlockedClasses],
    unlockedZones: [...m.unlockedZones],
    clearedZones: m.clearedZones ? [...m.clearedZones] : [],
    clearedHeroicDungeons: m.clearedHeroicDungeons ? [...m.clearedHeroicDungeons] : [],
    classSavedLevels: { ...m.classSavedLevels },
    classSavedSpells: m.classSavedSpells
      ? Object.fromEntries(
          Object.entries(m.classSavedSpells).map(([k, v]) => [k, { ...v }])
        )
      : {},
    classSavedUpgrades: m.classSavedUpgrades
      ? Object.fromEntries(
          Object.entries(m.classSavedUpgrades).map(([k, v]) => [k, { ...v }])
        )
      : {},
    classStats: m.classStats
      ? Object.fromEntries(
          Object.entries(m.classStats).map(([k, v]) => [k, { ...v }])
        )
      : {},
    talents: Object.fromEntries(
      Object.entries(m.talents).map(([k, v]) => [k, { ...v }])
    ),
  });

  const performUnlockClass = (classId: string) => {
    const cls = getClassById(classId);
    const nextMeta = cloneMeta(meta);
    if (!isClassUnlocked(nextMeta, classId)) {
      if (nextMeta.gold < 100) {
        showToast(`Need 100g to unlock ${cls.name}.`, 'rose');
        return;
      }
      nextMeta.gold -= 100;
      nextMeta.unlockedClasses.push(classId);
      if (!nextMeta.classSavedLevels[classId]) nextMeta.classSavedLevels[classId] = 1;
      persistMeta(nextMeta);
      setMeta(nextMeta);
      engineRef.current?.setMeta(nextMeta);
      sfx.unlockFanfare();
      showToast(`Unlocked ${cls.name}!`, 'emerald');
    }

    const resolved = resolveCombo(nextMeta, 'class', selectedRaceId, classId);
    setSelectedClassId(resolved.classId);
    setSelectedRaceId(resolved.raceId);
    nextMeta.lastClassId = resolved.classId;
    nextMeta.lastRaceId = resolved.raceId;
    persistMeta(nextMeta);
    setMeta(nextMeta);
    engineRef.current?.setMeta(nextMeta);
    if (resolved.notice) showToast(resolved.notice, resolved.tone || 'amber');
  };

  const handleSelectClass = (classId: string) => {
    sfx.unlock();
    const cls = getClassById(classId);
    if (!isClassUnlocked(meta, classId)) {
      if (meta.gold < 100) {
        sfx.error();
        showToast(`Need 100g to unlock ${cls.name}.`, 'rose');
        return;
      }
      sfx.uiClick();
      setConfirmState({ kind: 'unlock_class', classId });
      return;
    }

    sfx.uiClick();
    const nextMeta = cloneMeta(meta);
    const resolved = resolveCombo(nextMeta, 'class', selectedRaceId, classId);
    setSelectedClassId(resolved.classId);
    setSelectedRaceId(resolved.raceId);
    nextMeta.lastClassId = resolved.classId;
    nextMeta.lastRaceId = resolved.raceId;
    persistMeta(nextMeta);
    setMeta(nextMeta);
    engineRef.current?.setMeta(nextMeta);
    if (resolved.notice) showToast(resolved.notice, resolved.tone || 'amber');
  };

  const performUnlockRace = (raceId: string) => {
    const race = getRaceById(raceId);
    const nextMeta = cloneMeta(meta);
    if (!isRaceUnlocked(nextMeta, raceId)) {
      if (nextMeta.gold < 100) {
        showToast(`Need 100g to unlock ${race.name}.`, 'rose');
        return;
      }
      nextMeta.gold -= 100;
      nextMeta.unlockedRaces.push(raceId);
      persistMeta(nextMeta);
      setMeta(nextMeta);
      engineRef.current?.setMeta(nextMeta);
      sfx.unlockFanfare();
      showToast(`Unlocked ${race.name}!`, 'emerald');
    }

    const resolved = resolveCombo(nextMeta, 'race', raceId, selectedClassId);
    setSelectedRaceId(resolved.raceId);
    setSelectedClassId(resolved.classId);
    nextMeta.lastRaceId = resolved.raceId;
    nextMeta.lastClassId = resolved.classId;
    persistMeta(nextMeta);
    setMeta(nextMeta);
    engineRef.current?.setMeta(nextMeta);
    if (resolved.notice) showToast(resolved.notice, resolved.tone || 'amber');
  };

  const handleSelectRace = (raceId: string) => {
    sfx.unlock();
    const race = getRaceById(raceId);
    if (!isRaceUnlocked(meta, raceId)) {
      if (meta.gold < 100) {
        sfx.error();
        showToast(`Need 100g to unlock ${race.name}.`, 'rose');
        return;
      }
      sfx.uiClick();
      setConfirmState({ kind: 'unlock_race', raceId });
      return;
    }

    sfx.uiClick();
    const nextMeta = cloneMeta(meta);
    const resolved = resolveCombo(nextMeta, 'race', raceId, selectedClassId);
    setSelectedRaceId(resolved.raceId);
    setSelectedClassId(resolved.classId);
    nextMeta.lastRaceId = resolved.raceId;
    nextMeta.lastClassId = resolved.classId;
    persistMeta(nextMeta);
    setMeta(nextMeta);
    engineRef.current?.setMeta(nextMeta);
    if (resolved.notice) showToast(resolved.notice, resolved.tone || 'amber');
  };

  const handleSelectZone = (zoneId: string) => {
    sfx.unlock();
    const zone = getZoneById(zoneId);
    if (!isZoneUnlocked(meta, zoneId)) {
      sfx.error();
      const reqZone = zone.isDungeon ? getRequiredZoneForDungeon(zoneId) : null;
      showToast(
        reqZone
          ? `Complete ${reqZone.name} first to unlock ${zone.name}.`
          : `Defeat the previous zone boss to unlock ${zone.name}.`,
        'amber'
      );
      return;
    }
    sfx.uiClick();
    setSelectedZoneId(zoneId);
    const nextDiff = zone.isDungeon
      ? resolveDungeonDifficulty(meta, zoneId, selectedDungeonDifficulty)
      : 'normal';
    setSelectedDungeonDifficulty(nextDiff);
    const nextMeta = cloneMeta(meta);
    nextMeta.lastZoneId = zoneId;
    nextMeta.lastDungeonDifficulty = nextDiff;
    persistMeta(nextMeta);
    setMeta(nextMeta);
    engineRef.current?.setMeta(nextMeta);
    if (zone.isDungeon) {
      setDungeonModalZoneId(zoneId);
    }
  };

  const handleSelectDungeonDifficulty = (diff: DungeonDifficulty) => {
    sfx.uiClick();
    const effective = resolveDungeonDifficulty(meta, selectedZoneId, diff);
    setSelectedDungeonDifficulty(effective);
    const nextMeta = cloneMeta(meta);
    nextMeta.lastDungeonDifficulty = effective;
    persistMeta(nextMeta);
    setMeta(nextMeta);
    engineRef.current?.setMeta(nextMeta);
  };

  const handleStartRun = (diffOverride?: DungeonDifficulty) => {
    setCharOpen(false);
    setDungeonModalZoneId(null);
    setSavedRun(null);
    if (diffOverride) {
      const effective = resolveDungeonDifficulty(meta, selectedZoneId, diffOverride);
      setSelectedDungeonDifficulty(effective);
      engineRef.current?.startRun(effective);
      return;
    }
    engineRef.current?.startRun();
  };

  const handleResumeRun = () => {
    if (!savedRun) return;
    setCharOpen(false);
    setSelectedRaceId(savedRun.raceId);
    setSelectedClassId(savedRun.classId);
    setSelectedZoneId(savedRun.zoneId);
    setSelectedDungeonDifficulty(
      resolveDungeonDifficulty(meta, savedRun.zoneId, savedRun.dungeonDifficulty ?? 'normal')
    );
    engineRef.current?.resumeSavedRun(savedRun);
    setSavedRun(null);
  };

  const handleDiscardRun = () => {
    clearSavedRun();
    setSavedRun(null);
    sfx.uiClick();
    showToast('Discarded saved run.', 'sky');
  };

  const handleExportSave = () => {
    const activeRun = inRun ? engineRef.current?.saveRunCheckpoint() ?? null : loadSavedRun();
    persistMeta(meta);
    downloadSaveFile(meta, activeRun);
    sfx.uiClick();
    showToast('Save file downloaded to your computer.', 'emerald');
  };

  const handleImportSave = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseSaveBundle(String(reader.result || ''));
      if (!parsed) {
        showToast('Invalid save file. Choose an Azeroth Survivorz 2d JSON backup.', 'rose');
        return;
      }
      persistMeta(parsed.meta);
      setMeta(parsed.meta);
      engineRef.current?.setMeta(parsed.meta);
      const resolved = resolveInitialSelection(parsed.meta);
      setSelectedRaceId(resolved.raceId);
      setSelectedClassId(resolved.classId);
      setSelectedZoneId(resolved.zoneId);
      if (parsed.savedRun) {
        persistSavedRun(parsed.savedRun);
        setSavedRun(parsed.savedRun);
      } else {
        clearSavedRun();
        setSavedRun(null);
      }
      sfx.pickup();
      showToast('Save data restored!', 'emerald');
    };
    reader.onerror = () => {
      showToast('Could not read the selected save file.', 'rose');
    };
    reader.readAsText(file);
  };

  const handleReturnMenu = () => {
    setCharOpen(false);
    const restored = engineRef.current?.returnToMenu();
    setSavedRun(null);
    const latest = loadSavedMeta();
    setMeta({ ...latest });
    if (restored) {
      setSelectedRaceId(restored.raceId);
      setSelectedClassId(restored.classId);
      setSelectedZoneId(restored.zoneId);
    } else {
      const fallback = resolveInitialSelection(latest);
      setSelectedRaceId(fallback.raceId);
      setSelectedClassId(fallback.classId);
      setSelectedZoneId(fallback.zoneId);
    }
  };

  const handleOpenChar = () => {
    setCharTab('talents');
    setCharOpen(true);
    if (hud.screen !== 'title') {
      engineRef.current?.setCharModalOpen(true);
    }
  };

  const handleOpenStats = () => {
    setCharTab('stats');
    setCharOpen(true);
    if (hud.screen !== 'title') {
      engineRef.current?.setCharModalOpen(true);
    }
  };

  const handleCloseChar = () => {
    setCharOpen(false);
    if (hud.screen !== 'title') {
      engineRef.current?.setCharModalOpen(false);
    }
  };

  const handleSpendTalent = (talentId: string) => {
    if (hud.screen !== 'title') {
      sfx.error();
      showToast('Return to the character menu to spend talent points.', 'amber');
      return;
    }
    const nextMeta = cloneMeta(meta);
    if (!spendTalentPoint(nextMeta, selectedClassId, talentId)) return;
    persistMeta(nextMeta);
    setMeta(nextMeta);
    engineRef.current?.setMeta(nextMeta);
    sfx.talentLearn();
  };

  const handleResetTalents = () => {
    if (hud.screen !== 'title') {
      sfx.error();
      showToast('Return to the character menu to reset talents.', 'amber');
      return;
    }
    const nextMeta = cloneMeta(meta);
    const refunded = resetClassTalents(nextMeta, selectedClassId);
    if (refunded <= 0) return;
    persistMeta(nextMeta);
    setMeta(nextMeta);
    engineRef.current?.setMeta(nextMeta);
    sfx.talentReset();
    showToast(`Refunded ${refunded} talent ${refunded === 1 ? 'point' : 'points'}.`, 'sky');
  };

  const performBuyArmor = (tier: TierNumber, pieceIndex: number, price: number) => {
    const nextMeta = cloneMeta(meta);
    const result = toggleOrPurchaseArmorPiece(nextMeta, selectedClassId, tier, pieceIndex, price);
    if (result === 'insufficient_gold') {
      sfx.error();
      showToast(`Need ${price}g to purchase this piece.`, 'rose');
      return;
    }
    persistMeta(nextMeta);
    setMeta(nextMeta);
    engineRef.current?.setMeta(nextMeta);
    if (result === 'bought') {
      sfx.purchase();
      showToast('Gear purchased & equipped!', 'emerald');
    } else if (result === 'equipped') {
      sfx.equip(true);
      showToast('Gear equipped!', 'emerald');
    } else {
      sfx.equip(false);
      showToast('Gear taken off.', 'sky');
    }
  };

  const handleBuyArmor = (tier: TierNumber, pieceIndex: number, price: number) => {
    const setId = `${selectedClassId}_t${tier}`;
    const owned = meta.ownedPieces[setId] || [];
    if (!owned.includes(pieceIndex)) {
      if (meta.gold < price) {
        sfx.error();
        showToast(`Need ${price}g to purchase this piece.`, 'rose');
        return;
      }
      sfx.uiClick();
      setConfirmState({ kind: 'buy_gear', tier, pieceIndex, price });
      return;
    }
    performBuyArmor(tier, pieceIndex, price);
  };

  const handleRequestEndRound = () => {
    sfx.uiClick();
    setConfirmState({ kind: 'end_round' });
  };

  const buildConfirmProps = () => {
    if (!confirmState) return null;
    if (confirmState.kind === 'end_round') {
      return {
        title: 'End Round?',
        message: 'Are you sure you want to End the round? You will lose your current progress.',
        confirmLabel: 'Yes, End Round',
        cancelLabel: 'Keep Playing',
        tone: 'rose' as const,
        details: [] as ConfirmModalDetail[],
        onConfirm: () => {
          setConfirmState(null);
          handleReturnMenu();
        },
      };
    }
    if (confirmState.kind === 'unlock_class') {
      const cls = getClassById(confirmState.classId);
      const compatibleRaces = getCompatibleRacesForClass(cls.id);
      const hasUnlockedRace = compatibleRaces.some((r) => isRaceUnlocked(meta, r.id));
      const availability: ConfirmModalAvailability = {
        heading: 'Available Races',
        items: compatibleRaces.map((r) => ({
          id: r.id,
          name: r.name,
          unlocked: isRaceUnlocked(meta, r.id),
        })),
        note: hasUnlockedRace
          ? undefined
          : `You do not own a compatible race yet — unlock one of the races above to play ${cls.name}.`,
      };
      return {
        title: `Unlock ${cls.name}?`,
        message: `Are you sure you want to purchase ${cls.name} for 100g?`,
        confirmLabel: 'Buy (100g)',
        cancelLabel: 'Cancel',
        tone: 'amber' as const,
        details: [
          { label: 'Role', value: cls.role, tone: 'sky' as const },
          { label: 'Cost', value: '100g', tone: 'gold' as const },
          { label: 'Gold After', value: `${meta.gold - 100}g`, tone: 'emerald' as const },
        ],
        availability,
        onConfirm: () => {
          const id = confirmState.classId;
          setConfirmState(null);
          performUnlockClass(id);
        },
      };
    }
    if (confirmState.kind === 'unlock_race') {
      const race = getRaceById(confirmState.raceId);
      const compatibleClasses = getCompatibleClassesForRace(race.id);
      const hasUnlockedClass = compatibleClasses.some((c) => isClassUnlocked(meta, c.id));
      const availability: ConfirmModalAvailability = {
        heading: 'Available Classes',
        items: compatibleClasses.map((c) => ({
          id: c.id,
          name: c.name,
          unlocked: isClassUnlocked(meta, c.id),
          color: c.color,
        })),
        note: hasUnlockedClass
          ? undefined
          : `You do not own a compatible class yet — unlock one of the classes above to play ${race.name}.`,
      };
      return {
        title: `Unlock ${race.name}?`,
        message: `Are you sure you want to purchase ${race.name} for 100g?`,
        confirmLabel: 'Buy (100g)',
        cancelLabel: 'Cancel',
        tone: 'amber' as const,
        details: [
          { label: 'Race Stat Bonus', value: race.bonus, tone: 'emerald' as const },
          { label: 'Faction', value: race.faction, tone: 'sky' as const },
          { label: 'Cost', value: '100g', tone: 'gold' as const },
          { label: 'Gold After', value: `${meta.gold - 100}g`, tone: 'slate' as const },
        ],
        availability,
        onConfirm: () => {
          const id = confirmState.raceId;
          setConfirmState(null);
          performUnlockRace(id);
        },
      };
    }
    const sets = buildArmorSets(selectedClassId);
    const set = sets.find((s) => s.tier === confirmState.tier) || sets[0];
    const slotName = ARMOR_SLOT_LABEL_BY_INDEX[confirmState.pieceIndex] || 'Gear';
    const pieceName = set.pieces[confirmState.pieceIndex] || `${set.name} ${slotName}`;
    const isWeapon = confirmState.pieceIndex === 4;
    const isSetSlot = (ARMOR_SET_BONUS_SLOTS as readonly number[]).includes(confirmState.pieceIndex);
    const extraBonus = getExtraSlotBonus(confirmState.pieceIndex, set.tier);
    const equippedNow = getEquippedArmorSlots(meta.ownedPieces, selectedClassId, meta.equippedPieces);
    const details: ConfirmModalDetail[] = [
      { label: 'Set', value: `${set.name} (Tier ${set.tier})`, tone: 'sky' },
      { label: 'Slot', value: slotName, tone: 'slate' },
    ];
    if (isWeapon) {
      details.push({ label: 'Weapon Bonus', value: set.weaponBonus, tone: 'emerald' });
    } else if (extraBonus) {
      details.push({ label: 'Item Bonus', value: extraBonus.label, tone: 'emerald' });
    }
    if (isSetSlot) {
      details.push({ label: 'Set Bonus (2pc)', value: set.b2, tone: 'emerald' });
      details.push({ label: 'Set Bonus (4pc)', value: set.b4, tone: 'emerald' });
      const curTierCount = ARMOR_SET_BONUS_SLOTS.filter((i) => equippedNow[i] === set.tier).length;
      details.push({ label: 'Set Pieces Worn', value: `${curTierCount}/4 for full bonus`, tone: 'slate' });
    }
    details.push({ label: 'Cost', value: `${confirmState.price}g`, tone: 'gold' });
    details.push({ label: 'Gold After', value: `${meta.gold - confirmState.price}g`, tone: 'slate' });

    return {
      title: `Purchase ${pieceName}?`,
      message: `Are you sure you want to purchase this Tier ${set.tier} ${slotName.toLowerCase()} for ${confirmState.price}g?`,
      confirmLabel: `Buy (${confirmState.price}g)`,
      cancelLabel: 'Cancel',
      tone: 'amber' as const,
      details,
      onConfirm: () => {
        const { tier, pieceIndex, price } = confirmState;
        setConfirmState(null);
        performBuyArmor(tier, pieceIndex, price);
      },
    };
  };
  const confirmProps = buildConfirmProps();

  const inRun = hud.screen === 'playing' || hud.screen === 'paused';
  const showLevelUp = inRun && hud.pendingLevelUps > 0 && hud.upgradeChoices.length > 0;
  const showPause = hud.screen === 'paused' && !showLevelUp && !charOpen;

  // Bind controller Y / Select shortcut to open Character Sheet during active play
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setControllerOpenCharHandler(() => {
      if (showLevelUp || confirmState || charOpen) return;
      setCharTab('talents');
      setCharOpen(true);
      engine.setCharModalOpen(true);
    });
    return () => {
      engine.setControllerOpenCharHandler(null);
    };
  }, [engineActive, showLevelUp, confirmState, charOpen]);

  const gpUiEnabled =
    entryPhase === 'website' ||
    (entryPhase === 'game' &&
      (Boolean(confirmState) ||
        Boolean(dungeonModalZoneId) ||
        charOpen ||
        (!showLevelUp && hud.screen !== 'playing')));

  const gpUi = useGamepadUI({
    enabled: gpUiEnabled,
    onStart:
      entryPhase === 'website'
        ? handlePlayNowFromWebsite
        : !confirmState && !dungeonModalZoneId && !charOpen && (hud.screen === 'title' || hud.screen === 'gameover')
          ? () => handleStartRun()
          : undefined,
    onBack: confirmState
      ? () => setConfirmState(null)
      : dungeonModalZoneId
        ? () => setDungeonModalZoneId(null)
        : charOpen
          ? handleCloseChar
          : undefined,
    onY:
      entryPhase === 'game' && !confirmState && !dungeonModalZoneId && !charOpen && (hud.screen === 'title' || hud.screen === 'paused')
        ? handleOpenChar
        : undefined,
    onX:
      entryPhase === 'game' && !confirmState && !dungeonModalZoneId && !charOpen
        ? hud.screen === 'title'
          ? handleOpenStats
          : () => engineRef.current?.toggleMute()
        : undefined,
    onSelect:
      entryPhase === 'game' && !confirmState && !dungeonModalZoneId && !charOpen && (hud.screen === 'title' || hud.screen === 'paused')
        ? handleOpenChar
        : undefined,
  });

  const toastStyles =
    toast?.tone === 'emerald'
      ? 'border-emerald-400/50 text-emerald-200'
      : toast?.tone === 'rose'
        ? 'border-rose-500/50 text-rose-200'
        : toast?.tone === 'sky'
          ? 'border-sky-400/50 text-sky-200'
          : 'border-[#e2b14e]/50 text-[#f5d07a]';

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#080b11]">
      {/* Isolated full-viewport game canvas */}
      <canvas
        ref={canvasRef}
        data-testid="game-canvas"
        className="fixed inset-0 w-full h-full block z-1"
      />

      {/* Title / Loadout Screen */}
      {entryPhase === 'game' && hud.screen === 'title' && (
        <StartScreen
          meta={meta}
          savedRun={savedRun}
          selectedClassId={selectedClassId}
          selectedRaceId={selectedRaceId}
          selectedZoneId={selectedZoneId}
          dungeonDifficulty={selectedDungeonDifficulty}
          onSelectClass={handleSelectClass}
          onSelectRace={handleSelectRace}
          onSelectZone={handleSelectZone}
          onOpenDungeonDifficulty={() => setDungeonModalZoneId(selectedZoneId)}
          onOpenChar={handleOpenChar}
          onOpenStats={handleOpenStats}
          onResumeRun={handleResumeRun}
          onDiscardRun={handleDiscardRun}
          onExportSave={handleExportSave}
          onImportSave={handleImportSave}
          muted={hud.muted}
          controllerConnected={Boolean(gpUi.connected || hud.gamepadConnected)}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onOpenWebsite={handleOpenWebsite}
          onStart={() => handleStartRun()}
        />
      )}

      {/* Active Gameplay HUD */}
      {inRun && (
        <GameHud
          hud={hud}
          ownedPieces={meta.ownedPieces}
          equippedPieces={meta.equippedPieces}
          onOpenChar={handleOpenChar}
          onTogglePause={() => engineRef.current?.togglePause()}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onReturnMenu={handleRequestEndRound}
          onSkipCountdown={() => engineRef.current?.skipCountdown()}
        />
      )}

      {/* Level Up Upgrade Modal */}
      {showLevelUp && (
        <LevelUpModal
          choices={hud.upgradeChoices}
          pending={hud.pendingLevelUps}
          focusedIndex={hud.gamepadConnected ? hud.focusedUpgradeIndex : -1}
          onChoose={(idx) => engineRef.current?.chooseUpgrade(idx)}
        />
      )}

      {/* Character Sheet (Class Stats, Talents & Tier Armor Sets) */}
      {charOpen && (
        <CharacterModal
          meta={meta}
          raceId={selectedRaceId}
          classId={selectedClassId}
          hud={hud}
          inRun={inRun}
          initialTab={charTab}
          onSpendTalent={handleSpendTalent}
          onResetTalents={handleResetTalents}
          onBuyArmor={handleBuyArmor}
          onExportSave={handleExportSave}
          onImportSave={handleImportSave}
          onClose={handleCloseChar}
        />
      )}

      {/* Pause Modal */}
      {showPause && (
        <PauseModal
          hud={hud}
          musicVolume={musicVolume}
          sfxVolume={sfxVolume}
          onMusicVolumeChange={handleMusicVolumeChange}
          onSfxVolumeChange={handleSfxVolumeChange}
          onResume={() => engineRef.current?.resumeFromPause()}
          onOpenChar={handleOpenChar}
          onRestart={handleStartRun}
          onMenu={handleRequestEndRound}
        />
      )}

      {/* Game Over / Victory Modal */}
      {hud.screen === 'gameover' && (
        <GameOverModal
          hud={hud}
          onRetry={handleStartRun}
          onMenu={handleReturnMenu}
        />
      )}

      {/* Dungeon Difficulty Selector (Normal / Heroic) */}
      {hud.screen === 'title' && dungeonModalZoneId && (
        <DungeonDifficultyModal
          meta={meta}
          dungeonId={dungeonModalZoneId}
          initialDifficulty={selectedDungeonDifficulty}
          onSelect={(diff) => {
            handleSelectDungeonDifficulty(diff);
            setDungeonModalZoneId(null);
          }}
          onClose={() => setDungeonModalZoneId(null)}
        />
      )}

      {/* Confirmation Dialog (End Round / Unlock Class / Unlock Race / Buy Gear) */}
      {confirmProps && (
        <ConfirmModal
          title={confirmProps.title}
          message={confirmProps.message}
          details={confirmProps.details}
          availability={confirmProps.availability}
          confirmLabel={confirmProps.confirmLabel}
          cancelLabel={confirmProps.cancelLabel}
          tone={confirmProps.tone}
          onConfirm={confirmProps.onConfirm}
          onCancel={() => setConfirmState(null)}
        />
      )}

      {/* Non-blocking Toast */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className={`fixed bottom-20 left-1/2 -translate-x-1/2 z-50 obsidian-hud rounded-xl px-4 py-2 text-xs font-semibold pointer-events-none anim-toast ${toastStyles}`}
        >
          {toast.text}
        </div>
      )}

      {/* Landing Website (Default Entry Point) */}
      {entryPhase === 'website' && (
        <WebsiteHome
          onPlayNow={handlePlayNowFromWebsite}
          hasLocalSave={hasLocalSaveOnSite}
          savedGold={meta.gold}
          savedRunActive={Boolean(savedRun)}
        />
      )}

      {/* Realistic 0%-100% Loading Screen */}
      {entryPhase === 'loading' && (
        <LoadingScreen
          meta={meta}
          isNewSave={loadingIsNewSave}
          savedRunActive={Boolean(savedRun)}
          onReachFull={handleLoadingReachFull}
          onComplete={handleLoadingComplete}
        />
      )}
    </div>
  );
}
