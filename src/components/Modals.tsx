import { useState } from 'react';
import {
  BarChart3,
  Check,
  Coins,
  Crown,
  Home,
  Lock,
  Music,
  Play,
  RotateCcw,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Volume2,
  X,
} from 'lucide-react';
import {
  EquippedArmorSlots,
  getEquippedArmorSlots,
  getWeaponTierBonus,
  SlotTier,
  TierNumber,
} from '../game/armor';
import {
  buildArmorSets,
  getClassById,
  getRaceById,
  getSavedClassLevel,
} from '../game/rules';
import { getUpgradeIconDataUrl } from '../game/sprites';
import { HudSnapshot, MetaState, UpgradeChoice } from '../game/types';
import { ClassStatsPanel } from './ClassStatsPanel';
import { SpriteCanvas } from './SpriteCanvas';
import { TalentTreePanel } from './TalentTreePanel';

interface LevelUpModalProps {
  choices: UpgradeChoice[];
  pending: number;
  focusedIndex?: number;
  onChoose: (index: number) => void;
}

export function LevelUpModal({ choices, pending, focusedIndex = -1, onChoose }: LevelUpModalProps) {
  return (
    <div className="fixed inset-0 z-40 bg-black/70 flex items-center justify-center p-3 sm:p-5 anim-fade">
      <div className="obsidian-surface rounded-2xl max-w-4xl w-full p-5 sm:p-6 anim-modal">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-[#f5d07a] leading-none">
              Choose Upgrade
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Pick one upgrade (keys 1, 2, 3 · or D-Pad / LB-RB + A on controller)
            </p>
          </div>
          <div className="font-mono-num text-xs font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-400/35 rounded-lg px-3 py-1.5">
            {pending} pending
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {choices.map((opt, idx) => {
            const imgSrc = getUpgradeIconDataUrl(opt.icon, opt.color, opt.isNewSkill);
            const isFocused = focusedIndex === idx;
            return (
              <button
                key={opt.id}
                type="button"
                style={{ animationDelay: `${idx * 55}ms` }}
                onClick={() => onChoose(idx)}
                className={`anim-card relative rounded-xl p-4 text-left transition-transform duration-150 hover:-translate-y-1 active:translate-y-0 flex flex-col gap-3 cursor-pointer ${
                  opt.isNewSkill
                    ? 'new-skill-surface'
                    : 'bg-white/[0.03] border border-white/[0.1] hover:border-[#e2b14e]'
                } ${isFocused ? 'ring-2 ring-[#f5d07a] border-[#f5d07a]' : ''}`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="font-mono-num text-[10px] font-semibold text-slate-400">
                    [{idx + 1}]
                  </span>
                  {opt.isNewSkill && (
                    <span className="text-[10px] font-bold tracking-wider uppercase text-emerald-300">
                      New Skill
                    </span>
                  )}
                </div>
                <div className="flex items-start gap-3">
                  <img
                    src={imgSrc}
                    alt={opt.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-lg shrink-0"
                  />
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-bold leading-snug ${
                        opt.isNewSkill ? 'text-emerald-200' : 'text-[#f5d07a]'
                      }`}
                    >
                      {opt.name}
                    </div>
                    <div className="text-xs text-slate-300 mt-1 leading-relaxed">{opt.desc}</div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface CharacterModalProps {
  meta: MetaState;
  raceId: string;
  classId: string;
  hud: HudSnapshot;
  inRun: boolean;
  initialTab?: 'stats' | 'talents' | 'gear';
  onSpendTalent: (talentId: string) => void;
  onResetTalents: () => void;
  onBuyArmor: (tier: TierNumber, pieceIndex: number, price: number) => void;
  onExportSave?: () => void;
  onImportSave?: (file: File) => void;
  onClose: () => void;
}

const TIER_TEXT_COLORS: Record<SlotTier, string> = {
  0: 'text-slate-600',
  1: 'text-emerald-300',
  2: 'text-[#f5d07a]',
  3: 'text-sky-300',
  4: 'text-purple-300',
  5: 'text-rose-300',
};

export function CharacterModal({
  meta,
  raceId,
  classId,
  hud,
  inRun,
  initialTab = 'talents',
  onSpendTalent,
  onResetTalents,
  onBuyArmor,
  onExportSave,
  onImportSave,
  onClose,
}: CharacterModalProps) {
  const [tab, setTab] = useState<'stats' | 'talents' | 'gear'>(initialTab);
  const [armorPreview, setArmorPreview] = useState<'equipped' | TierNumber>('equipped');
  const cls = getClassById(classId);
  const race = getRaceById(raceId);
  const sets = buildArmorSets(cls.id);
  const equippedSlots = getEquippedArmorSlots(meta.ownedPieces, cls.id, meta.equippedPieces);
  const previewSlots: EquippedArmorSlots =
    armorPreview === 'equipped'
      ? equippedSlots
      : [armorPreview, armorPreview, armorPreview, armorPreview, armorPreview];
  const equippedWeaponBonus = getWeaponTierBonus(equippedSlots[4]);
  const slotLabels = ['Helm', 'Shoulders', 'Chest', 'Legs', 'Weapon'];

  return (
    <div className="fixed inset-0 z-40 bg-black/84 flex items-center justify-center p-2.5 sm:p-5 anim-fade">
      <div className="obsidian-modal rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden anim-modal">
        {/* Header */}
        <div className="flex items-start sm:items-center justify-between gap-3 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-white/[0.08]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-black text-[#f5d07a]">
              {cls.name} Sheet
            </h2>
            <span className="text-xs text-slate-400 font-mono-num">
              Saved Lv.{getSavedClassLevel(meta, cls.id)}
            </span>
            <span className="hidden sm:inline-block w-px h-3.5 bg-white/15" aria-hidden="true" />
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <span className="flex items-center gap-1 text-xs font-mono-num font-semibold text-[#f5d07a]">
                <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                {meta.gold}g
              </span>
              <span className="flex items-center gap-1 text-xs font-mono-num font-semibold text-emerald-300">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                {meta.talentPoints} TP
              </span>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close character sheet"
            onClick={onClose}
            className="ghost-action rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>

        {/* Live run stats bar */}
        {inRun && (
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 px-5 py-2.5 border-b border-white/[0.06] bg-black/25 text-[11px]">
            <div>
              <span className="text-slate-400">Damage </span>
              <span className="font-mono-num font-bold text-slate-100">
                {Math.round(hud.dmgMult * 100)}%
              </span>
            </div>
            <div>
              <span className="text-slate-400">Area </span>
              <span className="font-mono-num font-bold text-slate-100">
                {Math.round(hud.areaMult * 100)}%
              </span>
            </div>
            <div>
              <span className="text-slate-400">Haste </span>
              <span className="font-mono-num font-bold text-slate-100">
                {Math.round((1 - hud.cdMult) * 100)}%
              </span>
            </div>
            <div>
              <span className="text-slate-400">Armor </span>
              <span className="font-mono-num font-bold text-slate-100">{hud.armor}</span>
            </div>
            <div>
              <span className="text-slate-400">Regen </span>
              <span className="font-mono-num font-bold text-slate-100">
                {hud.regen.toFixed(1)}/s
              </span>
            </div>
            <div>
              <span className="text-slate-400">Leech </span>
              <span className="font-mono-num font-bold text-slate-100">
                {(hud.lifesteal * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div
          className="flex flex-wrap items-center gap-2 px-5 pt-4"
          role="tablist"
          aria-label="Character sheet sections"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'stats'}
            onClick={() => setTab('stats')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors cursor-pointer ${
              tab === 'stats'
                ? 'bg-[#e2b14e]/15 border-[#e2b14e] text-[#f5d07a]'
                : 'bg-white/[0.03] border-white/[0.08] text-slate-300 hover:border-white/20'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Class Stats</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'talents'}
            onClick={() => setTab('talents')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors cursor-pointer ${
              tab === 'talents'
                ? 'bg-[#e2b14e]/15 border-[#e2b14e] text-[#f5d07a]'
                : 'bg-white/[0.03] border-white/[0.08] text-slate-300 hover:border-white/20'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Talents</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'gear'}
            onClick={() => setTab('gear')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors cursor-pointer ${
              tab === 'gear'
                ? 'bg-[#e2b14e]/15 border-[#e2b14e] text-[#f5d07a]'
                : 'bg-white/[0.03] border-white/[0.08] text-slate-300 hover:border-white/20'
            }`}
          >
            <Shield className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tier Armor Sets</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-3 dark-scroll">
          {tab === 'stats' ? (
            <ClassStatsPanel
              meta={meta}
              raceId={race.id}
              classId={cls.id}
              hud={hud}
              inRun={inRun}
              onExportSave={onExportSave}
              onImportSave={onImportSave}
            />
          ) : tab === 'talents' ? (
            <TalentTreePanel
              meta={meta}
              classId={cls.id}
              classNameLabel={cls.name}
              readOnly={inRun}
              onSpendTalent={onSpendTalent}
              onResetTalents={onResetTalents}
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] gap-4 items-start">
              {/* Live Dressing Room Preview */}
              <div className="obsidian-sub rounded-xl p-4 flex flex-col items-center text-center lg:sticky lg:top-0">
                <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  {armorPreview === 'equipped'
                    ? 'Currently Equipped'
                    : `Tier ${armorPreview} Preview`}
                </div>
                <div
                  className="relative w-36 h-36 rounded-xl mt-2.5 flex items-end justify-center overflow-hidden border border-white/[0.06]"
                  style={{
                    background: `radial-gradient(circle at 50% 62%, ${cls.color}24 0%, #090d16 74%)`,
                  }}
                >
                  <div className="anim-hero-float">
                    <SpriteCanvas
                      raceId={race.id}
                      classId={cls.id}
                      size={136}
                      scale={race.scale}
                      alignBottom
                      ownedPieces={meta.ownedPieces}
                      equippedPieces={meta.equippedPieces}
                      previewSlots={previewSlots}
                    />
                  </div>
                </div>
                <div className="text-sm font-bold text-slate-100 mt-2.5">
                  {race.name} {cls.name}
                </div>
                <div className="grid grid-cols-3 gap-1 w-full mt-3">
                  {(
                    [
                      ['equipped', 'Worn'],
                      [1, 'T1'],
                      [2, 'T2'],
                      [3, 'T3'],
                      [4, 'T4'],
                      [5, 'T5'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={String(key)}
                      type="button"
                      onClick={() => setArmorPreview(key)}
                      className={`rounded-md py-1.5 text-[11px] font-semibold border transition-colors cursor-pointer ${
                        armorPreview === key
                          ? 'bg-[#e2b14e]/20 border-[#e2b14e] text-[#f5d07a]'
                          : 'bg-white/[0.03] border-white/[0.08] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-1.5 w-full mt-3 text-[10px]">
                  {slotLabels.map((lbl, i) => (
                    <div
                      key={lbl}
                      className={`rounded px-2 py-1 bg-black/30 border border-white/[0.06] flex items-center justify-between ${
                        i === 4 ? 'col-span-2' : ''
                      }`}
                    >
                      <span className="text-slate-400">{lbl}</span>
                      <span className={`font-mono-num font-bold ${TIER_TEXT_COLORS[equippedSlots[i]]}`}>
                        {equippedSlots[i] > 0 ? `T${equippedSlots[i]}` : '—'}
                      </span>
                    </div>
                  ))}
                </div>
                {equippedWeaponBonus && (
                  <div className="w-full mt-2 rounded-lg px-2 py-1.5 bg-amber-500/10 border border-[#e2b14e]/35 text-[10px] text-amber-200 leading-snug">
                    <div className="font-semibold text-[#f5d07a]">Weapon Stat Bonus</div>
                    <div className="font-mono-num mt-0.5">{equippedWeaponBonus.label}</div>
                  </div>
                )}
              </div>

              {/* Tier 1–5 Set Cards */}
              <div className="space-y-4">
                {sets.map((set) => {
                  const owned = meta.ownedPieces[set.id] || [];
                  const wornCount = equippedSlots.filter((t) => t === set.tier).length;
                  return (
                    <div key={set.id} className="obsidian-sub rounded-xl p-4 space-y-3" data-tier-set={set.tier}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold text-[#f5d07a] flex flex-wrap items-center gap-2">
                            <span>{set.name}</span>
                            <span className="font-mono-num text-[11px] text-slate-400 font-normal">
                              Tier {set.tier} · {owned.length}/5 owned · {wornCount} worn · {set.price}g/piece
                            </span>
                          </div>
                          <div className="text-xs text-emerald-300/95 mt-0.5">
                            (2) {set.b2} · (4) {set.b4}
                          </div>
                          <div className="text-[11px] text-amber-200/90 mt-0.5">
                            Weapon: {set.weaponBonus}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setArmorPreview(set.tier)}
                          className="ghost-action rounded-md px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                        >
                          Preview Full Set
                        </button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2">
                        {set.pieces.map((pName, idx) => {
                          const has = owned.includes(idx);
                          const worn = equippedSlots[idx] === set.tier;
                          const isWeapon = idx === 4;
                          return (
                            <button
                              key={pName}
                              type="button"
                              data-armor-piece={`${set.id}_${idx}`}
                              data-armor-worn={worn ? 'true' : 'false'}
                              onClick={() => {
                                onBuyArmor(set.tier, idx, set.price);
                                setArmorPreview('equipped');
                              }}
                              className={`rounded-lg p-2.5 border text-left transition-all duration-150 cursor-pointer flex flex-col justify-between ${
                                worn
                                  ? 'bg-emerald-500/12 border-emerald-400/55 text-emerald-200 hover:border-emerald-300'
                                  : has
                                    ? 'bg-amber-500/8 border-[#e2b14e]/35 text-slate-200 hover:border-[#e2b14e]'
                                    : 'bg-black/30 border-white/[0.09] text-slate-200 hover:border-[#e2b14e]'
                              }`}
                            >
                              <div>
                                <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                                  {slotLabels[idx]}
                                </div>
                                <div className="text-[11.5px] font-semibold flex items-start gap-1.5 mt-0.5 leading-tight">
                                  {worn ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                                  ) : isWeapon ? (
                                    <Swords className="w-3.5 h-3.5 text-[#e2b14e] shrink-0 mt-0.5" aria-hidden="true" />
                                  ) : (
                                    <Shield className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                                  )}
                                  <span>{pName}</span>
                                </div>
                                {isWeapon && (
                                  <div className="text-[10px] font-mono-num text-amber-200/90 mt-1.5 leading-tight">
                                    {set.weaponBonus}
                                  </div>
                                )}
                              </div>
                              <div
                                className={`text-[10.5px] font-mono-num mt-2 ${
                                  worn
                                    ? 'text-emerald-300'
                                    : has
                                      ? 'text-amber-300/90'
                                      : 'text-[#f5d07a]'
                                }`}
                              >
                                {worn ? 'Equipped' : has ? 'Put On' : `Buy ${set.price}g`}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface PauseModalProps {
  hud: HudSnapshot;
  musicVolume?: number;
  sfxVolume?: number;
  onMusicVolumeChange?: (val: number) => void;
  onSfxVolumeChange?: (val: number) => void;
  onResume: () => void;
  onOpenChar: () => void;
  onRestart: () => void;
  onMenu: () => void;
}

export function PauseModal({
  hud,
  musicVolume = 0.72,
  sfxVolume = 0.85,
  onMusicVolumeChange,
  onSfxVolumeChange,
  onResume,
  onOpenChar,
  onRestart,
  onMenu,
}: PauseModalProps) {
  return (
    <div className="fixed inset-0 z-40 bg-black/68 flex items-center justify-center p-4 anim-fade">
      <div className="obsidian-surface rounded-2xl max-w-sm w-full p-6 text-center anim-modal">
        <h2 className="font-display text-2xl font-black text-[#f5d07a]">Paused</h2>
        <p className="text-xs text-slate-400 mt-1 mb-5">
          {hud.heroName} · {hud.zoneName}
        </p>

        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="obsidian-sub rounded-lg p-2.5">
            <div className="text-[10px] text-slate-400">Level</div>
            <div className="font-mono-num text-base font-bold text-sky-300">{hud.level}</div>
          </div>
          <div className="obsidian-sub rounded-lg p-2.5">
            <div className="text-[10px] text-slate-400">Kills</div>
            <div className="font-mono-num text-base font-bold text-rose-300">{hud.kills}</div>
          </div>
          <div className="obsidian-sub rounded-lg p-2.5">
            <div className="text-[10px] text-slate-400">Gold</div>
            <div className="font-mono-num text-base font-bold text-[#f5d07a]">{hud.runGold}g</div>
          </div>
        </div>

        {(onMusicVolumeChange || onSfxVolumeChange) && (
          <div className="obsidian-sub rounded-xl p-3 mb-4 space-y-2.5 text-left">
            {onMusicVolumeChange && (
              <label className="flex items-center gap-2.5 text-[11px] font-semibold text-slate-300">
                <Music className="w-3.5 h-3.5 text-[#f5d07a] shrink-0" aria-hidden="true" />
                <span className="w-11 shrink-0">Music</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(musicVolume * 100)}
                  onChange={(e) => onMusicVolumeChange(Number(e.target.value) / 100)}
                  className="flex-1 accent-[#e2b14e] h-1.5 cursor-pointer"
                  aria-label="Music volume"
                />
                <span className="font-mono-num text-[10px] text-slate-400 w-8 text-right">
                  {Math.round(musicVolume * 100)}%
                </span>
              </label>
            )}
            {onSfxVolumeChange && (
              <label className="flex items-center gap-2.5 text-[11px] font-semibold text-slate-300">
                <Volume2 className="w-3.5 h-3.5 text-sky-300 shrink-0" aria-hidden="true" />
                <span className="w-11 shrink-0">SFX</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(sfxVolume * 100)}
                  onChange={(e) => onSfxVolumeChange(Number(e.target.value) / 100)}
                  className="flex-1 accent-[#e2b14e] h-1.5 cursor-pointer"
                  aria-label="Sound effects volume"
                />
                <span className="font-mono-num text-[10px] text-slate-400 w-8 text-right">
                  {Math.round(sfxVolume * 100)}%
                </span>
              </label>
            )}
          </div>
        )}

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onResume}
            className="gold-action rounded-lg px-4 py-2.5 text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            <span>Resume</span>
          </button>
          <button
            type="button"
            onClick={onOpenChar}
            className="ghost-action rounded-lg px-4 py-2 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#e2b14e]" aria-hidden="true" />
            <span>Talents &amp; Gear</span>
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onRestart}
              className="ghost-action rounded-lg px-3 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Restart</span>
            </button>
            <button
              type="button"
              onClick={onMenu}
              className="ghost-action rounded-lg px-3 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer hover:border-rose-400/60 hover:text-rose-200"
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span>End Round</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export interface ConfirmModalDetail {
  label: string;
  value: string;
  tone?: 'gold' | 'emerald' | 'sky' | 'rose' | 'slate';
}

export interface ConfirmModalAvailabilityItem {
  id: string;
  name: string;
  unlocked: boolean;
  color?: string;
}

export interface ConfirmModalAvailability {
  heading: string;
  items: ConfirmModalAvailabilityItem[];
  note?: string;
}

interface ConfirmModalProps {
  title: string;
  message: string;
  details?: ConfirmModalDetail[];
  availability?: ConfirmModalAvailability;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'amber' | 'rose';
  onConfirm: () => void;
  onCancel: () => void;
}

const DETAIL_TONE_CLASS: Record<NonNullable<ConfirmModalDetail['tone']>, string> = {
  gold: 'text-[#f5d07a]',
  emerald: 'text-emerald-300',
  sky: 'text-sky-300',
  rose: 'text-rose-300',
  slate: 'text-slate-200',
};

export function ConfirmModal({
  title,
  message,
  details = [],
  availability,
  confirmLabel,
  cancelLabel = 'Cancel',
  tone = 'amber',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 anim-fade"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-confirm-modal="true"
    >
      <div className="obsidian-surface rounded-2xl max-w-md w-full p-5 sm:p-6 text-center anim-modal">
        <h3
          className={`font-display text-xl sm:text-2xl font-black ${
            tone === 'rose' ? 'text-rose-300' : 'text-[#f5d07a]'
          }`}
        >
          {title}
        </h3>
        <p className="text-sm text-slate-200 mt-2.5 leading-relaxed">{message}</p>

        {details.length > 0 && (
          <div className="obsidian-sub rounded-xl p-3 mt-4 space-y-1.5 text-left">
            {details.map((d) => (
              <div key={d.label} className="flex items-start justify-between gap-3 text-xs">
                <span className="text-slate-400 shrink-0">{d.label}</span>
                <span
                  className={`font-mono-num font-semibold text-right ${
                    DETAIL_TONE_CLASS[d.tone || 'slate']
                  }`}
                >
                  {d.value}
                </span>
              </div>
            ))}
          </div>
        )}

        {availability && availability.items.length > 0 && (
          <div className="obsidian-sub rounded-xl p-3 mt-3 text-left" data-confirm-availability="true">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                {availability.heading}
              </span>
              <span className="font-mono-num text-[10px] font-semibold text-slate-400">
                {availability.items.filter((i) => i.unlocked).length}/{availability.items.length} unlocked
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto dark-scroll">
              {availability.items.map((item) => (
                <span
                  key={item.id}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold border ${
                    item.unlocked
                      ? 'bg-emerald-500/12 border-emerald-400/35 text-emerald-200'
                      : 'bg-white/[0.03] border-white/[0.1] text-slate-400'
                  }`}
                >
                  {item.color && (
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                  )}
                  <span>{item.name}</span>
                  {!item.unlocked && (
                    <Lock className="w-2.5 h-2.5 text-slate-500 shrink-0" aria-hidden="true" />
                  )}
                </span>
              ))}
            </div>
            {availability.note && (
              <p className="text-[11px] text-amber-300 mt-2 leading-snug">{availability.note}</p>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 mt-5">
          <button
            type="button"
            data-confirm-cancel="true"
            onClick={onCancel}
            className="ghost-action rounded-lg px-4 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            data-confirm-accept="true"
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2.5 text-xs sm:text-sm font-extrabold cursor-pointer ${
              tone === 'rose'
                ? 'bg-rose-600/90 hover:bg-rose-500 border border-rose-400/50 text-white'
                : 'gold-action'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

interface GameOverModalProps {
  hud: HudSnapshot;
  onRetry: () => void;
  onMenu: () => void;
}

export function GameOverModal({ hud, onRetry, onMenu }: GameOverModalProps) {
  const victory = hud.gameOverVictory;
  return (
    <div className="fixed inset-0 z-40 bg-black/78 flex items-center justify-center p-4 anim-fade">
      <div className="obsidian-surface rounded-2xl max-w-md w-full p-6 text-center anim-modal">
        <div className="flex justify-center mb-3">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
              victory
                ? 'bg-[#e2b14e]/15 border-[#e2b14e]/50 text-[#f5d07a]'
                : 'bg-rose-500/15 border-rose-500/40 text-rose-400'
            }`}
          >
            {victory ? (
              <Crown className="w-6 h-6" aria-hidden="true" />
            ) : (
              <Skull className="w-6 h-6" aria-hidden="true" />
            )}
          </div>
        </div>

        <h2
          className={`font-display text-3xl font-black mb-2 ${
            victory ? 'text-[#f5d07a]' : 'text-rose-400'
          }`}
        >
          {victory ? 'Zone Cleared' : 'You Have Fallen'}
        </h2>
        <p className="text-sm text-slate-300 mb-5 leading-relaxed">{hud.gameOverSummary}</p>

        <div className="grid grid-cols-3 gap-2.5 mb-6">
          <div className="obsidian-sub rounded-xl p-3">
            <div className="text-[11px] text-slate-400">Level</div>
            <div className="font-mono-num text-lg font-bold text-sky-300">{hud.level}</div>
          </div>
          <div className="obsidian-sub rounded-xl p-3">
            <div className="text-[11px] text-slate-400">Kills</div>
            <div className="font-mono-num text-lg font-bold text-rose-300">{hud.kills}</div>
          </div>
          <div className="obsidian-sub rounded-xl p-3">
            <div className="text-[11px] text-slate-400">Run Gold</div>
            <div className="font-mono-num text-lg font-bold text-[#f5d07a]">{hud.runGold}g</div>
          </div>
        </div>

        <div className="flex gap-2.5 justify-center">
          <button
            type="button"
            data-start="true"
            onClick={onRetry}
            className="gold-action rounded-lg px-5 py-2.5 text-sm font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <Swords className="w-4 h-4" aria-hidden="true" />
            <span>Retry Zone</span>
          </button>
          <button
            type="button"
            onClick={onMenu}
            className="ghost-action rounded-lg px-5 py-2.5 text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
}
