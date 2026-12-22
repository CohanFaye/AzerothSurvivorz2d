import { useMemo, useState } from 'react';
import {
  Check,
  Crown,
  Footprints,
  Gem,
  Hand,
  Link2,
  Shield,
  Shirt,
  Sparkles,
  Swords,
  Watch,
  Wind,
  X,
} from 'lucide-react';
import {
  ARMOR_SET_BONUS_SLOTS,
  ARMOR_SLOT_DEFS,
  ARMOR_TIERS,
  ArmorSlotDef,
  EquippedArmorSlots,
  getEquippedArmorSlots,
  getExtraSlotBonus,
  getWeaponTierBonus,
  SlotTier,
  TierNumber,
} from '../game/armor';
import { buildArmorSets, getClassById, getRaceById } from '../game/rules';
import { CardinalDir, MetaState } from '../game/types';
import { SpriteCanvas } from './SpriteCanvas';

interface ArmouryPanelProps {
  meta: MetaState;
  raceId: string;
  classId: string;
  onBuyArmor: (tier: TierNumber, pieceIndex: number, price: number) => void;
}

const TIER_TEXT_COLORS: Record<SlotTier, string> = {
  0: 'text-slate-500',
  1: 'text-emerald-300',
  2: 'text-[#f5d07a]',
  3: 'text-sky-300',
  4: 'text-purple-300',
  5: 'text-rose-300',
};

const TIER_BORDER_COLORS: Record<SlotTier, string> = {
  0: 'border-white/[0.11] bg-black/40 hover:border-white/30',
  1: 'border-emerald-400/60 bg-emerald-500/12 hover:border-emerald-300',
  2: 'border-[#e2b14e]/65 bg-amber-500/12 hover:border-[#f5d07a]',
  3: 'border-sky-400/60 bg-sky-500/12 hover:border-sky-300',
  4: 'border-purple-400/65 bg-purple-500/12 hover:border-purple-300',
  5: 'border-rose-400/70 bg-rose-500/14 hover:border-rose-300',
};

const TIER_ACCENT_HEX: Record<TierNumber, string> = {
  1: '#34d399',
  2: '#f5d07a',
  3: '#38bdf8',
  4: '#c084fc',
  5: '#fb7185',
};

const PAPER_DOLL_ORDER = [0, 5, 1, 6, 2, 7, 8, 9, 3, 10, 11, 12, 13, 14, 4];

const LEFT_SLOTS: ArmorSlotDef[] = ARMOR_SLOT_DEFS.filter((s) => s.column === 'left');
const RIGHT_SLOTS: ArmorSlotDef[] = ARMOR_SLOT_DEFS.filter((s) => s.column === 'right');
const WEAPON_SLOT: ArmorSlotDef = ARMOR_SLOT_DEFS.find((s) => s.column === 'weapon')!;

const DIR_BUTTONS: { dir: CardinalDir; label: string; glyph: string }[] = [
  { dir: 'left', label: 'Face left', glyph: '◄' },
  { dir: 'up', label: 'Face back (inspect cloak)', glyph: '▲' },
  { dir: 'down', label: 'Face front', glyph: '▼' },
  { dir: 'right', label: 'Face right', glyph: '►' },
];

function renderSlotIcon(slotId: string, className: string) {
  switch (slotId) {
    case 'head':
      return <Crown className={className} aria-hidden="true" />;
    case 'neck':
      return <Gem className={className} aria-hidden="true" />;
    case 'shoulders':
      return <Shield className={className} aria-hidden="true" />;
    case 'cloak':
      return <Wind className={className} aria-hidden="true" />;
    case 'chest':
      return <Shirt className={className} aria-hidden="true" />;
    case 'wrist':
      return <Watch className={className} aria-hidden="true" />;
    case 'hands':
      return <Hand className={className} aria-hidden="true" />;
    case 'belt':
      return <Link2 className={className} aria-hidden="true" />;
    case 'legs':
      return <Shield className={className} aria-hidden="true" />;
    case 'feet':
      return <Footprints className={className} aria-hidden="true" />;
    case 'ring1':
    case 'ring2':
      return <Gem className={className} aria-hidden="true" />;
    case 'trinket1':
    case 'trinket2':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'weapon':
      return <Swords className={className} aria-hidden="true" />;
    default:
      return <Shield className={className} aria-hidden="true" />;
  }
}

function makeFullTierSlots(tier: TierNumber): EquippedArmorSlots {
  return [
    tier, tier, tier, tier, tier,
    tier, tier, tier, tier, tier, tier,
    tier, tier, tier, tier,
  ];
}

export function ArmouryPanel({ meta, raceId, classId, onBuyArmor }: ArmouryPanelProps) {
  const [armorPreview, setArmorPreview] = useState<'equipped' | TierNumber>('equipped');
  const [selectedTierFilter, setSelectedTierFilter] = useState<'all' | TierNumber>('all');
  const [selectedSlotFilter, setSelectedSlotFilter] = useState<number | null>(null);
  const [previewDir, setPreviewDir] = useState<CardinalDir>('down');
  const [previewAnimate, setPreviewAnimate] = useState<boolean>(false);

  const cls = getClassById(classId);
  const race = getRaceById(raceId);
  const sets = useMemo(() => buildArmorSets(cls.id), [cls.id]);
  const equippedSlots = getEquippedArmorSlots(meta.ownedPieces, cls.id, meta.equippedPieces);

  const previewSlots: EquippedArmorSlots =
    armorPreview === 'equipped' ? equippedSlots : makeFullTierSlots(armorPreview);

  const displayedSets =
    selectedTierFilter === 'all' ? sets : sets.filter((s) => s.tier === selectedTierFilter);

  const slotDefByIndex = useMemo(() => {
    const map = new Map<number, ArmorSlotDef>();
    for (const def of ARMOR_SLOT_DEFS) map.set(def.index, def);
    return map;
  }, []);

  const equippedNonWeaponCount = ARMOR_SLOT_DEFS.filter(
    (s) => s.index !== 4 && equippedSlots[s.index] > 0
  ).length;
  const equippedWeaponBonus = getWeaponTierBonus(equippedSlots[4]);

  const activeSetBonuses = ARMOR_TIERS.map((tier) => ({
    tier,
    count: ARMOR_SET_BONUS_SLOTS.filter((i) => equippedSlots[i] === tier).length,
  })).filter((entry) => entry.count >= 2);

  const toggleSlotFilter = (slotIndex: number) => {
    setSelectedSlotFilter((prev) => (prev === slotIndex ? null : slotIndex));
  };

  const getEquippedPieceName = (slotIndex: number, tier: SlotTier): string | null => {
    if (tier === 0) return null;
    const set = sets.find((s) => s.tier === tier);
    return set?.pieces[slotIndex] || null;
  };

  const renderPaperDollSlot = (slot: ArmorSlotDef, isWeaponCenter = false) => {
    const tier = previewSlots[slot.index];
    const isEquippedPreview = armorPreview === 'equipped';
    const pieceName = getEquippedPieceName(slot.index, tier);
    const isSelected = selectedSlotFilter === slot.index;
    const bonusText =
      slot.index === 4
        ? tier > 0
          ? getWeaponTierBonus(tier)?.label
          : null
        : getExtraSlotBonus(slot.index, tier)?.label;

    return (
      <button
        key={slot.id}
        type="button"
        data-paperdoll-slot={slot.id}
        data-paperdoll-tier={tier}
        onClick={() => toggleSlotFilter(slot.index)}
        title={
          pieceName
            ? `${slot.label}: ${pieceName} (T${tier})${bonusText ? ` — ${bonusText}` : ''}. Click to filter.`
            : `${slot.label}: Empty. Click to browse ${slot.label} items.`
        }
        className={`group relative rounded-lg border transition-all duration-150 cursor-pointer text-left flex items-center gap-2 ${
          isWeaponCenter ? 'px-3 py-2 w-full max-w-[192px]' : 'px-2 py-1.5 w-full'
        } ${TIER_BORDER_COLORS[tier]} ${
          isSelected ? 'ring-2 ring-[#f5d07a] ring-offset-1 ring-offset-[#0b101b]' : ''
        }`}
      >
        <div
          className={`w-7 h-7 rounded-md shrink-0 flex items-center justify-center border ${
            tier > 0
              ? 'border-white/15 bg-black/45'
              : 'border-dashed border-white/15 bg-black/25'
          }`}
        >
          {renderSlotIcon(
            slot.id,
            `w-3.5 h-3.5 ${tier > 0 ? TIER_TEXT_COLORS[tier] : 'text-slate-500 group-hover:text-slate-300'}`
          )}
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10.5px] font-semibold text-slate-200 truncate">
              {slot.label}
            </span>
            {tier > 0 && (
              <span
                className={`text-[9.5px] font-mono-num font-bold shrink-0 ${TIER_TEXT_COLORS[tier]}`}
              >
                T{tier}
              </span>
            )}
          </div>
          <div
            className={`text-[9.5px] truncate mt-0.5 ${
              tier > 0
                ? isEquippedPreview
                  ? 'text-slate-300/90'
                  : 'text-amber-200/85'
                : 'text-slate-500'
            }`}
          >
            {pieceName ? pieceName : 'Empty'}
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[440px_minmax(0,1fr)] xl:grid-cols-[468px_minmax(0,1fr)] h-full min-h-0 overflow-hidden">
      {/* LEFT HALF: Paper-Doll Character Dressing Room */}
      <section
        aria-label="Character equipment slots"
        className="flex flex-col justify-between p-4 sm:p-5 border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-black/20 overflow-y-auto dark-scroll"
      >
        {/* Preview Toggle Header */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                {armorPreview === 'equipped'
                  ? 'Currently Equipped'
                  : `Tier ${armorPreview} Preview`}
              </div>
              <div className="text-sm font-bold text-slate-100 leading-snug">
                {race.name} {cls.name}
              </div>
            </div>
            <div className="text-right text-[10.5px] font-mono-num text-slate-400">
              <div>
                <span className="text-[#f5d07a] font-bold">{equippedNonWeaponCount}</span>/14 slots
              </div>
              <div className={equippedSlots[4] > 0 ? TIER_TEXT_COLORS[equippedSlots[4]] : ''}>
                {equippedSlots[4] > 0 ? `Wep T${equippedSlots[4]}` : 'No tier wep'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-1 mb-3.5" role="group" aria-label="Armor preview tier">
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
                data-preview-tier={String(key)}
                onClick={() => setArmorPreview(key)}
                className={`rounded-md py-1.5 text-[11px] font-semibold border transition-colors cursor-pointer ${
                  armorPreview === key
                    ? 'bg-[#e2b14e]/20 border-[#e2b14e] text-[#f5d07a]'
                    : 'bg-white/[0.03] border-white/[0.08] text-slate-400 hover:text-slate-200 hover:border-white/20'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* 3-Column WoW Paper Doll */}
          <div className="grid grid-cols-[minmax(0,1fr)_136px_minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_154px_minmax(0,1fr)] gap-2 items-center">
            {/* Left 7 Slots: Head, Neck, Shoulders, Cloak, Chest, Wrist, Hands */}
            <div className="flex flex-col gap-1.5 min-w-0">
              {LEFT_SLOTS.map((slot) => renderPaperDollSlot(slot))}
            </div>

            {/* Center Character Stage + Weapon Pedestal */}
            <div className="flex flex-col items-center gap-2 min-w-0">
              <div
                className="relative w-full aspect-square rounded-xl flex items-end justify-center overflow-hidden border border-white/[0.09] shadow-inner"
                style={{
                  background:
                    armorPreview === 'equipped'
                      ? `radial-gradient(circle at 50% 62%, ${cls.color}30 0%, #080c15 74%)`
                      : `radial-gradient(circle at 50% 62%, ${TIER_ACCENT_HEX[armorPreview]}28 0%, #080c15 76%)`,
                }}
              >
                <div
                  className="absolute inset-x-4 bottom-2.5 h-3 rounded-full blur-md opacity-60 pointer-events-none"
                  style={{
                    background:
                      armorPreview === 'equipped'
                        ? cls.color
                        : TIER_ACCENT_HEX[armorPreview],
                  }}
                />
                <div className={previewAnimate ? '' : 'anim-hero-float'}>
                  <SpriteCanvas
                    raceId={race.id}
                    classId={cls.id}
                    size={134}
                    scale={race.scale}
                    alignBottom
                    dir={previewDir}
                    animate={previewAnimate}
                    ownedPieces={meta.ownedPieces}
                    equippedPieces={meta.equippedPieces}
                    previewSlots={previewSlots}
                  />
                </div>
              </div>

              {/* Direction & Motion Controls */}
              <div className="flex items-center justify-center gap-1 w-full">
                {DIR_BUTTONS.map(({ dir, label, glyph }) => (
                  <button
                    key={dir}
                    type="button"
                    aria-label={label}
                    data-preview-dir={dir}
                    onClick={() => setPreviewDir(dir)}
                    className={`w-6 h-6 rounded text-[10px] border transition-colors cursor-pointer flex items-center justify-center ${
                      previewDir === dir
                        ? 'bg-[#e2b14e]/25 border-[#e2b14e] text-[#f5d07a]'
                        : 'bg-white/[0.03] border-white/[0.09] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {glyph}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPreviewAnimate((v) => !v)}
                  className={`h-6 px-1.5 rounded text-[9.5px] font-semibold border transition-colors cursor-pointer ml-0.5 ${
                    previewAnimate
                      ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                      : 'bg-white/[0.03] border-white/[0.09] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {previewAnimate ? 'Run' : 'Idle'}
                </button>
              </div>

              {/* Weapon Slot Centered Beneath Character */}
              <div className="w-full flex justify-center pt-1">
                {renderPaperDollSlot(WEAPON_SLOT, true)}
              </div>
            </div>

            {/* Right 7 Slots: Belt, Legs, Feet, Ring 1, Ring 2, Trinket 1, Trinket 2 */}
            <div className="flex flex-col gap-1.5 min-w-0">
              {RIGHT_SLOTS.map((slot) => renderPaperDollSlot(slot))}
            </div>
          </div>
        </div>

        {/* Footer Summary */}
        <div className="mt-3.5 pt-3 border-t border-white/[0.07] space-y-1.5 text-[11px]">
          <div className="flex items-center justify-between text-slate-400">
            <span>Click any slot to filter items on the right</span>
            {armorPreview !== 'equipped' && (
              <button
                type="button"
                onClick={() => setArmorPreview('equipped')}
                className="text-[#f5d07a] hover:underline font-semibold cursor-pointer"
              >
                Show Worn
              </button>
            )}
          </div>
          {equippedWeaponBonus && (
            <div className="flex items-center justify-between gap-2 text-amber-200/95">
              <span className="text-slate-400">Weapon Bonus</span>
              <span className="font-mono-num font-semibold">{equippedWeaponBonus.label}</span>
            </div>
          )}
          {activeSetBonuses.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-emerald-300/95">
              {activeSetBonuses.map(({ tier, count }) => (
                <span key={tier} className="font-mono-num text-[10.5px] font-semibold">
                  T{tier} {count >= 4 ? '4pc' : '2pc'} active ({count})
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* RIGHT HALF: Tier 1–5 Item Catalog */}
      <section
        aria-label="Tier armor catalog"
        className="flex flex-col min-h-0 overflow-hidden"
      >
        {/* Filter Bar */}
        <div className="px-4 sm:px-5 py-3 border-b border-white/[0.07] bg-black/15 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1 flex-wrap" role="tablist" aria-label="Filter by tier">
            <button
              type="button"
              role="tab"
              aria-selected={selectedTierFilter === 'all'}
              onClick={() => setSelectedTierFilter('all')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                selectedTierFilter === 'all'
                  ? 'bg-[#e2b14e]/20 border-[#e2b14e] text-[#f5d07a]'
                  : 'bg-white/[0.03] border-white/[0.08] text-slate-400 hover:text-slate-200'
              }`}
            >
              All Tiers
            </button>
            {ARMOR_TIERS.map((tier) => (
              <button
                key={tier}
                type="button"
                role="tab"
                data-filter-tier={tier}
                aria-selected={selectedTierFilter === tier}
                onClick={() => setSelectedTierFilter(tier)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                  selectedTierFilter === tier
                    ? 'bg-[#e2b14e]/20 border-[#e2b14e] text-[#f5d07a]'
                    : 'bg-white/[0.03] border-white/[0.08] text-slate-400 hover:text-slate-200'
                }`}
              >
                T{tier}
              </button>
            ))}
          </div>

          {selectedSlotFilter !== null && (
            <button
              type="button"
              onClick={() => setSelectedSlotFilter(null)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#e2b14e]/15 border border-[#e2b14e]/55 text-[#f5d07a] hover:bg-[#e2b14e]/25 cursor-pointer"
            >
              <span>Slot: {slotDefByIndex.get(selectedSlotFilter)?.label}</span>
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Scrollable Tier Lists */}
        <div className="flex-1 overflow-y-auto dark-scroll p-4 sm:p-5 space-y-4">
          {displayedSets.map((set) => {
            const owned = meta.ownedPieces[set.id] || [];
            const setWornCount = ARMOR_SET_BONUS_SLOTS.filter(
              (i) => equippedSlots[i] === set.tier
            ).length;
            const totalWornCount = equippedSlots.filter((t) => t === set.tier).length;

            const visibleSlotIndices =
              selectedSlotFilter === null ? PAPER_DOLL_ORDER : [selectedSlotFilter];

            return (
              <div
                key={set.id}
                data-tier-set={set.tier}
                className="obsidian-sub rounded-xl p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <h3 className={`text-sm font-bold ${TIER_TEXT_COLORS[set.tier]}`}>
                        {set.name}
                      </h3>
                      <span className="font-mono-num text-[11px] text-slate-400">
                        Tier {set.tier} · {owned.length}/15 owned · {totalWornCount} worn ·{' '}
                        <span className="text-[#f5d07a] font-semibold">{set.price}g</span>/piece
                      </span>
                    </div>
                    <div className="text-[11px] text-emerald-300/95 mt-0.5">
                      (2) {set.b2} · (4) {set.b4}
                      {setWornCount > 0 && (
                        <span className="text-slate-400 font-mono-num ml-1.5">
                          ({setWornCount} set pieces worn)
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-amber-200/90 mt-0.5">
                      Weapon: {set.weaponBonus}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setArmorPreview(set.tier)}
                    className="ghost-action rounded-md px-2.5 py-1 text-[11px] font-semibold cursor-pointer shrink-0"
                  >
                    Preview Full Set
                  </button>
                </div>

                <div
                  className={
                    selectedSlotFilter !== null
                      ? 'grid grid-cols-1 sm:grid-cols-2 gap-2'
                      : 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2'
                  }
                >
                  {visibleSlotIndices.map((slotIdx) => {
                    const slotDef = slotDefByIndex.get(slotIdx);
                    if (!slotDef) return null;
                    const pName = set.pieces[slotIdx];
                    const has = owned.includes(slotIdx);
                    const worn = equippedSlots[slotIdx] === set.tier;
                    const isWeapon = slotIdx === 4;
                    const itemBonus = isWeapon
                      ? set.weaponBonus
                      : getExtraSlotBonus(slotIdx, set.tier)?.label;

                    return (
                      <button
                        key={`${set.id}_${slotIdx}`}
                        type="button"
                        data-armor-piece={`${set.id}_${slotIdx}`}
                        data-armor-worn={worn ? 'true' : 'false'}
                        onClick={() => {
                          onBuyArmor(set.tier, slotIdx, set.price);
                          setArmorPreview('equipped');
                        }}
                        className={`rounded-lg px-2.5 py-2 border text-left transition-all duration-150 cursor-pointer flex flex-col justify-between gap-1.5 ${
                          worn
                            ? 'bg-emerald-500/12 border-emerald-400/55 text-emerald-100 hover:border-emerald-300'
                            : has
                              ? 'bg-amber-500/8 border-[#e2b14e]/35 text-slate-200 hover:border-[#e2b14e]'
                              : 'bg-black/30 border-white/[0.09] text-slate-200 hover:border-[#e2b14e]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[9.5px] uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1">
                              {renderSlotIcon(
                                slotDef.id,
                                `w-3 h-3 ${worn ? 'text-emerald-300' : isWeapon ? 'text-[#e2b14e]' : 'text-slate-500'}`
                              )}
                              {slotDef.label}
                            </span>
                            <span
                              className={`text-[9.5px] font-mono-num ${
                                slotDef.visual ? 'text-sky-300/80' : 'text-slate-500'
                              }`}
                            >
                              {slotDef.visual ? 'Look' : 'Stat'}
                            </span>
                          </div>
                          <div className="text-[11.5px] font-semibold leading-snug mt-0.5 flex items-start gap-1">
                            {worn && (
                              <Check
                                className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                            )}
                            <span className="truncate">{pName}</span>
                          </div>
                          <div
                            className={`text-[10px] font-mono-num mt-0.5 leading-tight ${
                              itemBonus ? 'text-amber-200/85' : 'text-emerald-300/75'
                            }`}
                          >
                            {itemBonus || 'Counts toward 2pc / 4pc set bonus'}
                          </div>
                        </div>
                        <div
                          className={`text-[10.5px] font-mono-num font-semibold flex items-center justify-between ${
                            worn
                              ? 'text-emerald-300'
                              : has
                                ? 'text-amber-300/90'
                                : 'text-[#f5d07a]'
                          }`}
                        >
                          <span>{worn ? 'Equipped' : has ? 'Put On' : `Buy ${set.price}g`}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
