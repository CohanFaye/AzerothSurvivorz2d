import { useRef } from 'react';
import { Coins, Crown, Download, Shield, Skull, Sparkles, Swords, Trophy, Upload } from 'lucide-react';
import { CORE_UPGRADES } from '../game/data';
import {
  computeClassStatBreakdown,
  getClassById,
  getClassPointsSpent,
  getClassStats,
  getClassTalentTree,
  getEquippedSetCount,
  getRaceById,
  getSavedClassLevel,
  getSavedClassSpells,
  getSavedClassUpgrades,
  getZoneById,
  UPGRADE_VALUES,
} from '../game/rules';
import { ARMOR_TIERS, getEquippedArmorSlots, getWeaponTierBonus } from '../game/armor';
import { HudSnapshot, MetaState } from '../game/types';
import { SpriteCanvas } from './SpriteCanvas';

interface ClassStatsPanelProps {
  meta: MetaState;
  raceId: string;
  classId: string;
  hud: HudSnapshot;
  inRun: boolean;
  onExportSave?: () => void;
  onImportSave?: (file: File) => void;
}

const PASSIVE_UPGRADES = CORE_UPGRADES.filter((u) => u.id !== 'core_heal');

function formatUpgradeBonus(id: string, stacks: number): string {
  if (stacks <= 0) return 'Not yet collected';
  switch (id) {
    case 'core_dmg':
      return `+${Number((stacks * UPGRADE_VALUES.dmg * 100).toFixed(1))}% Damage`;
    case 'core_cdr':
      return `-${Number(((1 - Math.pow(UPGRADE_VALUES.cdrMult, stacks)) * 100).toFixed(1))}% Cooldowns`;
    case 'core_area':
      return `+${Number((stacks * UPGRADE_VALUES.area * 100).toFixed(1))}% Area`;
    case 'core_spd':
      return `+${Number((stacks * UPGRADE_VALUES.spd * 100).toFixed(1))}% Move Speed`;
    case 'core_hp':
      return `+${stacks * UPGRADE_VALUES.hp} Max HP`;
    case 'core_arm':
      return `+${Number((stacks * UPGRADE_VALUES.armor).toFixed(1))} Armor`;
    case 'core_reg':
      return `+${Number((stacks * UPGRADE_VALUES.regen).toFixed(2))} Regen/s`;
    case 'core_leech':
      return `+${Number((stacks * UPGRADE_VALUES.leech * 100).toFixed(1))}% Life Leech`;
    case 'core_mag':
      return `+${Number(((Math.pow(UPGRADE_VALUES.magMult, stacks) - 1) * 100).toFixed(1))}% Pickup Range`;
    default:
      return `${stacks} stacks`;
  }
}

export function ClassStatsPanel({
  meta,
  raceId,
  classId,
  hud,
  inRun,
  onExportSave,
  onImportSave,
}: ClassStatsPanelProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const cls = getClassById(classId);
  const race = getRaceById(raceId);
  const savedLv = getSavedClassLevel(meta, cls.id);
  const savedSpells = getSavedClassSpells(meta, cls.id);
  const savedUpgrades = getSavedClassUpgrades(meta, cls.id);
  const stats = getClassStats(meta, cls.id);
  const breakdown = computeClassStatBreakdown(meta, race.id, cls.id, savedUpgrades);
  const eff = breakdown.totals;

  const displayMaxHp = inRun ? Math.ceil(hud.maxHp) : eff.maxHp;
  const displayDmg = inRun ? hud.dmgMult : eff.dmgMult;
  const displayCd = inRun ? hud.cdMult : eff.cdMult;
  const displayArea = inRun ? hud.areaMult : eff.areaMult;
  const displayArmor = inRun ? hud.armor : eff.armor;
  const displayRegen = inRun ? hud.regen : eff.regen;
  const displayLeech = inRun ? hud.lifesteal : eff.lifesteal;
  const displaySpeed = inRun ? hud.speed : eff.speed;

  const equippedSlots = getEquippedArmorSlots(meta.ownedPieces, cls.id, meta.equippedPieces);
  const tierCounts = ARMOR_TIERS.map((tier) => ({
    tier,
    count: getEquippedSetCount(meta, cls.id, tier),
  }));
  const activeTierSummary = tierCounts.filter((t) => t.count > 0);
  const weaponBonus = getWeaponTierBonus(equippedSlots[4]);
  const talentSpent = getClassPointsSpent(meta, cls.id);
  const talentMax = getClassTalentTree(cls.id).reduce(
    (sum, s) => sum + s.nodes.reduce((ns, n) => ns + n.max, 0),
    0
  );
  const totalUpgradeStacks = Object.values(savedUpgrades).reduce((s, n) => s + n, 0);
  const activeSavedUpgrades = PASSIVE_UPGRADES.filter((u) => (savedUpgrades[u.id] || 0) > 0);
  const unlockedSkills = cls.spells.filter((sp) => (savedSpells[sp.id] || 0) > 0);
  const unlockedSpellCount = unlockedSkills.length;
  const lastClearedZone = stats.lastClearedZoneId
    ? getZoneById(stats.lastClearedZoneId).name
    : null;

  const pct = (v: number) => `${Math.round(v * 100)}%`;
  const fmtParts = (parts: (string | false | null | undefined)[]) =>
    parts.filter(Boolean).join(' · ');

  const gearBonusParts = fmtParts([
    breakdown.gear.dmg > 0 && `+${pct(breakdown.gear.dmg)} DMG`,
    breakdown.gear.hp > 0 && `+${Math.round(breakdown.gear.hp)} HP`,
    breakdown.gear.cd > 0 && `-${pct(breakdown.gear.cd)} CDR`,
    breakdown.gear.area > 0 && `+${pct(breakdown.gear.area)} Area`,
    breakdown.gear.armor > 0 && `+${breakdown.gear.armor} Armor`,
    breakdown.gear.regen > 0 && `+${Number(breakdown.gear.regen.toFixed(2))} Regen`,
    breakdown.gear.leech > 0 && `+${(breakdown.gear.leech * 100).toFixed(1)}% Leech`,
    breakdown.gear.spd > 0 && `+${pct(breakdown.gear.spd)} Spd`,
  ]);

  const talentBonusParts = fmtParts([
    breakdown.talents.dmg > 0 && `+${pct(breakdown.talents.dmg)} DMG`,
    breakdown.talents.hp > 0 && `+${Math.round(breakdown.talents.hp)} HP`,
    breakdown.talents.cd > 0 && `-${pct(breakdown.talents.cd)} CDR`,
    breakdown.talents.area > 0 && `+${pct(breakdown.talents.area)} Area`,
    breakdown.talents.armor > 0 && `+${breakdown.talents.armor} Armor`,
    breakdown.talents.regen > 0 && `+${Number(breakdown.talents.regen.toFixed(2))} Regen`,
    breakdown.talents.leech > 0 && `+${(breakdown.talents.leech * 100).toFixed(1)}% Leech`,
    breakdown.talents.spd > 0 && `+${pct(breakdown.talents.spd)} Spd`,
  ]);

  const statTiles = [
    {
      label: 'Max HP',
      value: `${displayMaxHp}`,
      tone: 'text-emerald-300',
      detail: fmtParts([
        `Base ${breakdown.baseHp}`,
        `Race +${Math.round(breakdown.raceScaleHp + breakdown.raceBonusHp)}`,
        breakdown.talents.hp > 0 && `Tal +${Math.round(breakdown.talents.hp)}`,
        breakdown.gear.hp > 0 && `Gear +${Math.round(breakdown.gear.hp)}`,
        breakdown.upgrades.hp > 0 && `Upgr +${Math.round(breakdown.upgrades.hp)}`,
      ]),
    },
    {
      label: 'Damage',
      value: `${Math.round(displayDmg * 100)}%`,
      tone: 'text-[#f5d07a]',
      detail: fmtParts([
        'Base 100%',
        breakdown.race.dmgMult !== 1 && `Race ×${breakdown.race.dmgMult.toFixed(2)}`,
        breakdown.talents.dmg > 0 && `Tal +${pct(breakdown.talents.dmg)}`,
        breakdown.gear.dmg > 0 && `Gear +${pct(breakdown.gear.dmg)}`,
        breakdown.upgrades.dmg > 0 && `Upgr +${pct(breakdown.upgrades.dmg)}`,
      ]),
    },
    {
      label: 'Haste (CDR)',
      value: `-${Math.round((1 - displayCd) * 100)}%`,
      tone: 'text-sky-300',
      detail: fmtParts([
        breakdown.race.cdrMult !== 1 && `Race -${pct(1 - breakdown.race.cdrMult)}`,
        breakdown.talents.cd > 0 && `Tal -${pct(breakdown.talents.cd)}`,
        breakdown.gear.cd > 0 && `Gear -${pct(breakdown.gear.cd)}`,
        breakdown.upgrades.cdrMult !== 1 && `Upgr -${pct(1 - breakdown.upgrades.cdrMult)}`,
      ]) || 'No CDR bonuses yet',
    },
    {
      label: 'Area Size',
      value: `${Math.round(displayArea * 100)}%`,
      tone: 'text-purple-300',
      detail: fmtParts([
        'Base 100%',
        breakdown.race.areaMult !== 1 && `Race ×${breakdown.race.areaMult.toFixed(2)}`,
        breakdown.talents.area > 0 && `Tal +${pct(breakdown.talents.area)}`,
        breakdown.gear.area > 0 && `Gear +${pct(breakdown.gear.area)}`,
        breakdown.upgrades.area > 0 && `Upgr +${pct(breakdown.upgrades.area)}`,
      ]),
    },
    {
      label: 'Move Speed',
      value: `${Math.round(displaySpeed)}`,
      tone: 'text-slate-100',
      detail: fmtParts([
        'Base 175',
        breakdown.race.moveMult !== 1 && `Race +${pct(breakdown.race.moveMult - 1)}`,
        breakdown.talents.spd > 0 && `Tal +${pct(breakdown.talents.spd)}`,
        breakdown.gear.spd > 0 && `Gear +${pct(breakdown.gear.spd)}`,
        breakdown.upgrades.spd > 0 && `Upgr +${pct(breakdown.upgrades.spd)}`,
      ]),
    },
    {
      label: 'Armor',
      value: `${Number(displayArmor.toFixed(1))}`,
      tone: 'text-slate-200',
      detail: fmtParts([
        breakdown.race.bonusArmor > 0 && `Race +${breakdown.race.bonusArmor}`,
        breakdown.talents.armor > 0 && `Tal +${Number(breakdown.talents.armor.toFixed(1))}`,
        breakdown.gear.armor > 0 && `Gear +${Number(breakdown.gear.armor.toFixed(1))}`,
        breakdown.upgrades.armor > 0 && `Upgr +${Number(breakdown.upgrades.armor.toFixed(1))}`,
      ]) || 'Base 0',
    },
    {
      label: 'Regen',
      value: `${Number(displayRegen.toFixed(2))}/s`,
      tone: 'text-emerald-300',
      detail: fmtParts([
        'Base 0.4',
        breakdown.race.bonusRegen > 0 && `Race +${breakdown.race.bonusRegen}`,
        breakdown.talents.regen > 0 && `Tal +${Number(breakdown.talents.regen.toFixed(2))}`,
        breakdown.gear.regen > 0 && `Gear +${Number(breakdown.gear.regen.toFixed(2))}`,
        breakdown.upgrades.regen > 0 && `Upgr +${Number(breakdown.upgrades.regen.toFixed(2))}`,
      ]),
    },
    {
      label: 'Life Leech',
      value: `${(displayLeech * 100).toFixed(1)}%`,
      tone: 'text-rose-300',
      detail: fmtParts([
        breakdown.talents.leech > 0 && `Tal +${(breakdown.talents.leech * 100).toFixed(1)}%`,
        breakdown.gear.leech > 0 && `Gear +${(breakdown.gear.leech * 100).toFixed(1)}%`,
        breakdown.upgrades.leech > 0 && `Upgr +${(breakdown.upgrades.leech * 100).toFixed(1)}%`,
      ]) || 'Base 0%',
    },
    {
      label: 'Pickup Range',
      value: `${Math.round(eff.pickupRange)}px`,
      tone: 'text-sky-200',
      detail: fmtParts([
        'Base 78px',
        breakdown.upgrades.pickupMult > 1 && `Upgr +${pct(breakdown.upgrades.pickupMult - 1)}`,
      ]),
    },
    {
      label: 'XP / Gold',
      value: `${Math.round(eff.xpMult * 100)}% / ${Math.round(eff.goldMult * 100)}%`,
      tone: 'text-amber-200',
      detail: fmtParts([
        breakdown.race.xpMult !== 1 && `${race.name} +${pct(breakdown.race.xpMult - 1)} XP`,
        breakdown.race.goldMult !== 1 && `${race.name} +${pct(breakdown.race.goldMult - 1)} Gold`,
      ]) || 'Base 100% / 100%',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Hero Summary & Lifetime Gameplay Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-5 obsidian-sub rounded-xl p-3.5 flex items-center gap-3.5">
          <div className="w-20 h-20 rounded-xl bg-[#070b12] border border-white/[0.08] flex items-center justify-center shrink-0">
            <SpriteCanvas
              raceId={race.id}
              classId={cls.id}
              ownedPieces={meta.ownedPieces}
              equippedPieces={meta.equippedPieces}
              size={68}
              className="drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)]"
            />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3
                className="font-display text-lg font-black leading-none"
                style={{
                  color: cls.id === 'evoker' ? '#f8fafc' : cls.color,
                  textShadow:
                    cls.id === 'evoker'
                      ? '0 0 10px rgba(0, 245, 255, 0.9), 0 0 2px #090b10'
                      : cls.id === 'demonhunter'
                        ? '0 0 10px rgba(232, 121, 249, 0.7)'
                        : undefined,
                }}
              >
                {race.name} {cls.name}
              </h3>
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              {cls.role} · Saved <span className="font-mono-num text-sky-300 font-semibold">Lv.{savedLv}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-[11px] text-slate-300">
              <span className="flex items-center gap-1">
                <Shield className="w-3 h-3 text-[#e2b14e]" aria-hidden="true" />
                {activeTierSummary.length > 0
                  ? activeTierSummary.map((t) => `T${t.tier} ${t.count}/5`).join(' · ')
                  : 'T1–T5 0/5 worn'}
              </span>
              <span className="flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                {talentSpent}/{talentMax} Talents
              </span>
            </div>
            {weaponBonus && (
              <div className="text-[10px] text-amber-200/90 mt-1 flex items-center gap-1">
                <Swords className="w-3 h-3 text-[#e2b14e] shrink-0" aria-hidden="true" />
                <span>T{equippedSlots[4]} Weapon: {weaponBonus.label}</span>
              </div>
            )}
            {lastClearedZone && (
              <div className="text-[10px] text-slate-500 mt-1.5 flex items-center gap-1">
                <Crown className="w-3 h-3 text-[#e2b14e]" aria-hidden="true" />
                <span>Last cleared: {lastClearedZone}</span>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="obsidian-sub rounded-xl p-3 flex flex-col justify-between">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400 font-semibold whitespace-nowrap">
              <Trophy className="w-3.5 h-3.5 text-[#e2b14e] shrink-0" aria-hidden="true" />
              Cleared
            </div>
            <div className="font-mono-num text-xl font-black text-[#f5d07a] mt-1">
              {stats.zonesCleared}
            </div>
            <div className="text-[10px] text-slate-500 font-mono-num">
              Zones · Best Lv.{stats.bestLevel}
            </div>
          </div>

          <div className="obsidian-sub rounded-xl p-3 flex flex-col justify-between">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              <Skull className="w-3.5 h-3.5 text-rose-400" aria-hidden="true" />
              Lifetime Kills
            </div>
            <div className="font-mono-num text-xl font-black text-rose-300 mt-1">
              {stats.totalKills}
            </div>
            <div className="text-[10px] text-slate-500">All {cls.name} runs</div>
          </div>

          <div className="obsidian-sub rounded-xl p-3 flex flex-col justify-between">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              <Coins className="w-3.5 h-3.5 text-[#e2b14e]" aria-hidden="true" />
              Gold Earned
            </div>
            <div className="font-mono-num text-xl font-black text-amber-200 mt-1">
              {stats.totalGoldEarned}g
            </div>
            <div className="text-[10px] text-slate-500">Cumulative haul</div>
          </div>

          <div className="obsidian-sub rounded-xl p-3 flex flex-col justify-between">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              <Swords className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              Record
            </div>
            <div className="font-mono-num text-xl font-black text-sky-300 mt-1">
              {stats.runsCompleted}/{stats.runsAttempted}
            </div>
            <div className="text-[10px] text-slate-500">Wins / Attempts</div>
          </div>
        </div>
      </div>

      {/* Effective Combat Stats */}
      <section className="obsidian-sub rounded-xl p-3.5" data-starting-stats-section="true">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#f5d07a]">
            {inRun ? 'Current Run Combat Stats' : 'Starting Combat Stats (With Saved Build)'}
          </h4>
          <span className="text-[11px] text-slate-400">
            Total entering combat from base, race, talents, gear &amp; boss-clear saves
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {statTiles.map((tile) => (
            <div
              key={tile.label}
              className="rounded-lg bg-white/[0.025] border border-white/[0.07] px-2.5 py-2"
            >
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                {tile.label}
              </div>
              <div className={`font-mono-num text-sm font-bold mt-0.5 ${tile.tone}`}>
                {tile.value}
              </div>
              <div className="text-[9.5px] font-mono-num text-slate-400/90 mt-1 leading-tight">
                {tile.detail}
              </div>
            </div>
          ))}
        </div>

        {/* Integrated Breakdown of Gear, Talents, Saved Run Upgrades & Saved Skill Upgrades */}
        <div
          className="mt-3 pt-3 border-t border-white/[0.07] grid grid-cols-1 lg:grid-cols-3 gap-2.5"
          data-starting-loadout="true"
        >
          {/* Gear & Talents */}
          <div className="rounded-lg bg-black/25 border border-white/[0.07] p-2.5 space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#f5d07a]">
              Equipped Gear &amp; Talents
            </div>
            <div className="text-[11px] text-slate-200 leading-snug">
              <span className="text-slate-400">Gear: </span>
              {gearBonusParts ? (
                <span className="font-mono-num text-amber-200">{gearBonusParts}</span>
              ) : (
                <span className="text-slate-500">No active set/weapon bonus</span>
              )}
            </div>
            {weaponBonus && (
              <div className="text-[10.5px] font-mono-num text-amber-200/90 leading-snug">
                T{equippedSlots[4]} Weapon · {weaponBonus.label}
              </div>
            )}
            <div className="text-[11px] text-slate-200 leading-snug">
              <span className="text-slate-400">Talents ({talentSpent}/{talentMax}): </span>
              {talentBonusParts ? (
                <span className="font-mono-num text-emerald-300">{talentBonusParts}</span>
              ) : (
                <span className="text-slate-500">None invested</span>
              )}
            </div>
          </div>

          {/* Saved In-Game Run Upgrades */}
          <div className="rounded-lg bg-black/25 border border-white/[0.07] p-2.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#f5d07a]">
                Saved Run Upgrades
              </span>
              <span className="font-mono-num text-[10px] text-slate-400">
                {totalUpgradeStacks} total
              </span>
            </div>
            {activeSavedUpgrades.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {activeSavedUpgrades.map((up) => {
                  const stacks = savedUpgrades[up.id] || 0;
                  return (
                    <span
                      key={up.id}
                      data-starting-upgrade={up.id}
                      className="rounded bg-[#e2b14e]/[0.1] border border-[#e2b14e]/35 px-1.5 py-0.5 text-[10px] font-mono-num text-[#f5d07a]"
                    >
                      {up.name} ×{stacks} ({formatUpgradeBonus(up.id, stacks)})
                    </span>
                  );
                })}
              </div>
            ) : (
              <div className="text-[11px] text-slate-500 leading-snug">
                Defeat a zone boss to keep your in-game upgrades here.
              </div>
            )}
          </div>

          {/* Saved Skill Upgrades */}
          <div className="rounded-lg bg-black/25 border border-white/[0.07] p-2.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#f5d07a]">
                Saved Skill Upgrades
              </span>
              <span className="font-mono-num text-[10px] text-emerald-300">
                {unlockedSpellCount}/5 active
              </span>
            </div>
            <div className="space-y-1">
              {unlockedSkills.map((sp) => {
                const rank = savedSpells[sp.id] || 1;
                const spDmg = Math.round(sp.dmg * (1 + (rank - 1) * UPGRADE_VALUES.spellRankDmg) * displayDmg);
                const spCd = (sp.cd * displayCd).toFixed(2);
                return (
                  <div
                    key={sp.id}
                    data-starting-skill={sp.id}
                    className="flex items-center justify-between gap-2 text-[10.5px] font-mono-num"
                  >
                    <span className="flex items-center gap-1.5 text-slate-200 truncate">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: sp.color }}
                        aria-hidden="true"
                      />
                      <span className="truncate font-sans font-semibold">{sp.name}</span>
                      <span className="text-emerald-300 shrink-0">Rk {rank}</span>
                    </span>
                    <span className="text-slate-400 shrink-0">
                      {spDmg} dmg · {spCd}s
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Saved Skills */}
      <section className="obsidian-sub rounded-xl p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#f5d07a]">
            Saved Skills
          </h4>
          <span className="text-[11px] text-slate-400 font-mono-num">
            {unlockedSpellCount}/5 carried into next zone
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {cls.spells.map((sp) => {
            const rank = savedSpells[sp.id] || 0;
            const unlocked = rank > 0;
            const effDmg = unlocked ? Math.round(sp.dmg * (1 + (rank - 1) * UPGRADE_VALUES.spellRankDmg) * displayDmg) : Math.round(sp.dmg * displayDmg);
            const effCd = (sp.cd * displayCd).toFixed(2);
            return (
              <div
                key={sp.id}
                data-saved-spell={sp.id}
                className={`rounded-lg p-2.5 border ${
                  unlocked
                    ? 'bg-emerald-500/[0.06] border-emerald-400/35'
                    : 'bg-white/[0.02] border-white/[0.07] opacity-60'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: sp.color }}
                    aria-hidden="true"
                  />
                  <span
                    className={`font-mono-num text-[10px] font-bold ${
                      unlocked ? 'text-emerald-300' : 'text-slate-500'
                    }`}
                  >
                    {unlocked ? `Rank ${rank}` : 'Locked'}
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-100 mt-1.5 leading-snug">
                  {sp.name}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400 mt-0.5">
                  {sp.kind}
                </div>
                <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-white/[0.06] text-[10px] font-mono-num text-slate-300">
                  <span>{effDmg} dmg</span>
                  <span>{effCd}s</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Saved Core Upgrades */}
      <section className="obsidian-sub rounded-xl p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#f5d07a]">
            Saved Run Upgrades
          </h4>
          <span className="text-[11px] text-slate-400 font-mono-num">
            {totalUpgradeStacks} {totalUpgradeStacks === 1 ? 'stack' : 'stacks'} saved on zone clears
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {PASSIVE_UPGRADES.map((up) => {
            const stacks = savedUpgrades[up.id] || 0;
            const active = stacks > 0;
            return (
              <div
                key={up.id}
                data-saved-upgrade={up.id}
                className={`rounded-lg px-3 py-2 border flex items-center justify-between gap-2 ${
                  active
                    ? 'bg-[#e2b14e]/[0.08] border-[#e2b14e]/35'
                    : 'bg-white/[0.02] border-white/[0.07] opacity-55'
                }`}
              >
                <div className="min-w-0">
                  <div className={`text-xs font-semibold truncate ${active ? 'text-[#f5d07a]' : 'text-slate-300'}`}>
                    {up.name}
                  </div>
                  <div className={`text-[10px] mt-0.5 ${active ? 'text-slate-200' : 'text-slate-500'}`}>
                    {formatUpgradeBonus(up.id, stacks)}
                  </div>
                </div>
                <span
                  className={`font-mono-num text-xs font-bold shrink-0 ${
                    active ? 'text-[#f5d07a]' : 'text-slate-600'
                  }`}
                >
                  ×{stacks}
                </span>
              </div>
            );
          })}
        </div>
        {totalUpgradeStacks === 0 && (
          <p className="text-[11px] text-slate-400 mt-2.5">
            Defeat a zone boss to permanently keep your level, learned skills, and passive upgrades on {cls.name}.
          </p>
        )}
      </section>

      {/* Local Save Backup */}
      {onExportSave && onImportSave && (
        <section className="obsidian-sub rounded-xl px-3.5 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <div className="text-xs font-bold text-slate-200">Local Save Data</div>
            <div className="text-[11px] text-slate-400">
              Auto-saved to your browser. Export a file to keep an extra copy on your computer.
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onExportSave}
              className="ghost-action rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#e2b14e]" aria-hidden="true" />
              <span>Export Save</span>
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="ghost-action rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
              <span>Import Save</span>
            </button>
            <input
              ref={fileRef}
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
        </section>
      )}
    </div>
  );
}
