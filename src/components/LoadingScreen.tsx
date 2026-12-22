import { useEffect, useRef, useState } from 'react';
import { HardDrive } from 'lucide-react';
import { MetaState } from '../game/types';

interface LoadingScreenProps {
  meta: MetaState;
  isNewSave: boolean;
  savedRunActive: boolean;
  onReachFull?: () => void;
  onComplete: () => void;
}

interface LoadingStage {
  maxPct: number;
  label: string;
}

const LOADING_STAGES: LoadingStage[] = [
  { maxPct: 16, label: 'Initializing realm engine…' },
  { maxPct: 36, label: 'Loading 13 classes & 27 races…' },
  { maxPct: 60, label: 'Generating 23 zones & 23 dungeons…' },
  { maxPct: 78, label: 'Preparing spell evolutions & tier armor sets…' },
  { maxPct: 92, label: 'Restoring local save data from this computer…' },
  { maxPct: 99, label: 'Synchronizing talent trees & hero preview…' },
  { maxPct: 100, label: 'Ready — Entering Character Menu…' },
];

const TIPS = [
  'Progress, gold, gear, talent trees, and mid-run checkpoints save automatically to your computer.',
  'Clearing any zone unlocks its linked dungeon, where XP shards grant +50% more XP.',
  'Heroic dungeons double enemy and boss stats while rewarding +150% XP shards.',
  'Every 500 kills grants +1 Talent Point that carries over across runs.',
];

// Realistic stepped milestones: [targetPercent, delayMsBeforeNextChunk]
const REALISTIC_STEPS: ReadonlyArray<{ target: number; delay: number }> = [
  { target: 4, delay: 90 },
  { target: 11, delay: 140 },
  { target: 17, delay: 120 },
  { target: 23, delay: 240 },
  { target: 29, delay: 170 },
  { target: 34, delay: 310 },
  { target: 41, delay: 110 },
  { target: 49, delay: 130 },
  { target: 56, delay: 180 },
  { target: 61, delay: 260 },
  { target: 68, delay: 140 },
  { target: 74, delay: 210 },
  { target: 79, delay: 290 },
  { target: 85, delay: 130 },
  { target: 90, delay: 160 },
  { target: 94, delay: 220 },
  { target: 97, delay: 150 },
  { target: 99, delay: 190 },
  { target: 100, delay: 340 },
];

function getStageLabel(pct: number): string {
  for (const stage of LOADING_STAGES) {
    if (pct <= stage.maxPct) return stage.label;
  }
  return LOADING_STAGES[LOADING_STAGES.length - 1].label;
}

export function LoadingScreen({
  meta,
  isNewSave,
  savedRunActive,
  onReachFull,
  onComplete,
}: LoadingScreenProps) {
  const [percent, setPercent] = useState(0);
  const [tipIndex, setTipIndex] = useState(0);
  const [exiting, setExiting] = useState(false);
  const emberCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onReachFullRef = useRef(onReachFull);
  onReachFullRef.current = onReachFull;

  // Pick a random tip once on mount
  useEffect(() => {
    setTipIndex(Math.floor(Math.random() * TIPS.length));
  }, []);

  // Rotate tip gently while loading
  useEffect(() => {
    const id = window.setInterval(() => {
      setTipIndex((i) => (i + 1) % TIPS.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, []);

  // Realistic non-linear 0% -> 100% progression
  useEffect(() => {
    let cancelled = false;
    let stepIdx = 0;
    let timerId = 0;

    const runStep = () => {
      if (cancelled) return;
      const step = REALISTIC_STEPS[stepIdx];
      if (!step) return;
      // Add tiny natural jitter to intermediate percentages while keeping monotonic progress
      const jitter =
        step.target < 99 && step.target > 6 ? Math.floor((Math.random() - 0.35) * 2) : 0;
      const nextVal = Math.max(
        0,
        Math.min(step.target === 100 ? 100 : 99, step.target + jitter)
      );
      setPercent((prev) => Math.max(prev, nextVal));
      stepIdx += 1;

      if (step.target >= 100) {
        onReachFullRef.current?.();
        timerId = window.setTimeout(() => {
          if (cancelled) return;
          setExiting(true);
          timerId = window.setTimeout(() => {
            if (!cancelled) onCompleteRef.current();
          }, 260);
        }, step.delay);
        return;
      }

      const delayJitter = Math.floor((Math.random() - 0.5) * 55);
      timerId = window.setTimeout(runStep, Math.max(55, step.delay + delayJitter));
    };

    timerId = window.setTimeout(runStep, 80);
    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, []);

  // Subtle ambient embers matching the landing website
  useEffect(() => {
    const canvas = emberCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const embers = Array.from({ length: 34 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.7 + 0.5,
      vy: -(Math.random() * 0.55 + 0.2),
      vx: (Math.random() - 0.5) * 0.25,
      a: Math.random() * 0.55 + 0.2,
    }));

    let rafId = 0;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of embers) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(230, 184, 76, ${p.a})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(animate);
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const stageLabel = getStageLabel(percent);
  const saveSummary = isNewSave
    ? 'New local save created on this computer'
    : `Local save restored · ${meta.gold}g · ${meta.unlockedClasses.length} classes${
        savedRunActive ? ' · Mid-run ready' : ''
      }`;

  return (
    <div
      data-testid="loading-screen"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-obsidian-950 px-6 transition-opacity duration-300 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 42%, rgba(201, 151, 44, 0.14) 0%, rgba(7, 9, 15, 0.96) 58%, #07090f 100%)',
      }}
    >
      <canvas
        ref={emberCanvasRef}
        className="pointer-events-none fixed inset-0 h-full w-full opacity-50"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg text-center">
        {/* Emblem */}
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-gold-400/50 bg-gold-500/10 shadow-[0_0_40px_rgba(201,151,44,0.28)]">
          <svg viewBox="0 0 36 36" className="h-10 w-10" aria-hidden="true">
            <defs>
              <linearGradient id="loadCrestGold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fde68a" />
                <stop offset="100%" stopColor="#c9902e" />
              </linearGradient>
            </defs>
            <path
              d="M18 2 L32 8 L29 22 L18 34 L7 22 L4 8 Z"
              fill="#0d111a"
              stroke="url(#loadCrestGold)"
              strokeWidth="2"
            />
            <path
              d="M18 8 L23 19 L18 27 L13 19 Z"
              fill="url(#loadCrestGold)"
              opacity="0.95"
            />
            <path d="M18 11 L20.5 18.5 L18 23 L15.5 18.5 Z" fill="#0d111a" />
          </svg>
        </div>

        <h1 className="font-display text-2xl sm:text-4xl font-black tracking-wider text-slate-50">
          Azeroth Survivorz <span className="text-gold-400">2d</span>
        </h1>
        <p className="mt-1.5 text-xs tracking-wide text-slate-400 uppercase">
          13 Classes · 27 Races · 23 Zones · 23 Dungeons
        </p>

        {/* Loading Bar Frame */}
        <div className="mt-9 rounded-2xl border border-gold-500/30 bg-obsidian-900/90 p-5 shadow-2xl">
          <div className="mb-2.5 flex items-center justify-between gap-3 text-xs">
            <span
              data-testid="loading-stage-label"
              className="truncate font-medium text-slate-200 text-left"
            >
              {stageLabel}
            </span>
            <span
              data-testid="loading-percent"
              className="font-mono-num text-sm font-bold text-gold-300 shrink-0"
            >
              {percent}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Game loading progress"
            className="relative h-3.5 w-full overflow-hidden rounded-full border border-white/10 bg-obsidian-950 p-[2px]"
          >
            <div
              className="relative h-full rounded-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-300 transition-[width] duration-150 ease-out"
              style={{ width: `${percent}%` }}
            >
              <div className="loading-shimmer absolute inset-0 rounded-full" />
              {percent > 2 && percent < 100 && (
                <span className="absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 translate-x-1/2 rounded-full bg-amber-100/90 blur-[4px]" />
              )}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <HardDrive className="h-3.5 w-3.5 text-emerald-400/90 shrink-0" aria-hidden="true" />
            <span className="truncate">{saveSummary}</span>
          </div>
        </div>

        {/* Tip */}
        <p className="mt-6 min-h-[2.5rem] text-xs leading-relaxed text-slate-400/90">
          <span className="font-semibold text-gold-400">Tip:</span> {TIPS[tipIndex]}
        </p>
      </div>
    </div>
  );
}
