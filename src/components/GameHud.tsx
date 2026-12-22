import {
  Coins,
  Crown,
  Flame,
  Home,
  Pause,
  Play,
  ScrollText,
  Skull,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
  Zap,
  Crosshair,
  CircleDot,
  Swords,
} from 'lucide-react';
import {
  formatClock,
  getCountdownUrgency,
  getCountdownWholeSecond,
  MAX_LEVEL,
  ZONE_COUNTDOWN_SEC,
} from '../game/rules';
import { SlotTier } from '../game/armor';
import { HudSnapshot, SpellKind } from '../game/types';
import { SpriteCanvas } from './SpriteCanvas';

interface GameHudProps {
  hud: HudSnapshot;
  ownedPieces?: Record<string, number[]>;
  equippedPieces?: Record<string, Record<number, SlotTier>>;
  onOpenChar: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onReturnMenu: () => void;
  onSkipCountdown?: () => void;
}

function SpellGlyph({ kind, color }: { kind: SpellKind; color: string }) {
  const props = { className: 'w-5 h-5', style: { color }, 'aria-hidden': true as const };
  switch (kind) {
    case 'cleave':
      return <Swords {...props} />;
    case 'dash':
      return <Wind {...props} />;
    case 'nova':
      return <CircleDot {...props} />;
    case 'aoe':
      return <Flame {...props} />;
    case 'beam':
      return <Zap {...props} />;
    default:
      return <Crosshair {...props} />;
  }
}

export function GameHud({
  hud,
  ownedPieces,
  equippedPieces,
  onOpenChar,
  onTogglePause,
  onToggleMute,
  onReturnMenu,
  onSkipCountdown,
}: GameHudProps) {
  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const hpGhostPct = Math.max(hpPct, Math.min(100, (hud.hpGhost / Math.max(1, hud.maxHp)) * 100));
  const isMaxLevel = hud.level >= MAX_LEVEL;
  const xpPct = isMaxLevel ? 100 : Math.max(0, Math.min(100, (hud.xp / Math.max(1, hud.xpToNext)) * 100));
  const timerPct = Math.max(0, Math.min(100, (hud.time / Math.max(1, hud.zoneDuration)) * 100));
  const bossPct = Math.max(0, Math.min(100, (hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100));
  const bossGhostPct = Math.max(bossPct, Math.min(100, hud.bossGhost * 100));
  const countdownRemaining = hud.countdownRemaining ?? 0;
  const countdownTotal = Math.max(1, hud.countdownTotal ?? ZONE_COUNTDOWN_SEC);
  const countdownSec = getCountdownWholeSecond(countdownRemaining);
  const countdownUrgency = getCountdownUrgency(countdownSec);
  const countdownPct = Math.max(0, Math.min(100, (countdownRemaining / countdownTotal) * 100));
  const showFightFlash = countdownSec === 0 && (hud.fightFlashTimer ?? 0) > 0;

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-2.5 sm:p-3.5">
      {/* Top Perimeter Clusters */}
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        {/* Top-Left: Hero Frame & Counters */}
        <div className="flex flex-col gap-1.5 pointer-events-auto min-w-0">
          <div className="obsidian-hud rounded-xl px-2.5 py-2 flex items-center gap-2.5 min-w-[210px] sm:min-w-[252px]">
            <div
              className="w-11 h-11 rounded-lg flex items-center justify-center shrink-0 border"
              style={{
                background: `radial-gradient(circle, ${hud.classColor}26 0%, #090d16 80%)`,
                borderColor: `${hud.classColor}55`,
              }}
            >
              <SpriteCanvas
                raceId={hud.raceId}
                classId={hud.classId}
                size={40}
                ownedPieces={ownedPieces}
                equippedPieces={equippedPieces}
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-100 truncate">{hud.heroName}</span>
                <span className="font-mono-num text-[11px] font-bold text-[#f5d07a] shrink-0">
                  Lv.{hud.level}
                </span>
              </div>

              {/* Health bar with delayed trailing damage ghost */}
              <div className="relative w-full h-2.5 rounded-full bg-black/70 overflow-hidden border border-white/[0.1] mt-1.5">
                <div
                  className="absolute inset-y-0 left-0 bg-rose-400/60"
                  style={{ width: `${hpGhostPct}%` }}
                />
                <div
                  className="relative h-full bg-gradient-to-r from-emerald-500 to-lime-400"
                  style={{ width: `${hpPct}%` }}
                />
              </div>

              <div className="flex justify-between items-center text-[10px] font-mono-num text-slate-300 mt-1 leading-none">
                <span aria-label="Health">
                  {Math.ceil(hud.hp)}/{Math.ceil(hud.maxHp)}
                </span>
                <span className={isMaxLevel ? 'text-[#f5d07a] font-bold' : 'text-sky-300/90'}>
                  {isMaxLevel ? 'MAX' : `${Math.floor(hud.xp)}/${hud.xpToNext} XP`}
                </span>
              </div>

              {/* XP progress bar */}
              <div className="w-full h-1 rounded-full bg-black/70 overflow-hidden mt-1">
                <div
                  className={`h-full transition-[width] duration-150 ${isMaxLevel ? 'bg-[#e2b14e]' : 'bg-sky-400'}`}
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 px-2.5 py-1.5 obsidian-hud rounded-lg text-[11px] font-semibold w-fit">
            <span className="flex items-center gap-1 text-[#f5d07a] font-mono-num" aria-label="Run gold">
              <Coins className="w-3.5 h-3.5" aria-hidden="true" />
              {hud.runGold}g
            </span>
            <span className="w-px h-3 bg-white/15" aria-hidden="true" />
            <span className="flex items-center gap-1 text-rose-300 font-mono-num" aria-label="Kills">
              <Skull className="w-3.5 h-3.5" aria-hidden="true" />
              {hud.kills}
            </span>
            {hud.talentPoints > 0 && (
              <>
                <span className="w-px h-3 bg-white/15" aria-hidden="true" />
                <span className="flex items-center gap-1 text-emerald-300 font-mono-num">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  {hud.talentPoints} TP
                </span>
              </>
            )}
          </div>
        </div>

        {/* Top-Center: Zone Timer & Boss Bar */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <div className="obsidian-hud rounded-xl px-4 py-1.5 text-center min-w-[138px]">
            <div className="text-[10px] font-semibold tracking-wider uppercase text-[#e2b14e] truncate max-w-[200px] flex items-center justify-center gap-1">
              {hud.isDungeon && hud.dungeonDifficulty === 'heroic' && (
                <Skull className="w-3 h-3 text-red-400 shrink-0" aria-hidden="true" />
              )}
              <span className="truncate">{hud.zoneName}</span>
              {hud.isDungeon && hud.dungeonDifficulty === 'heroic' && (
                <span className="text-red-400 shrink-0">Heroic</span>
              )}
            </div>
            <div
              className="font-mono-num text-base sm:text-xl font-bold text-slate-50 leading-tight"
              aria-label="Elapsed zone time"
            >
              {formatClock(hud.time, hud.zoneDuration)}
              <span className="text-slate-400 text-xs font-medium"> / 10:00</span>
            </div>
            <div className="w-full h-0.5 rounded-full bg-white/10 mt-1 overflow-hidden">
              <div
                className="h-full bg-[#e2b14e]"
                style={{ width: `${timerPct}%` }}
              />
            </div>
          </div>

          {hud.bossActive && (
            <div className="obsidian-hud rounded-xl px-3.5 py-2 w-[260px] sm:w-[330px] border-rose-500/50 anim-modal">
              <div className="flex items-center justify-between text-[11px] font-bold text-rose-300 mb-1">
                <span className="flex items-center gap-1.5 truncate">
                  <Crown className="w-3.5 h-3.5 text-[#f5d07a] shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {hud.bossName}
                    {hud.isDungeon && hud.dungeonDifficulty === 'heroic' ? ' (Heroic)' : ''}
                  </span>
                </span>
                <span className="font-mono-num">{Math.round(bossPct)}%</span>
              </div>
              <div className="relative w-full h-2.5 rounded-full bg-black/80 overflow-hidden border border-rose-500/35">
                <div
                  className="absolute inset-y-0 left-0 bg-amber-300/60"
                  style={{ width: `${bossGhostPct}%` }}
                />
                <div
                  className="relative h-full bg-gradient-to-r from-rose-600 via-red-500 to-amber-400"
                  style={{ width: `${bossPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Top-Right: Utility Controls */}
        <div className="flex items-center gap-1.5 pointer-events-auto shrink-0">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenChar();
            }}
            aria-label="Open character sheet"
            className="ghost-action rounded-lg px-2.5 sm:px-3 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <ScrollText className="w-3.5 h-3.5 text-[#e2b14e]" aria-hidden="true" />
            <span className="hidden md:inline">Character (C)</span>
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
            className="ghost-action rounded-lg p-2 cursor-pointer"
          >
            {hud.muted ? (
              <VolumeX className="w-4 h-4 text-slate-400" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4 text-slate-200" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onTogglePause();
            }}
            aria-label={hud.screen === 'paused' ? 'Resume game' : 'Pause game'}
            className="ghost-action rounded-lg px-2.5 py-2 text-xs font-semibold flex items-center gap-1 whitespace-nowrap cursor-pointer"
          >
            {hud.screen === 'paused' ? (
              <Play className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
            ) : (
              <Pause className="w-3.5 h-3.5 text-slate-200" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{hud.screen === 'paused' ? 'Resume' : 'Pause'}</span>
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onReturnMenu();
            }}
            aria-label="Return to menu"
            className="ghost-action rounded-lg p-2 cursor-pointer"
          >
            <Home className="w-4 h-4 text-slate-300" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Center Zone Entry Countdown / FIGHT! Flash */}
      {countdownSec > 0 && hud.screen === 'playing' && (
        <div className="flex flex-col items-center justify-center pointer-events-none select-none my-auto">
          <div
            data-testid="zone-countdown"
            className="obsidian-hud rounded-2xl px-8 py-5 flex flex-col items-center gap-2 border border-[#e2b14e]/45 shadow-2xl min-w-[240px]"
          >
            <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#e2b14e]">
              {hud.zoneName}
            </div>
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-300">
              Battle Begins In
            </div>
            <div
              key={countdownSec}
              data-testid="zone-countdown-number"
              className={`font-mono-num text-6xl sm:text-7xl font-black leading-none drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)] anim-modal ${
                countdownUrgency === 'final' ? 'text-rose-400' : 'text-[#f5d07a]'
              }`}
              aria-live="assertive"
            >
              {countdownSec}
            </div>
            <div className="w-44 h-1.5 rounded-full bg-black/75 overflow-hidden border border-white/10 mt-1">
              <div
                className={`h-full transition-[width] duration-75 ${
                  countdownUrgency === 'final'
                    ? 'bg-gradient-to-r from-rose-600 to-amber-400'
                    : 'bg-gradient-to-r from-[#c8963e] to-[#f5d07a]'
                }`}
                style={{ width: `${countdownPct}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              Move to position before enemies spawn
            </div>
            {onSkipCountdown && (
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSkipCountdown();
                }}
                className="pointer-events-auto ghost-action rounded-lg px-3.5 py-1.5 mt-1 text-[11px] font-semibold text-slate-200 hover:text-[#f5d07a] cursor-pointer"
              >
                {hud.gamepadConnected ? 'Skip (Space / A)' : 'Skip (Space)'}
              </button>
            )}
          </div>
        </div>
      )}

      {showFightFlash && hud.screen === 'playing' && (
        <div
          data-testid="zone-fight-flash"
          className="flex items-center justify-center pointer-events-none select-none my-auto"
        >
          <div className="text-5xl sm:text-7xl font-black uppercase tracking-[0.22em] text-[#f5d07a] drop-shadow-[0_6px_28px_rgba(226,177,78,0.65)] anim-modal">
            FIGHT!
          </div>
        </div>
      )}

      {/* Bottom Spell Action Bar */}
      <div className="flex justify-center">
        <div className="obsidian-hud rounded-2xl px-2.5 py-2 flex items-center gap-2 pointer-events-auto">
          {hud.spells.map((sp) => {
            const onCd = sp.remaining > 0.05;
            const cdPct = onCd ? Math.min(100, (sp.remaining / sp.cooldown) * 100) : 0;
            return (
              <div
                key={sp.id}
                title={`${sp.name} (Rank ${sp.level}) · ${sp.kind}`}
                className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-black/55 border flex items-center justify-center overflow-hidden"
                style={{
                  borderColor: onCd
                    ? 'rgba(255,255,255,0.12)'
                    : sp.color === '#090b10'
                      ? '#00f5ff'
                      : `${sp.color}aa`,
                  boxShadow:
                    !onCd && (sp.color === '#090b10' || sp.color === '#00f5ff')
                      ? '0 0 10px rgba(0, 245, 255, 0.5)'
                      : !onCd && hud.classId === 'demonhunter'
                        ? '0 0 8px rgba(232, 121, 249, 0.45)'
                        : undefined,
                }}
              >
                <SpellGlyph kind={sp.kind} color={sp.color === '#090b10' ? '#00f5ff' : sp.color} />

                {/* Vertical cooldown sweep */}
                {onCd && (
                  <div
                    className="absolute inset-x-0 bottom-0 bg-black/72"
                    style={{ height: `${cdPct}%` }}
                  />
                )}
                {onCd && (
                  <span className="relative z-10 font-mono-num text-[10px] font-bold text-slate-100 drop-shadow">
                    {sp.remaining.toFixed(1)}
                  </span>
                )}

                <span className="absolute top-0.5 right-1 font-mono-num text-[9px] font-bold text-[#f5d07a]">
                  {sp.level}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
