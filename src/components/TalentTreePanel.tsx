import { useEffect, useMemo, useState } from 'react';
import {
  Crown,
  Eye,
  Flame,
  Hammer,
  Heart,
  Lock,
  Moon,
  RotateCcw,
  Shield,
  Skull,
  Snowflake,
  Sparkles,
  Sun,
  Swords,
  Wind,
  Zap,
} from 'lucide-react';
import {
  getClassPointsSpent,
  getClassTalentTree,
  getSpecPointsSpent,
  isTalentUnlocked,
} from '../game/rules';
import { formatTalentEffects } from '../game/talents';
import { MetaState, TalentDef, TalentSpecDef } from '../game/types';

function TalentIcon({ name, className }: { name: string; className?: string }) {
  switch (name) {
    case 'swords': return <Swords className={className} aria-hidden="true" />;
    case 'shield': return <Shield className={className} aria-hidden="true" />;
    case 'flame': return <Flame className={className} aria-hidden="true" />;
    case 'heart': return <Heart className={className} aria-hidden="true" />;
    case 'zap': return <Zap className={className} aria-hidden="true" />;
    case 'wind': return <Wind className={className} aria-hidden="true" />;
    case 'crown': return <Crown className={className} aria-hidden="true" />;
    case 'sun': return <Sun className={className} aria-hidden="true" />;
    case 'moon': return <Moon className={className} aria-hidden="true" />;
    case 'snowflake': return <Snowflake className={className} aria-hidden="true" />;
    case 'skull': return <Skull className={className} aria-hidden="true" />;
    case 'eye': return <Eye className={className} aria-hidden="true" />;
    case 'hammer': return <Hammer className={className} aria-hidden="true" />;
    default: return <Sparkles className={className} aria-hidden="true" />;
  }
}

interface TalentTreePanelProps {
  meta: MetaState;
  classId: string;
  classNameLabel: string;
  readOnly?: boolean;
  onSpendTalent: (talentId: string) => void;
  onResetTalents: () => void;
}

export function TalentTreePanel({
  meta,
  classId,
  classNameLabel,
  readOnly = false,
  onSpendTalent,
  onResetTalents,
}: TalentTreePanelProps) {
  const tree = useMemo(() => getClassTalentTree(classId), [classId]);
  const tMap = meta.talents[classId] || {};
  const totalSpent = getClassPointsSpent(meta, classId);
  const totalPossible = tree.reduce(
    (sum, s) => sum + s.nodes.reduce((ns, n) => ns + n.max, 0),
    0
  );

  const [selectedId, setSelectedId] = useState<string>(() => tree[0]?.nodes[0]?.id || '');

  useEffect(() => {
    const exists = tree.some((s) => s.nodes.some((n) => n.id === selectedId));
    if (!exists) {
      setSelectedId(tree[0]?.nodes[0]?.id || '');
    }
  }, [tree, selectedId]);

  const selectedEntry = useMemo(() => {
    for (const spec of tree) {
      const node = spec.nodes.find((n) => n.id === selectedId);
      if (node) return { spec, node };
    }
    return tree[0] ? { spec: tree[0], node: tree[0].nodes[0] } : null;
  }, [tree, selectedId]);

  const gridCols =
    tree.length === 2
      ? 'grid-cols-1 md:grid-cols-2 max-w-2xl mx-auto'
      : tree.length === 4
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
        : 'grid-cols-1 md:grid-cols-3';

  const handleNodeClick = (node: TalentDef) => {
    setSelectedId(node.id);
    if (readOnly) return;
    const rank = tMap[node.id] || 0;
    const lock = isTalentUnlocked(meta, classId, node.id);
    if (lock.unlocked && meta.talentPoints > 0 && rank < node.max) {
      onSpendTalent(node.id);
    }
  };

  const renderSpecColumn = (spec: TalentSpecDef) => {
    const specPts = getSpecPointsSpent(meta, classId, spec.id);
    const specMax = spec.nodes.reduce((s, n) => s + n.max, 0);
    const n0L = spec.nodes.find((n) => n.row === 0 && n.col === 0)!;
    const n0R = spec.nodes.find((n) => n.row === 0 && n.col === 2)!;
    const n1L = spec.nodes.find((n) => n.row === 1 && n.col === 0)!;
    const n1R = spec.nodes.find((n) => n.row === 1 && n.col === 2)!;
    const cap = spec.nodes.find((n) => n.row === 2)!;

    const r0L = tMap[n0L.id] || 0;
    const r0R = tMap[n0R.id] || 0;
    const r1L = tMap[n1L.id] || 0;
    const r1R = tMap[n1R.id] || 0;
    const rCap = tMap[cap.id] || 0;

    const leftActive = r0L > 0 && specPts >= 2;
    const rightActive = r0R > 0 && specPts >= 2;
    const capLeftActive = r1L > 0 && specPts >= 4;
    const capRightActive = r1R > 0 && specPts >= 4;

    const compact = tree.length === 4;

    const renderNode = (node: TalentDef, isCapstone = false) => {
      const rank = tMap[node.id] || 0;
      const maxed = rank >= node.max;
      const lock = isTalentUnlocked(meta, classId, node.id);
      const canInvest = !readOnly && lock.unlocked && meta.talentPoints > 0 && !maxed;
      const isSelected = selectedEntry?.node.id === node.id;

      const borderColor = maxed
        ? '#e2b14e'
        : rank > 0
          ? spec.color
          : lock.unlocked
            ? `${spec.color}88`
            : 'rgba(148,163,184,0.18)';

      return (
        <button
          key={node.id}
          type="button"
          data-talent-id={node.id}
          data-talent-rank={rank}
          data-talent-unlocked={lock.unlocked ? 'true' : 'false'}
          onMouseEnter={() => setSelectedId(node.id)}
          onFocus={() => setSelectedId(node.id)}
          onClick={() => handleNodeClick(node)}
          className={`relative w-full rounded-xl flex flex-col items-center justify-center text-center transition-all duration-150 cursor-pointer select-none ${
            isCapstone
              ? compact
                ? 'px-2 py-2.5 max-w-[168px] mx-auto'
                : 'px-3 py-3 max-w-[196px] mx-auto'
              : compact
                ? 'px-1.5 py-2'
                : 'px-2 py-2.5'
          } ${
            lock.unlocked
              ? 'bg-[#0e1522] hover:bg-[#141e30] hover:-translate-y-0.5'
              : 'bg-[#0a0f18] hover:bg-[#0e1420]'
          } ${isSelected ? 'ring-1 ring-[#f5d07a]/70' : ''}`}
          style={{
            border: `1.5px solid ${borderColor}`,
            boxShadow: maxed
              ? '0 0 14px rgba(226, 177, 78, 0.25)'
              : rank > 0
                ? `0 0 12px ${spec.color}28`
                : 'none',
          }}
        >
          {!lock.unlocked && (
            <Lock
              className="w-3 h-3 text-slate-600 absolute top-1.5 right-1.5"
              aria-hidden="true"
            />
          )}
          <div
            className={`${
              isCapstone ? 'w-9 h-9' : 'w-8 h-8'
            } rounded-lg flex items-center justify-center mb-1.5`}
            style={{
              backgroundColor: maxed
                ? 'rgba(226,177,78,0.18)'
                : lock.unlocked
                  ? `${spec.color}22`
                  : 'rgba(148,163,184,0.06)',
              color: maxed ? '#f5d07a' : lock.unlocked ? spec.color : '#475569',
            }}
          >
            <TalentIcon name={node.icon} className={isCapstone ? 'w-5 h-5' : 'w-4 h-4'} />
          </div>
          <div
            className={`font-bold leading-tight ${
              lock.unlocked ? 'text-slate-100' : 'text-slate-500'
            } ${compact ? 'text-[10.5px]' : 'text-[11px]'}`}
          >
            {node.name}
          </div>
          <div className="flex items-center gap-1 mt-1">
            <span
              className={`font-mono-num text-[10px] font-bold ${
                maxed
                  ? 'text-[#f5d07a]'
                  : rank > 0
                    ? 'text-emerald-300'
                    : canInvest
                      ? 'text-slate-200'
                      : 'text-slate-500'
              }`}
            >
              {rank}/{node.max}
            </span>
            {isCapstone && (
              <span className="text-[9px] uppercase tracking-wider font-bold text-[#e2b14e]/85">
                Key
              </span>
            )}
          </div>
        </button>
      );
    };

    return (
      <section
        key={spec.id}
        data-spec-id={spec.id}
        className="obsidian-sub rounded-xl overflow-hidden flex flex-col"
        style={{ borderTop: `2px solid ${spec.color}` }}
      >
        {/* Spec header */}
        <div className="px-3.5 py-2.5 border-b border-white/[0.06] flex items-center justify-between gap-2 bg-black/20">
          <div className="min-w-0">
            <h3
              className="font-display text-sm font-black leading-tight truncate"
              style={{ color: spec.color }}
            >
              {spec.name}
            </h3>
            <p className="text-[10px] text-slate-400 truncate mt-0.5">{spec.tagline}</p>
          </div>
          <div
            className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-md bg-black/40 border border-white/[0.08] shrink-0"
            style={{ color: specPts > 0 ? spec.color : '#94a3b8' }}
          >
            {specPts}/{specMax}
          </div>
        </div>

        {/* Tiered tree with SVG connector lines */}
        <div className="relative px-2.5 py-3.5 flex-1">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            {/* Row 0 Left -> Row 1 Left */}
            <line
              x1="27"
              y1="21"
              x2="27"
              y2="49"
              stroke={r1L > 0 ? '#e2b14e' : leftActive ? spec.color : 'rgba(148,163,184,0.2)'}
              strokeWidth={r1L > 0 || leftActive ? '2.2' : '1.4'}
              strokeLinecap="round"
            />
            {/* Row 0 Right -> Row 1 Right */}
            <line
              x1="73"
              y1="21"
              x2="73"
              y2="49"
              stroke={r1R > 0 ? '#e2b14e' : rightActive ? spec.color : 'rgba(148,163,184,0.2)'}
              strokeWidth={r1R > 0 || rightActive ? '2.2' : '1.4'}
              strokeLinecap="round"
            />
            {/* Row 1 Left -> Capstone */}
            <path
              d="M 27 56 L 27 69 Q 27 72 31 72 L 46 72 Q 50 72 50 76 L 50 82"
              fill="none"
              stroke={rCap > 0 && r1L > 0 ? '#e2b14e' : capLeftActive ? spec.color : 'rgba(148,163,184,0.2)'}
              strokeWidth={rCap > 0 || capLeftActive ? '2.1' : '1.3'}
              strokeLinecap="round"
            />
            {/* Row 1 Right -> Capstone */}
            <path
              d="M 73 56 L 73 69 Q 73 72 69 72 L 54 72 Q 50 72 50 76 L 50 82"
              fill="none"
              stroke={rCap > 0 && r1R > 0 ? '#e2b14e' : capRightActive ? spec.color : 'rgba(148,163,184,0.2)'}
              strokeWidth={rCap > 0 || capRightActive ? '2.1' : '1.3'}
              strokeLinecap="round"
            />
          </svg>

          <div className="relative z-1 flex flex-col gap-5">
            {/* Tier 1: Starter Row */}
            <div>
              <div className="grid grid-cols-2 gap-2.5">
                {renderNode(n0L)}
                {renderNode(n0R)}
              </div>
            </div>

            {/* Tier 2: Mid Row (2 pts required) */}
            <div className="relative">
              <div className="flex justify-center -mt-3.5 mb-1">
                <span
                  className={`text-[9px] font-mono-num font-semibold px-1.5 py-0.5 rounded bg-[#0c111b] border ${
                    specPts >= 2
                      ? 'border-emerald-400/35 text-emerald-300'
                      : 'border-white/[0.07] text-slate-500'
                  }`}
                >
                  2 pts
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {renderNode(n1L)}
                {renderNode(n1R)}
              </div>
            </div>

            {/* Tier 3: Capstone (4 pts required) */}
            <div className="relative">
              <div className="flex justify-center -mt-3.5 mb-1">
                <span
                  className={`text-[9px] font-mono-num font-semibold px-1.5 py-0.5 rounded bg-[#0c111b] border ${
                    specPts >= 4
                      ? 'border-[#e2b14e]/50 text-[#f5d07a]'
                      : 'border-white/[0.07] text-slate-500'
                  }`}
                >
                  4 pts
                </span>
              </div>
              {renderNode(cap, true)}
            </div>
          </div>
        </div>
      </section>
    );
  };

  const selectedRank = selectedEntry ? tMap[selectedEntry.node.id] || 0 : 0;
  const selectedLock = selectedEntry
    ? isTalentUnlocked(meta, classId, selectedEntry.node.id)
    : { unlocked: false };
  const canBuySelected =
    !readOnly &&
    Boolean(selectedEntry) &&
    selectedLock.unlocked &&
    meta.talentPoints > 0 &&
    selectedRank < (selectedEntry?.node.max || 0);

  return (
    <div className="space-y-3.5">
      {readOnly && (
        <div
          data-talents-locked-banner="true"
          className="rounded-lg bg-amber-500/[0.08] border border-amber-400/30 px-3 py-2 text-xs text-amber-200 flex items-center gap-2"
        >
          <Lock className="w-3.5 h-3.5 text-[#f5d07a] shrink-0" aria-hidden="true" />
          <span>Talents cannot be changed during a run. Return to the character menu to spend or reset points.</span>
        </div>
      )}

      {/* Sub-header summary & Reset action */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-slate-400">
          <span className="font-semibold text-slate-200">{classNameLabel} Talent Tree</span>
          <span className="mx-1.5 text-slate-600">·</span>
          <span className="font-mono-num text-slate-300">
            {totalSpent}/{totalPossible} invested
          </span>
          <span className="hidden sm:inline text-slate-500 ml-2">
            (Earn 1 TP every 500 kills or boss clear)
          </span>
        </div>
        <button
          type="button"
          onClick={onResetTalents}
          disabled={readOnly || totalSpent === 0}
          className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold flex items-center gap-1.5 border transition-colors ${
            !readOnly && totalSpent > 0
              ? 'ghost-action text-slate-200 cursor-pointer'
              : 'bg-white/[0.02] border-white/[0.06] text-slate-600 cursor-not-allowed'
          }`}
        >
          <RotateCcw className="w-3 h-3" aria-hidden="true" />
          <span>Reset Tree</span>
        </button>
      </div>

      {/* Spec columns */}
      <div className={`grid gap-3 ${gridCols}`}>
        {tree.map((spec) => renderSpecColumn(spec))}
      </div>

      {/* Selected Talent Inspector */}
      {selectedEntry && (
        <div
          className="obsidian-sub rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{ borderLeft: `3px solid ${selectedEntry.spec.color}` }}
        >
          <div className="min-w-0 flex items-start gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
              style={{
                backgroundColor: `${selectedEntry.spec.color}20`,
                color: selectedEntry.spec.color,
              }}
            >
              <TalentIcon name={selectedEntry.node.icon} className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-slate-100">
                  {selectedEntry.node.name}
                </span>
                <span
                  className="text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: selectedEntry.spec.color }}
                >
                  {selectedEntry.spec.name}
                </span>
                <span className="font-mono-num text-[11px] font-bold text-emerald-300">
                  {selectedRank}/{selectedEntry.node.max}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">{selectedEntry.node.desc}</p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-[11px]">
                <span className="font-semibold text-[#f5d07a]">
                  Per rank: {formatTalentEffects(selectedEntry.node.effects, 1)}
                </span>
                {selectedRank > 0 && (
                  <span className="text-emerald-300/95 font-mono-num">
                    Active: {formatTalentEffects(selectedEntry.node.effects, selectedRank)}
                  </span>
                )}
                {!selectedLock.unlocked && selectedLock.reason && (
                  <span className="text-rose-300/90 flex items-center gap-1">
                    <Lock className="w-3 h-3" aria-hidden="true" />
                    {selectedLock.reason}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={!canBuySelected}
            data-talent-learn-btn="true"
            onClick={() => onSpendTalent(selectedEntry.node.id)}
            className={`rounded-lg px-4 py-2 text-xs font-extrabold whitespace-nowrap shrink-0 ${
              canBuySelected
                ? 'gold-action cursor-pointer'
                : 'bg-white/[0.04] border border-white/[0.08] text-slate-500 cursor-not-allowed'
            }`}
          >
            {readOnly
              ? 'Menu Only'
              : selectedRank >= selectedEntry.node.max
                ? 'Maxed'
                : !selectedLock.unlocked
                  ? 'Locked'
                  : meta.talentPoints <= 0
                    ? 'Need 1 TP'
                    : 'Learn (+1 TP)'}
          </button>
        </div>
      )}
    </div>
  );
}
