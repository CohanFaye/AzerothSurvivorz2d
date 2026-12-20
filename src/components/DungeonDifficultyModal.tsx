import { useEffect, useState } from 'react';
import { Check, CheckCircle2, Lock, Shield, Skull, X } from 'lucide-react';
import {
  getZoneById,
  isDungeonHeroicCleared,
  isDungeonHeroicUnlocked,
  isZoneCleared,
} from '../game/rules';
import { DungeonDifficulty, MetaState } from '../game/types';

interface DungeonDifficultyModalProps {
  meta: MetaState;
  dungeonId: string;
  initialDifficulty: DungeonDifficulty;
  onSelect: (diff: DungeonDifficulty) => void;
  onClose: () => void;
}

export function DungeonDifficultyModal({
  meta,
  dungeonId,
  initialDifficulty,
  onSelect,
  onClose,
}: DungeonDifficultyModalProps) {
  const dungeon = getZoneById(dungeonId);
  const normalCleared = isZoneCleared(meta, dungeonId);
  const heroicUnlocked = isDungeonHeroicUnlocked(meta, dungeonId);
  const heroicCleared = isDungeonHeroicCleared(meta, dungeonId);

  const [selected, setSelected] = useState<DungeonDifficulty>(() =>
    initialDifficulty === 'heroic' && heroicUnlocked ? 'heroic' : 'normal'
  );

  useEffect(() => {
    setSelected(initialDifficulty === 'heroic' && heroicUnlocked ? 'heroic' : 'normal');
  }, [dungeonId, initialDifficulty, heroicUnlocked]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handlePick = (diff: DungeonDifficulty) => {
    if (diff === 'heroic' && !heroicUnlocked) return;
    setSelected(diff);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 sm:p-5 anim-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dungeon-diff-title"
      data-testid="dungeon-difficulty-modal"
      onClick={onClose}
    >
      <div
        className="obsidian-surface rounded-2xl max-w-xl w-full p-5 sm:p-6 anim-modal border border-[#e2b14e]/35"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-300">
              <Skull className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Select Dungeon Difficulty</span>
            </div>
            <h2
              id="dungeon-diff-title"
              className="font-display text-2xl font-black text-[#f5d07a] leading-tight mt-1 truncate"
            >
              {dungeon.name}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Final Boss: <span className="text-rose-300 font-semibold">{dungeon.boss}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close difficulty selector"
            className="ghost-action rounded-lg p-1.5 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4 text-slate-300" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          {/* Normal Difficulty */}
          <button
            type="button"
            data-testid="difficulty-option-normal"
            aria-pressed={selected === 'normal'}
            onClick={() => handlePick('normal')}
            className={`rounded-xl p-4 text-left border transition-all duration-150 cursor-pointer flex flex-col justify-between gap-3 ${
              selected === 'normal'
                ? 'bg-[#e2b14e]/15 border-[#e2b14e] ring-1 ring-[#e2b14e]/60'
                : 'bg-white/[0.03] border-white/[0.1] hover:border-white/[0.25]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-sm font-bold text-slate-100">
                  <Shield className="w-4 h-4 text-purple-300 shrink-0" aria-hidden="true" />
                  <span>Normal</span>
                </span>
                {normalCleared && (
                  <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Cleared
                  </span>
                )}
              </div>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                <li className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Enemy &amp; Boss Stats</span>
                  <span className="font-mono-num font-semibold text-slate-100">1x</span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Dungeon XP</span>
                  <span className="flex items-center gap-1 font-semibold text-purple-300">
                    <span
                      className="w-2 h-2 rotate-45 bg-purple-400 ring-1 ring-[#f5d07a]/80 inline-block"
                      aria-hidden="true"
                    />
                    +50%
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Gold Drops</span>
                  <span className="font-mono-num font-semibold text-[#f5d07a]">Standard</span>
                </li>
              </ul>
            </div>
            <div className="text-[11px] text-slate-400 pt-2 border-t border-white/[0.08]">
              {normalCleared
                ? 'Unlocks Heroic mode for this dungeon.'
                : 'Complete Normal to unlock Heroic mode.'}
            </div>
          </button>

          {/* Heroic Difficulty */}
          <button
            type="button"
            data-testid="difficulty-option-heroic"
            disabled={!heroicUnlocked}
            aria-pressed={selected === 'heroic'}
            onClick={() => handlePick('heroic')}
            className={`rounded-xl p-4 text-left border transition-all duration-150 flex flex-col justify-between gap-3 ${
              !heroicUnlocked
                ? 'bg-black/40 border-white/[0.07] opacity-70 cursor-not-allowed'
                : selected === 'heroic'
                  ? 'bg-red-500/15 border-red-400 ring-1 ring-red-400/70 cursor-pointer'
                  : 'bg-white/[0.03] border-white/[0.1] hover:border-red-400/50 cursor-pointer'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`flex items-center gap-1.5 text-sm font-bold ${
                    heroicUnlocked ? 'text-red-300' : 'text-slate-400'
                  }`}
                >
                  {heroicUnlocked ? (
                    <Skull className="w-4 h-4 text-red-400 shrink-0" aria-hidden="true" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                  )}
                  <span>Heroic</span>
                </span>
                {!heroicUnlocked ? (
                  <span className="text-[10px] font-semibold text-amber-300">Locked</span>
                ) : heroicCleared ? (
                  <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Cleared
                  </span>
                ) : null}
              </div>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                <li className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Enemy &amp; Boss Stats</span>
                  <span className="font-mono-num font-bold text-red-300">2x All</span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Heroic Dungeon XP</span>
                  <span className="flex items-center gap-1 font-semibold text-red-300">
                    <span
                      className="w-2 h-2 rotate-45 bg-red-500 ring-1 ring-red-200/80 shadow-[0_0_8px_rgba(239,68,68,0.85)] inline-block"
                      aria-hidden="true"
                    />
                    +150%
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Gold Drops</span>
                  <span className="font-mono-num font-semibold text-[#f5d07a]">Standard</span>
                </li>
              </ul>
            </div>
            <div className="text-[11px] pt-2 border-t border-white/[0.08]">
              {heroicUnlocked ? (
                <span className="text-red-200/90">
                  NPCs &amp; boss have 2x stats. Drops glowing red Heroic XP Shards.
                </span>
              ) : (
                <span className="text-amber-300/90">
                  Complete Normal difficulty first to unlock Heroic.
                </span>
              )}
            </div>
          </button>
        </div>

        <div className="flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="ghost-action rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            data-testid="modal-select-difficulty"
            onClick={() => onSelect(selected)}
            className="gold-action rounded-lg px-5 py-2 text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>Select {selected === 'heroic' ? 'Heroic' : 'Normal'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
