import { useRef, useState } from 'react';
import { BarChart3, CheckCircle2, Coffee, Coins, Download, Gamepad2, Home, Lock, Play, Shield, Skull, Sparkles, Swords, Trash2, Upload, Volume2, VolumeX } from 'lucide-react';
import { WOW_CLASSES, WOW_DUNGEONS, WOW_RACES, WOW_ZONES } from '../game/data';
import {
  canCombo,
  formatClock,
  getClassById,
  getRaceById,
  getRequiredZoneForDungeon,
  getSavedClassLevel,
  getZoneById,
  isClassUnlocked,
  isDungeonHeroicCleared,
  isDungeonHeroicUnlocked,
  isRaceUnlocked,
  isZoneCleared,
  isZoneUnlocked,
  resolveDungeonDifficulty,
} from '../game/rules';
import { SavedRunSnapshot } from '../game/storage';
import { CardinalDir, DungeonDifficulty, MetaState } from '../game/types';
import { SpriteCanvas } from './SpriteCanvas';

interface StartScreenProps {
  meta: MetaState;
  savedRun: SavedRunSnapshot | null;
  selectedClassId: string;
  selectedRaceId: string;
  selectedZoneId: string;
  dungeonDifficulty: DungeonDifficulty;
  onSelectClass: (id: string) => void;
  onSelectRace: (id: string) => void;
  onSelectZone: (id: string) => void;
  onOpenDungeonDifficulty: () => void;
  onOpenChar: () => void;
  onOpenStats: () => void;
  onResumeRun: () => void;
  onDiscardRun: () => void;
  onExportSave: () => void;
  onImportSave: (file: File) => void;
  muted?: boolean;
  controllerConnected?: boolean;
  onToggleMute?: () => void;
  onOpenWebsite?: () => void;
  onStart: () => void;
}

const RACE_FILTERS = ['all', 'Alliance', 'Horde', 'Neutral', 'Skyborne'] as const;
const LOCATION_TABS = [
  { key: 'zones', label: 'Zones' },
  { key: 'dungeons', label: 'Dungeons' },
] as const;

type LocationTab = (typeof LOCATION_TABS)[number]['key'];

interface HoveredDungeonTooltip {
  name: string;
  requiredZoneName: string;
  x: number;
  y: number;
}

export function StartScreen({
  meta,
  savedRun,
  selectedClassId,
  selectedRaceId,
  selectedZoneId,
  dungeonDifficulty,
  onSelectClass,
  onSelectRace,
  onSelectZone,
  onOpenDungeonDifficulty,
  onOpenChar,
  onOpenStats,
  onResumeRun,
  onDiscardRun,
  onExportSave,
  onImportSave,
  muted = false,
  controllerConnected = false,
  onToggleMute,
  onOpenWebsite,
  onStart,
}: StartScreenProps) {
  const [raceFilter, setRaceFilter] = useState<(typeof RACE_FILTERS)[number]>('all');
  const [locationTab, setLocationTab] = useState<LocationTab>(() =>
    getZoneById(selectedZoneId).isDungeon ? 'dungeons' : 'zones'
  );
  const [hoveredDungeon, setHoveredDungeon] = useState<HoveredDungeonTooltip | null>(null);
  const [previewDir, setPreviewDir] = useState<CardinalDir>('down');
  const [previewRun, setPreviewRun] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const cls = getClassById(selectedClassId);
  const race = getRaceById(selectedRaceId);
  const zone = getZoneById(selectedZoneId);
  const zoneReq = zone.isDungeon ? getRequiredZoneForDungeon(zone.id) : null;
  const activeDifficulty = zone.isDungeon
    ? resolveDungeonDifficulty(meta, zone.id, dungeonDifficulty)
    : 'normal';
  const isHeroicSelected = zone.isDungeon && activeDifficulty === 'heroic';
  const savedLv = getSavedClassLevel(meta, cls.id);

  const filteredRaces = WOW_RACES.filter(
    (r) => raceFilter === 'all' || r.faction === raceFilter
  );

  const displayedLocations = locationTab === 'dungeons' ? WOW_DUNGEONS : WOW_ZONES;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-2 sm:p-4 lg:p-6 pointer-events-auto anim-fade">
      <div className="obsidian-surface w-full h-full max-w-[1360px] max-h-[92vh] rounded-2xl p-3.5 sm:p-4 flex flex-col gap-3 overflow-hidden">
        {/* Top Crest & Primary Action Row */}
        <header className="flex flex-wrap items-center justify-between gap-2.5 pb-2.5 border-b border-white/[0.08] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <svg
              viewBox="0 0 36 36"
              className="w-9 h-9 shrink-0"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="crestGold" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fde68a" />
                  <stop offset="100%" stopColor="#c9902e" />
                </linearGradient>
              </defs>
              <path
                d="M18 2 L32 8 L29 22 L18 34 L7 22 L4 8 Z"
                fill="#111622"
                stroke="url(#crestGold)"
                strokeWidth="2"
              />
              <path
                d="M18 8 L23 19 L18 27 L13 19 Z"
                fill="url(#crestGold)"
                opacity="0.92"
              />
              <path d="M18 11 L20.5 18.5 L18 23 L15.5 18.5 Z" fill="#111622" />
            </svg>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-2xl font-black text-[#f5d07a] leading-none tracking-wider truncate">
                Azeroth Survivorz 2d
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-1 truncate">
                13 Classes · 27 Races · 23 Zones · 23 Dungeons · 10-Minute Boss Runs
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="https://buymeacoffee.com/AS2d"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="menu-buy-coffee"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-white/[0.14] bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#e2b14e]/55 hover:text-[#f5d07a]"
            >
              <Coffee className="w-3.5 h-3.5 text-[#e2b14e]" aria-hidden="true" />
              Buy me a coffee
            </a>
            <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs font-medium text-amber-200">
              <Coins className="w-3.5 h-3.5 text-[#e2b14e]" aria-hidden="true" />
              <span className="text-slate-400">Bank</span>
              <span className="font-mono-num font-bold text-[#f5d07a]">{meta.gold}g</span>
            </div>
            {meta.talentPoints > 0 && (
              <div className="hidden md:flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-emerald-500/10 border border-emerald-400/35 text-xs font-semibold text-emerald-300">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="font-mono-num">{meta.talentPoints}</span>
                <span>TP</span>
              </div>
            )}
            {onOpenWebsite && (
              <button
                type="button"
                onClick={onOpenWebsite}
                aria-label="Back to website"
                title="Back to website"
                className="ghost-action rounded-lg p-2 shrink-0 cursor-pointer"
              >
                <Home className="w-4 h-4 text-slate-300" aria-hidden="true" />
              </button>
            )}
            {onToggleMute && (
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                title={muted ? 'Unmute audio (M)' : 'Mute audio (M)'}
                className="ghost-action rounded-lg p-2 shrink-0 cursor-pointer"
              >
                {muted ? (
                  <VolumeX className="w-4 h-4 text-slate-400" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#f5d07a]" aria-hidden="true" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onOpenStats}
              className="ghost-action rounded-lg px-3 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BarChart3 className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
              <span className="hidden sm:inline">Class Stats</span>
              <span className="sm:hidden">Stats</span>
            </button>
            <button
              type="button"
              onClick={onOpenChar}
              className="ghost-action rounded-lg px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 text-[#e2b14e]" aria-hidden="true" />
              <span>Talents &amp; Gear</span>
            </button>
            <button
              type="button"
              data-start="true"
              onClick={onStart}
              className="gold-action rounded-lg px-5 py-2 text-xs sm:text-sm font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {zone.isDungeon ? (
                <Skull className="w-4 h-4" aria-hidden="true" data-testid="enter-skull-icon" />
              ) : (
                <Swords className="w-4 h-4" aria-hidden="true" data-testid="enter-sword-icon" />
              )}
              <span>{zone.isDungeon ? 'Enter Dungeon' : 'Enter Zone'}</span>
            </button>
          </div>
        </header>

        {/* Main Loadout Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0 overflow-y-auto lg:overflow-hidden dark-scroll">
          {/* Left Hero Stage Column */}
          <aside className="lg:col-span-3 obsidian-sub rounded-xl p-4 flex flex-col justify-between gap-4 shrink-0">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Hero Preview
                </span>
                <span className="font-mono-num text-[11px] text-slate-400">
                  {race.scale.toFixed(2)}x height
                </span>
              </div>

              {/* Pedestal Stage */}
              <div
                className="relative h-44 sm:h-48 rounded-xl overflow-hidden flex items-end justify-center pb-3 border border-white/[0.07]"
                style={{
                  background: `radial-gradient(circle at 50% 62%, ${cls.color}28 0%, rgba(12, 16, 25, 0.94) 68%)`,
                }}
              >
                {/* Rotating subtle rune ring under hero feet (tilt on wrapper so keyframes don't override rotateX) */}
                <div
                  className="absolute bottom-[-22px] w-36 h-36 opacity-50 pointer-events-none"
                  style={{ transform: 'perspective(300px) rotateX(68deg)' }}
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 120 120" className="w-full h-full anim-ring-spin">
                    <circle
                      cx="60"
                      cy="60"
                      r="48"
                      fill="none"
                      stroke={cls.color}
                      strokeWidth="1.8"
                      strokeDasharray="10 7"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r="36"
                      fill="none"
                      stroke="#e2b14e"
                      strokeWidth="1.2"
                      strokeDasharray="4 6"
                    />
                  </svg>
                </div>
                {/* Ground oval shadow */}
                <div
                  className="absolute bottom-3 w-24 h-4 rounded-full opacity-55"
                  style={{ background: 'radial-gradient(ellipse, rgba(0,0,0,0.85) 0%, transparent 72%)' }}
                />
                <div className="relative z-10 anim-hero-float">
                  <SpriteCanvas
                    raceId={selectedRaceId}
                    classId={selectedClassId}
                    size={156}
                    scale={race.scale}
                    alignBottom
                    ownedPieces={meta.ownedPieces}
                    equippedPieces={meta.equippedPieces}
                    dir={previewDir}
                    animate={previewRun}
                  />
                </div>
                <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1">
                  {(['left', 'up', 'down', 'right'] as const).map((d) => {
                    const glyph = d === 'left' ? '◄' : d === 'up' ? '▲' : d === 'down' ? '▼' : '►';
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setPreviewDir(d)}
                        title={`Face ${d}`}
                        aria-label={`Face ${d}`}
                        className={`w-6 h-6 rounded text-[10px] font-bold transition cursor-pointer ${
                          previewDir === d
                            ? 'bg-[#e2b14e]/25 text-[#f5d07a] border border-[#e2b14e]/55'
                            : 'bg-black/35 text-slate-400 border border-white/10 hover:text-slate-100'
                        }`}
                      >
                        {glyph}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setPreviewRun((v) => !v)}
                    title={previewRun ? 'Stop running preview' : 'Preview running animation'}
                    aria-label={previewRun ? 'Stop running preview' : 'Preview running animation'}
                    className={`px-2 h-6 rounded text-[10px] font-bold uppercase tracking-wide transition cursor-pointer ${
                      previewRun
                        ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/50'
                        : 'bg-black/35 text-slate-400 border border-white/10 hover:text-slate-100'
                    }`}
                  >
                    {previewRun ? 'Run' : 'Idle'}
                  </button>
                </div>
              </div>

              {/* Selected Loadout Summary */}
              <div className="mt-4 space-y-2.5">
                <div>
                  <div className="text-base font-bold text-slate-100 leading-snug">
                    {race.name} {cls.name}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5 flex flex-wrap items-center gap-1.5">
                    <span
                      style={{
                        color: cls.id === 'evoker' ? '#e2e8f0' : cls.color,
                        textShadow:
                          cls.id === 'evoker'
                            ? '0 0 8px rgba(0, 245, 255, 0.9)'
                            : cls.id === 'demonhunter'
                              ? '0 0 8px rgba(232, 121, 249, 0.7)'
                              : undefined,
                      }}
                      className="font-semibold"
                    >
                      {cls.role}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num text-[#f5d07a]">Lv.{savedLv}</span>
                    <span aria-hidden="true">·</span>
                    <span>{race.bonus}</span>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-white/[0.07] space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">{zone.isDungeon ? 'Dungeon' : 'Zone'}</span>
                    <span className="text-slate-100 font-semibold flex items-center gap-1.5 truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-sm border border-white/25 shrink-0"
                        style={{ background: zone.ground }}
                      />
                      <span className="truncate">{zone.name}</span>
                    </span>
                  </div>
                  {zoneReq && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400">Unlocked By</span>
                      <span className="text-slate-300 truncate">{zoneReq.name}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">Final Boss</span>
                    <span className="text-rose-300 font-semibold truncate">{zone.boss}</span>
                  </div>
                  {zone.isDungeon && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400">Difficulty</span>
                      <button
                        type="button"
                        onClick={onOpenDungeonDifficulty}
                        className={`font-semibold cursor-pointer underline decoration-dotted underline-offset-2 ${
                          isHeroicSelected ? 'text-[#f5d07a]' : 'text-purple-200'
                        }`}
                      >
                        {isHeroicSelected ? 'Heroic' : 'Normal'}
                      </button>
                    </div>
                  )}
                  {zone.isDungeon || locationTab === 'dungeons' ? (
                    <div className="pt-1.5 border-t border-white/[0.05] space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-400">Dungeon XP</span>
                        <span
                          className={`font-semibold truncate flex items-center gap-1.5 ${
                            !isHeroicSelected ? 'text-purple-300' : 'text-purple-300/60'
                          }`}
                        >
                          <span
                            className="w-2 h-2 rotate-45 inline-block shrink-0 bg-purple-400 ring-1 ring-[#f5d07a]/80"
                            aria-hidden="true"
                          />
                          <span>(+50%)</span>
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-400">Heroic Dungeon XP</span>
                        <span
                          className={`font-semibold truncate flex items-center gap-1.5 ${
                            isHeroicSelected ? 'text-red-300' : 'text-red-300/65'
                          }`}
                        >
                          <span
                            className="w-2 h-2 rotate-45 inline-block shrink-0 bg-red-500 ring-1 ring-red-200/80 shadow-[0_0_6px_rgba(239,68,68,0.8)]"
                            aria-hidden="true"
                          />
                          <span>(+150%)</span>
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400">XP Shards</span>
                      <span className="font-semibold truncate flex items-center gap-1.5 text-sky-300">
                        <span
                          className="w-2 h-2 rotate-45 inline-block shrink-0 bg-sky-400"
                          aria-hidden="true"
                        />
                        <span>Zone XP</span>
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Compact Controls & Progression Rules */}
            <div className="pt-3 border-t border-white/[0.07] text-[11px] text-slate-400 space-y-1.5">
              <div className="flex justify-between sm:hidden text-amber-200 pb-1">
                <span>Bank Gold</span>
                <span className="font-mono-num font-bold">{meta.gold}g</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-slate-300 font-medium">Move:</span> WASD / Arrows / Touch / Controller
                </div>
                {controllerConnected && (
                  <span
                    title="Controller connected"
                    aria-label="Controller connected"
                    className="inline-flex items-center gap-1 text-emerald-300 font-semibold shrink-0"
                  >
                    <Gamepad2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="text-[10px]">Pad</span>
                  </span>
                )}
              </div>
              <div>
                <span className="text-slate-300 font-medium">Unlocks:</span> Race &amp; Class 100g · Gear T1–T5 (300g–1500g)
              </div>
              <div>
                <span className="text-slate-300 font-medium">Talents:</span> +1 point every 500 kills
              </div>
              <div className="pt-2 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onExportSave}
                  className="flex-1 ghost-action rounded-lg px-2 py-1.5 text-[10px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Download className="w-3 h-3 text-[#e2b14e]" aria-hidden="true" />
                  <span>Backup Save</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 ghost-action rounded-lg px-2 py-1.5 text-[10px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Upload className="w-3 h-3 text-sky-300" aria-hidden="true" />
                  <span>Restore Save</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onImportSave(file);
                    e.currentTarget.value = '';
                  }}
                />
              </div>
            </div>
          </aside>

          {/* Right Selectors Column */}
          <main className="lg:col-span-9 flex flex-col gap-2.5 min-h-0">
            {savedRun && (() => {
              const srRace = getRaceById(savedRun.raceId);
              const srCls = getClassById(savedRun.classId);
              const srZone = getZoneById(savedRun.zoneId);
              return (
                <section
                  data-testid="resume-run-banner"
                  className="rounded-xl px-3.5 py-2.5 border border-emerald-400/40 bg-emerald-500/[0.08] flex flex-wrap items-center justify-between gap-2.5 shrink-0"
                >
                  <div className="min-w-0 text-xs">
                    <div className="font-bold text-emerald-200 flex items-center gap-1.5">
                      <Play className="w-3.5 h-3.5 text-emerald-300 shrink-0" aria-hidden="true" />
                      <span>Saved Run Found</span>
                    </div>
                    <div className="text-[11px] text-slate-300 mt-0.5 truncate">
                      {srRace.name} {srCls.name} · {srZone.name} ·{' '}
                      <span className="font-mono-num">{formatClock(savedRun.time, savedRun.zoneDuration)}</span> ·{' '}
                      <span className="font-mono-num">Lv.{savedRun.level}</span> ·{' '}
                      <span className="font-mono-num">{savedRun.kills} kills</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={onDiscardRun}
                      className="ghost-action rounded-lg px-2.5 py-1.5 text-[11px] font-semibold flex items-center gap-1 text-slate-300 hover:text-rose-200 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                      <span>Discard</span>
                    </button>
                    <button
                      type="button"
                      onClick={onResumeRun}
                      className="rounded-lg px-3.5 py-1.5 text-xs font-bold bg-emerald-500/90 hover:bg-emerald-400 text-[#07130e] flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Resume Run</span>
                    </button>
                  </div>
                </section>
              );
            })()}

            {/* 1. Classes */}
            <section className="obsidian-sub rounded-xl px-3 py-2.5 shrink-0">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h2 className="text-xs font-bold tracking-wider uppercase text-[#f5d07a]">
                  01. Class
                </h2>
                <span className="text-[11px] text-slate-400">
                  Saved level persists on zone clear · 100g to unlock
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-1.5">
                {WOW_CLASSES.map((c) => {
                  const unlocked = isClassUnlocked(meta, c.id);
                  const lv = getSavedClassLevel(meta, c.id);
                  const active = c.id === selectedClassId;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onSelectClass(c.id)}
                      className={`group rounded-lg px-2 py-1.5 border text-left transition-all duration-150 flex items-center gap-1.5 cursor-pointer ${
                        active
                          ? 'bg-[#e2b14e]/15 border-[#e2b14e] text-slate-50 shadow-[0_0_0_1px_rgba(226,177,78,0.28)]'
                          : unlocked
                            ? 'bg-white/[0.03] border-white/[0.08] text-slate-200 hover:bg-white/[0.06] hover:border-white/[0.2]'
                            : 'bg-black/30 border-white/[0.05] text-slate-400 hover:border-[#e2b14e]/40'
                      }`}
                    >
                      <span
                        className="w-1.5 h-5 rounded-full shrink-0"
                        style={{
                          background: !unlocked
                            ? '#475569'
                            : c.id === 'deathknight'
                              ? 'linear-gradient(180deg, #38bdf8 0%, #ff1e42 50%, #39ff14 100%)'
                              : c.id === 'druid'
                                ? 'linear-gradient(180deg, #f97316 0%, #22c55e 100%)'
                                : c.color,
                          boxShadow: !unlocked
                            ? undefined
                            : c.id === 'evoker'
                              ? '0 0 0 1px #00f5ff, 0 0 8px rgba(0, 245, 255, 0.85)'
                              : c.id === 'demonhunter'
                                ? '0 0 8px rgba(232, 121, 249, 0.8)'
                                : undefined,
                        }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-semibold truncate leading-tight">
                          {c.name}
                        </div>
                        <div className="text-[10px] font-mono-num text-slate-400 flex items-center gap-1 mt-0.5 leading-none">
                          {unlocked ? (
                            <span className={active ? 'text-[#f5d07a]' : 'text-slate-400'}>
                              Lv.{lv}
                            </span>
                          ) : (
                            <span className="text-amber-300/90 flex items-center gap-0.5">
                              <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                              100g
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 2. Races */}
            <section className="obsidian-sub rounded-xl px-3 py-2.5 shrink-0">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h2 className="text-xs font-bold tracking-wider uppercase text-[#f5d07a]">
                  02. Race
                </h2>
                <div
                  className="flex items-center gap-1 p-0.5 rounded-lg bg-black/35 border border-white/[0.06]"
                  role="tablist"
                  aria-label="Filter races by faction"
                >
                  {RACE_FILTERS.map((f) => {
                    const isAct = raceFilter === f;
                    return (
                      <button
                        key={f}
                        type="button"
                        role="tab"
                        aria-selected={isAct}
                        onClick={() => setRaceFilter(f)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isAct
                            ? 'bg-[#e2b14e]/20 text-[#f5d07a]'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {f === 'all' ? 'All' : f}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 xl:grid-cols-9 gap-1.5">
                {filteredRaces.map((r) => {
                  const unlocked = isRaceUnlocked(meta, r.id);
                  const compatible = canCombo(r.id, selectedClassId);
                  const active = r.id === selectedRaceId;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      title={
                        compatible
                          ? `${r.name} · ${r.bonus} · ${r.scale.toFixed(2)}x`
                          : `${r.name} cannot play ${cls.name}`
                      }
                      onClick={() => onSelectRace(r.id)}
                      className={`rounded-lg px-2 py-1.5 border text-left transition-all duration-150 flex items-center justify-between gap-1 cursor-pointer ${
                        compatible ? '' : 'opacity-35'
                      } ${
                        active
                          ? 'bg-[#e2b14e]/15 border-[#e2b14e] text-slate-50'
                          : unlocked
                            ? 'bg-white/[0.03] border-white/[0.08] text-slate-200 hover:bg-white/[0.06] hover:border-white/[0.2]'
                            : 'bg-black/30 border-white/[0.05] text-slate-400 hover:border-[#e2b14e]/40'
                      }`}
                    >
                      <span className="text-[11px] font-medium truncate">{r.name}</span>
                      {!unlocked && (
                        <Lock
                          className="w-2.5 h-2.5 text-amber-300/80 shrink-0"
                          aria-label="Locked, 100g"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 3. Zones & Dungeons */}
            <section className="obsidian-sub rounded-xl px-3 py-2.5 flex-1 min-h-[160px] flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2 shrink-0">
                <h2 className="text-xs font-bold tracking-wider uppercase text-[#f5d07a]">
                  {locationTab === 'dungeons' ? '03. Dungeon' : '03. Zone'}
                </h2>
                <div
                  className="flex flex-wrap items-center gap-1 p-0.5 rounded-lg bg-black/35 border border-white/[0.06]"
                  role="tablist"
                  aria-label="Switch between zones and dungeons"
                >
                  {LOCATION_TABS.map((tab) => {
                    const isAct = locationTab === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={isAct}
                        onClick={() => {
                          setLocationTab(tab.key);
                          setHoveredDungeon(null);
                        }}
                        className={`px-3 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isAct
                            ? 'bg-[#e2b14e]/20 text-[#f5d07a]'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-1.5 content-start overflow-y-auto pr-1 dark-scroll flex-1"
                onScroll={() => {
                  if (hoveredDungeon) setHoveredDungeon(null);
                }}
              >
                {displayedLocations.map((z) => {
                  const unlocked = isZoneUnlocked(meta, z.id);
                  const cleared = isZoneCleared(meta, z.id);
                  const heroicUnlocked = z.isDungeon && isDungeonHeroicUnlocked(meta, z.id);
                  const heroicCleared = z.isDungeon && isDungeonHeroicCleared(meta, z.id);
                  const active = z.id === selectedZoneId;
                  const reqZone = z.isDungeon ? getRequiredZoneForDungeon(z.id) : null;
                  const lockedTooltip =
                    !unlocked && reqZone
                      ? `Complete ${reqZone.name} first to unlock ${z.name}. +250g reward on completion · Dungeon XP Shards (+50% XP).`
                      : undefined;
                  return (
                    <button
                      key={z.id}
                      type="button"
                      title={lockedTooltip}
                      data-location-id={z.id}
                      onMouseEnter={(e) => {
                        if (!unlocked && reqZone) {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setHoveredDungeon({
                            name: z.name,
                            requiredZoneName: reqZone.name,
                            x: rect.left + rect.width / 2,
                            y: rect.top,
                          });
                        }
                      }}
                      onMouseLeave={() => setHoveredDungeon(null)}
                      onFocus={(e) => {
                        if (!unlocked && reqZone) {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setHoveredDungeon({
                            name: z.name,
                            requiredZoneName: reqZone.name,
                            x: rect.left + rect.width / 2,
                            y: rect.top,
                          });
                        }
                      }}
                      onBlur={() => setHoveredDungeon(null)}
                      onClick={() => onSelectZone(z.id)}
                      className={`rounded-lg px-2.5 py-1.5 border text-left transition-all duration-150 cursor-pointer ${
                        active
                          ? 'bg-[#e2b14e]/15 border-[#e2b14e] text-slate-50'
                          : unlocked
                            ? 'bg-white/[0.03] border-white/[0.08] text-slate-200 hover:bg-white/[0.06] hover:border-white/[0.2]'
                            : 'bg-black/35 border-white/[0.05] text-slate-500 hover:border-amber-400/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold truncate flex items-center gap-1.5">
                          {!unlocked ? (
                            <Lock className="w-3 h-3 text-slate-500 shrink-0" aria-hidden="true" />
                          ) : heroicCleared ? (
                            <Skull className="w-3 h-3 text-red-400 shrink-0" aria-hidden="true" />
                          ) : cleared ? (
                            <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" aria-hidden="true" />
                          ) : null}
                          <span className="truncate">{z.name}</span>
                        </span>
                        <span
                          className="w-3 h-3 rounded-sm shrink-0 border border-white/25"
                          style={{ background: z.ground }}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="text-[10px] text-slate-400 truncate mt-1 flex items-center gap-1">
                        <span className="truncate">
                          {z.isDungeon && !unlocked && reqZone
                            ? `Requires: ${reqZone.name}`
                            : `Boss: ${z.boss}`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num text-[#e2b14e]/85 shrink-0">+250g</span>
                        {z.isDungeon && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span
                              className={`font-mono-num shrink-0 ${
                                heroicUnlocked ? 'text-red-300/95' : 'text-purple-300/95'
                              }`}
                            >
                              {heroicUnlocked ? 'Heroic' : '+50% XP'}
                            </span>
                          </>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </main>
        </div>
      </div>

      {/* Floating Locked Dungeon Tooltip (never clipped by scroll container) */}
      {hoveredDungeon && (
        <div
          role="tooltip"
          data-testid="dungeon-lock-tooltip"
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-full obsidian-hud rounded-xl px-3 py-2 border border-[#e2b14e]/45 shadow-2xl max-w-[260px] text-center"
          style={{
            left: Math.max(140, Math.min(window.innerWidth - 140, hoveredDungeon.x)),
            top: Math.max(76, hoveredDungeon.y - 8),
          }}
        >
          <div className="text-[11px] font-bold text-[#f5d07a] flex items-center justify-center gap-1">
            <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{hoveredDungeon.name}</span>
          </div>
          <div className="text-[11px] text-slate-200 mt-0.5 leading-snug">
            Complete <span className="font-semibold text-amber-200">{hoveredDungeon.requiredZoneName}</span> first to unlock this dungeon.
          </div>
          <div className="text-[10px] text-emerald-300 font-semibold mt-0.5">
            +250g reward on completion
          </div>
          <div className="text-[10px] text-purple-300 font-semibold mt-0.5">
            Dungeon XP (+50%) · Heroic (+150%)
          </div>
        </div>
      )}
    </div>
  );
}
