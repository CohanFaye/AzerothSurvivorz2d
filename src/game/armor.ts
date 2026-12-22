export type TierNumber = 1 | 2 | 3 | 4 | 5;
export type SlotTier = 0 | TierNumber;
/**
 * 15 equipment slots (indices 0..4 preserved for existing save compatibility):
 * 0 Head · 1 Shoulders · 2 Chest · 3 Legs · 4 Weapon
 * 5 Neck · 6 Cloak · 7 Wrist · 8 Hands · 9 Belt · 10 Feet
 * 11 Ring 1 · 12 Ring 2 · 13 Trinket 1 · 14 Trinket 2
 */
export type EquippedArmorSlots = [
  SlotTier, SlotTier, SlotTier, SlotTier, SlotTier,
  SlotTier, SlotTier, SlotTier, SlotTier, SlotTier, SlotTier,
  SlotTier, SlotTier, SlotTier, SlotTier
];

export const ARMOR_SLOT_COUNT = 15;
export const ARMOR_VISUAL_SLOT_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export const ARMOR_SET_BONUS_SLOTS = [0, 1, 2, 3, 5, 6, 7, 8, 9, 10] as const;

export interface ArmorSlotDef {
  index: number;
  id: string;
  label: string;
  column: 'left' | 'right' | 'weapon';
  category: 'armor' | 'jewelry' | 'weapon';
  visual: boolean;
}

export const ARMOR_SLOT_DEFS: readonly ArmorSlotDef[] = [
  { index: 0, id: 'head', label: 'Head', column: 'left', category: 'armor', visual: true },
  { index: 5, id: 'neck', label: 'Neck', column: 'left', category: 'jewelry', visual: true },
  { index: 1, id: 'shoulders', label: 'Shoulders', column: 'left', category: 'armor', visual: true },
  { index: 6, id: 'cloak', label: 'Cloak', column: 'left', category: 'armor', visual: true },
  { index: 2, id: 'chest', label: 'Chest', column: 'left', category: 'armor', visual: true },
  { index: 7, id: 'wrist', label: 'Wrist', column: 'left', category: 'armor', visual: true },
  { index: 8, id: 'hands', label: 'Hands', column: 'left', category: 'armor', visual: true },
  { index: 9, id: 'belt', label: 'Belt', column: 'right', category: 'armor', visual: true },
  { index: 3, id: 'legs', label: 'Legs', column: 'right', category: 'armor', visual: true },
  { index: 10, id: 'feet', label: 'Feet', column: 'right', category: 'armor', visual: true },
  { index: 11, id: 'ring1', label: 'Ring 1', column: 'right', category: 'jewelry', visual: false },
  { index: 12, id: 'ring2', label: 'Ring 2', column: 'right', category: 'jewelry', visual: false },
  { index: 13, id: 'trinket1', label: 'Trinket 1', column: 'right', category: 'jewelry', visual: false },
  { index: 14, id: 'trinket2', label: 'Trinket 2', column: 'right', category: 'jewelry', visual: false },
  { index: 4, id: 'weapon', label: 'Weapon', column: 'weapon', category: 'weapon', visual: true },
] as const;

export const ARMOR_SLOT_LABEL_BY_INDEX: Record<number, string> = Object.fromEntries(
  ARMOR_SLOT_DEFS.map((s) => [s.index, s.label])
);

export const ARMOR_TIERS: readonly TierNumber[] = [1, 2, 3, 4, 5] as const;

export const ARMOR_TIER_PRICES: Record<TierNumber, number> = {
  1: 300,
  2: 600,
  3: 900,
  4: 1200,
  5: 1500,
};

export interface ExtraSlotStatBonus {
  dmg?: number;
  cd?: number;
  area?: number;
  spd?: number;
  hp?: number;
  armor?: number;
  regen?: number;
  leech?: number;
  label: string;
}

export function getExtraSlotBonus(slotIndex: number, tier: SlotTier): ExtraSlotStatBonus | null {
  if (tier === 0) return null;
  const t = tier;
  switch (slotIndex) {
    case 5: {
      // Neck
      const hp = 12 * t;
      const dmg = Number((0.02 * t).toFixed(2));
      return { hp, dmg, label: `+${hp} HP · +${Math.round(dmg * 100)}% DMG` };
    }
    case 6: {
      // Cloak
      const armor = 1 + t;
      const spd = Number((0.02 * t).toFixed(2));
      return { armor, spd, label: `+${armor} Armor · +${Math.round(spd * 100)}% Spd` };
    }
    case 7: {
      // Wrist
      const cd = Number((0.015 * t).toFixed(3));
      const armor = t;
      return { cd, armor, label: `-${Math.round(cd * 100)}% CD · +${armor} Armor` };
    }
    case 8: {
      // Hands
      const dmg = Number((0.03 * t).toFixed(2));
      const cd = Number((0.01 * t).toFixed(3));
      return { dmg, cd, label: `+${Math.round(dmg * 100)}% DMG · -${Math.round(cd * 100)}% CD` };
    }
    case 9: {
      // Belt
      const hp = 15 * t;
      const regen = Number((0.4 * t).toFixed(1));
      return { hp, regen, label: `+${hp} HP · +${regen} Regen/s` };
    }
    case 10: {
      // Feet
      const spd = Number((0.03 * t).toFixed(2));
      const armor = t;
      return { spd, armor, label: `+${Math.round(spd * 100)}% Spd · +${armor} Armor` };
    }
    case 11: {
      // Ring 1
      const dmg = Number((0.025 * t).toFixed(3));
      const area = Number((0.02 * t).toFixed(2));
      return { dmg, area, label: `+${Number((dmg * 100).toFixed(1))}% DMG · +${Math.round(area * 100)}% Area` };
    }
    case 12: {
      // Ring 2
      const cd = Number((0.02 * t).toFixed(2));
      const leech = Number((0.005 * t).toFixed(3));
      return { cd, leech, label: `-${Math.round(cd * 100)}% CD · +${(leech * 100).toFixed(1)}% Leech` };
    }
    case 13: {
      // Trinket 1
      const dmg = Number((0.04 * t).toFixed(2));
      const hp = 10 * t;
      return { dmg, hp, label: `+${Math.round(dmg * 100)}% DMG · +${hp} HP` };
    }
    case 14: {
      // Trinket 2
      const area = Number((0.03 * t).toFixed(2));
      const regen = Number((0.5 * t).toFixed(1));
      return { area, regen, label: `+${Math.round(area * 100)}% Area · +${regen} Regen/s` };
    }
    default:
      return null;
  }
}

export interface WeaponTierBonus {
  dmg: number;
  cd: number;
  area: number;
  leech: number;
  label: string;
}

export const WEAPON_TIER_BONUSES: Record<TierNumber, WeaponTierBonus> = {
  1: { dmg: 0.10, cd: 0.03, area: 0, leech: 0, label: '+10% DMG · -3% CD' },
  2: { dmg: 0.20, cd: 0.06, area: 0, leech: 0, label: '+20% DMG · -6% CD' },
  3: { dmg: 0.32, cd: 0.09, area: 0.05, leech: 0, label: '+32% DMG · -9% CD · +5% Area' },
  4: { dmg: 0.46, cd: 0.12, area: 0.08, leech: 0, label: '+46% DMG · -12% CD · +8% Area' },
  5: { dmg: 0.62, cd: 0.15, area: 0.12, leech: 0.02, label: '+62% DMG · -15% CD · +12% Area · +2% Leech' },
};

export function getWeaponTierBonus(tier: SlotTier): WeaponTierBonus | null {
  if (tier === 0) return null;
  return WEAPON_TIER_BONUSES[tier];
}

export interface ArmorTierPalette {
  primary: string;
  secondary: string;
  trim: string;
  glow: string;
  robe?: boolean;
}

export interface TierGearEntry {
  name: string;
  pieces: string[];
  palette: ArmorTierPalette;
}

export interface ClassTierSpec {
  t1Name: string;
  t1Pieces: [string, string, string, string, string];
  t1Palette: ArmorTierPalette;
  t2Name: string;
  t2Pieces: [string, string, string, string, string];
  t2Palette: ArmorTierPalette;
  t3Name: string;
  t3Pieces: [string, string, string, string, string];
  t3Palette: ArmorTierPalette;
  t4Name: string;
  t4Pieces: [string, string, string, string, string];
  t4Palette: ArmorTierPalette;
  t5Name: string;
  t5Pieces: [string, string, string, string, string];
  t5Palette: ArmorTierPalette;
}

/**
 * Authentic World of Warcraft Tier 1 through Tier 5 set names, piece names
 * (Helm, Shoulders, Chest, Legs, Weapon), and pixel-art palettes for all 13 classes.
 */
export const CLASS_ARMOR_SETS: Record<string, ClassTierSpec> = {
  warrior: {
    t1Name: 'Battlegear of Might',
    t1Pieces: ['Helm of Might', 'Pauldrons of Might', 'Breastplate of Might', 'Legplates of Might', 'Arcanite Reaper'],
    t1Palette: { primary: '#64748b', secondary: '#b91c1c', trim: '#fbbf24', glow: '#f87171' },
    t2Name: 'Battlegear of Wrath',
    t2Pieces: ['Helm of Wrath', 'Pauldrons of Wrath', 'Breastplate of Wrath', 'Legplates of Wrath', 'Ashkandi, Greatsword'],
    t2Palette: { primary: '#334155', secondary: '#991b1b', trim: '#f5d07a', glow: '#ef4444' },
    t3Name: "Dreadnaught's Battlegear",
    t3Pieces: ['Dreadnaught Helmet', 'Dreadnaught Pauldrons', 'Dreadnaught Breastplate', 'Dreadnaught Legplates', 'Corrupted Ashbringer'],
    t3Palette: { primary: '#1e293b', secondary: '#0f766e', trim: '#94a3b8', glow: '#38bdf8' },
    t4Name: 'Warbringer Armor',
    t4Pieces: ['Warbringer Greathelm', 'Warbringer Shoulderguards', 'Warbringer Chestguard', 'Warbringer Greaves', 'Gorehowl'],
    t4Palette: { primary: '#3f3f46', secondary: '#9a3412', trim: '#d97706', glow: '#fb923c' },
    t5Name: 'Destroyer Armor',
    t5Pieces: ['Destroyer Battle-Helm', 'Destroyer Shoulderblades', 'Destroyer Breastplate', 'Destroyer Greaves', 'Lionheart Executioner'],
    t5Palette: { primary: '#1c1917', secondary: '#991b1b', trim: '#f59e0b', glow: '#fde047' },
  },
  paladin: {
    t1Name: 'Lawbringer Armor',
    t1Pieces: ['Lawbringer Helm', 'Lawbringer Spaulders', 'Lawbringer Chestguard', 'Lawbringer Legplates', "Quel'Serrar"],
    t1Palette: { primary: '#eab308', secondary: '#fef9c3', trim: '#ffffff', glow: '#fde047' },
    t2Name: 'Judgement Armor',
    t2Pieces: ['Judgement Crown', 'Judgement Spaulders', 'Judgement Breastplate', 'Judgement Legplates', 'Sulfuras, Hand of Ragnaros'],
    t2Palette: { primary: '#1e1b24', secondary: '#b91c1c', trim: '#f5b82e', glow: '#fde047', robe: true },
    t3Name: 'Redemption Armor',
    t3Pieces: ['Redemption Headpiece', 'Redemption Spaulders', 'Redemption Tunic', 'Redemption Legguards', 'The Hungering Cold'],
    t3Palette: { primary: '#1e3a8a', secondary: '#cbd5e1', trim: '#f8fafc', glow: '#38bdf8', robe: true },
    t4Name: 'Justicar Armor',
    t4Pieces: ['Justicar Diadem', 'Justicar Pauldrons', 'Justicar Chestpiece', 'Justicar Leggings', 'Hammer of the Naaru'],
    t4Palette: { primary: '#4c1d95', secondary: '#eab308', trim: '#fde68a', glow: '#e879f9' },
    t5Name: 'Crystalforge Armor',
    t5Pieces: ['Crystalforge Greathelm', 'Crystalforge Pauldrons', 'Crystalforge Chestpiece', 'Crystalforge Leggings', 'Stormherald'],
    t5Palette: { primary: '#581c87', secondary: '#e2e8f0', trim: '#f5d07a', glow: '#c084fc' },
  },
  deathknight: {
    t1Name: 'Scourgeborne Plate',
    t1Pieces: ['Scourgeborne Helmet', 'Scourgeborne Pauldrons', 'Scourgeborne Battleplate', 'Scourgeborne Legplates', 'Slayer of the Lifeless'],
    t1Palette: { primary: '#334155', secondary: '#0f172a', trim: '#94a3b8', glow: '#38bdf8' },
    t2Name: 'Dreadnaught Runeblade',
    t2Pieces: ['Runeblade Greathelm', 'Runeblade Shoulderguards', 'Runeblade Chestplate', 'Runeblade Legguards', 'Shadowmourne'],
    t2Palette: { primary: '#1e293b', secondary: '#0284c7', trim: '#e2e8f0', glow: '#7dd3fc' },
    t3Name: 'Darkruned Battlegear',
    t3Pieces: ['Darkruned Helmet', 'Darkruned Shoulderplates', 'Darkruned Battleplate', 'Darkruned Legplates', 'Frostmourne Echo'],
    t3Palette: { primary: '#0f172a', secondary: '#0369a1', trim: '#cbd5e1', glow: '#22d3ee' },
    t4Name: 'Crimson Scourgelord',
    t4Pieces: ['Scourgelord Helmet', 'Scourgelord Pauldrons', 'Scourgelord Battleplate', 'Scourgelord Legplates', 'Glorenzelg'],
    t4Palette: { primary: '#27272a', secondary: '#7f1d1d', trim: '#e4e4e7', glow: '#f43f5e' },
    t5Name: 'Magma Plated Plate',
    t5Pieces: ['Soulforge Greathelm', 'Soulforge Pauldrons', 'Soulforge Chestplate', 'Soulforge Legguards', 'Bryntroll, Bone Arbiter'],
    t5Palette: { primary: '#18181b', secondary: '#115e59', trim: '#a8a29e', glow: '#5eead4' },
  },
  demonhunter: {
    t1Name: 'Fel-Slayer Vestments',
    t1Pieces: ['Fel-Slayer Mask', 'Fel-Slayer Pauldrons', 'Fel-Slayer Tunic', 'Fel-Slayer Breeches', 'Warglaive of Azzinoth'],
    t1Palette: { primary: '#2e1065', secondary: '#1f2937', trim: '#a855f7', glow: '#4ade80' },
    t2Name: 'Shattered Abyss Regalia',
    t2Pieces: ['Abyssal Demonhelm', 'Abyssal Wingguards', 'Abyssal Harness', 'Abyssal Greaves', 'Twin Blades of Azzinoth'],
    t2Palette: { primary: '#18102a', secondary: '#581c87', trim: '#4ade80', glow: '#86efac' },
    t3Name: 'Illidari Nightlord',
    t3Pieces: ['Nightlord Blindfold', 'Nightlord Mantle', 'Nightlord Harness', 'Nightlord Legguards', 'Glaive of the Betrayer'],
    t3Palette: { primary: '#1f2937', secondary: '#14532d', trim: '#22c55e', glow: '#86efac' },
    t4Name: 'Second Sight Harness',
    t4Pieces: ['Second Sight Hood', 'Second Sight Pauldrons', 'Second Sight Jerkin', 'Second Sight Breeches', 'Vengeful Felblades'],
    t4Palette: { primary: '#312e81', secondary: '#4c1d95', trim: '#c084fc', glow: '#4ade80' },
    t5Name: 'Demonbane Warplate',
    t5Pieces: ['Demonbane Visor', 'Demonbane Wings', 'Demonbane Breastplate', 'Demonbane Greaves', 'Aldrachi Warblades'],
    t5Palette: { primary: '#0f172a', secondary: '#581c87', trim: '#10b981', glow: '#6ee7b7' },
  },
  rogue: {
    t1Name: 'Nightslayer Armor',
    t1Pieces: ['Nightslayer Cover', 'Nightslayer Shoulder Pads', 'Nightslayer Chestpiece', 'Nightslayer Pants', 'Core Hound Tooth'],
    t1Palette: { primary: '#1e293b', secondary: '#7f1d1d', trim: '#94a3b8', glow: '#f87171' },
    t2Name: 'Bloodfang Armor',
    t2Pieces: ['Bloodfang Hood', 'Bloodfang Spaulders', 'Bloodfang Chestpiece', 'Bloodfang Pants', "Perdition's Blade"],
    t2Palette: { primary: '#171717', secondary: '#b91c1c', trim: '#f1f5f9', glow: '#ef4444' },
    t3Name: 'Bonescythe Armor',
    t3Pieces: ['Bonescythe Helmet', 'Bonescythe Pauldrons', 'Bonescythe Breastplate', 'Bonescythe Legplates', 'Kingsfall'],
    t3Palette: { primary: '#334155', secondary: '#312e81', trim: '#e2e8f0', glow: '#4ade80' },
    t4Name: 'Netherblade',
    t4Pieces: ['Netherblade Facemask', 'Netherblade Shoulderpads', 'Netherblade Chestpiece', 'Netherblade Breeches', 'Malchazeen'],
    t4Palette: { primary: '#1e1b4b', secondary: '#6b21a8', trim: '#c084fc', glow: '#f0abfc' },
    t5Name: 'Deathmantle',
    t5Pieces: ['Deathmantle Helm', 'Deathmantle Shoulderpads', 'Deathmantle Chestguard', 'Deathmantle Legguards', 'Twinblade of the Phoenix'],
    t5Palette: { primary: '#0a0a0a', secondary: '#991b1b', trim: '#fbbf24', glow: '#fb7185' },
  },
  monk: {
    t1Name: 'Red Crane Vestments',
    t1Pieces: ['Red Crane Headpiece', 'Red Crane Mantle', 'Red Crane Tunic', 'Red Crane Leggings', 'Ranseur of the Red Crane'],
    t1Palette: { primary: '#0f766e', secondary: '#b91c1c', trim: '#fbbf24', glow: '#34d399' },
    t2Name: 'Fire-Charm Regalia',
    t2Pieces: ['Fire-Charm Crown', 'Fire-Charm Mantle', 'Fire-Charm Vest', 'Fire-Charm Legguards', 'Fu Zan, Companion'],
    t2Palette: { primary: '#064e3b', secondary: '#d97706', trim: '#fde68a', glow: '#00ff98' },
    t3Name: 'Nine-Tailed Vestments',
    t3Pieces: ['Nine-Tailed Helmet', 'Nine-Tailed Shoulderguards', 'Nine-Tailed Tunic', 'Nine-Tailed Legguards', 'Gao-Rei, Staff of the Protector'],
    t3Palette: { primary: '#115e59', secondary: '#1e3a8a', trim: '#f5d07a', glow: '#2dd4bf' },
    t4Name: 'Seven Sacred Seals',
    t4Pieces: ['Sacred Seals Hood', 'Sacred Seals Mantle', 'Sacred Seals Tunic', 'Sacred Seals Leggings', "Greatsword of the Yu'lon"],
    t4Palette: { primary: '#0d9488', secondary: '#e2e8f0', trim: '#f59e0b', glow: '#67e8f9' },
    t5Name: 'Windshear Regalia',
    t5Pieces: ['Windshear Mask', 'Windshear Spaulders', 'Windshear Raiment', 'Windshear Breeches', "Xuen's Tigerfang"],
    t5Palette: { primary: '#065f46', secondary: '#f8fafc', trim: '#38bdf8', glow: '#fde047' },
  },
  druid: {
    t1Name: 'Cenarion Raiment',
    t1Pieces: ['Cenarion Helm', 'Cenarion Spaulders', 'Cenarion Vestments', 'Cenarion Leggings', 'Staff of Dominance'],
    t1Palette: { primary: '#3f6212', secondary: '#78350f', trim: '#a3e635', glow: '#bef264', robe: true },
    t2Name: 'Stormrage Raiment',
    t2Pieces: ['Stormrage Cover', 'Stormrage Pauldrons', 'Stormrage Chestguard', 'Stormrage Legguards', 'Scythe of Elune'],
    t2Palette: { primary: '#14532d', secondary: '#581c87', trim: '#fde68a', glow: '#4ade80', robe: true },
    t3Name: 'Dreamwalker Raiment',
    t3Pieces: ['Dreamwalker Headpiece', 'Dreamwalker Spaulders', 'Dreamwalker Tunic', 'Dreamwalker Legguards', 'Atiesh, Greatstaff'],
    t3Palette: { primary: '#166534', secondary: '#3f6212', trim: '#fde047', glow: '#86efac', robe: true },
    t4Name: 'Malorne Raiment',
    t4Pieces: ['Malorne Antlers', 'Malorne Mantle', 'Malorne Raiment', 'Malorne Leggings', 'Earthwarden'],
    t4Palette: { primary: '#115e59', secondary: '#78350f', trim: '#f5d07a', glow: '#5eead4', robe: true },
    t5Name: 'Nordrassil Raiment',
    t5Pieces: ['Nordrassil Headguard', 'Nordrassil Mantle', 'Nordrassil Chestpiece', 'Nordrassil Breeches', 'Pillar of Ferocity'],
    t5Palette: { primary: '#064e3b', secondary: '#92400e', trim: '#a3e635', glow: '#34d399', robe: true },
  },
  hunter: {
    t1Name: 'Giantstalker Armor',
    t1Pieces: ['Giantstalker Helmet', 'Giantstalker Epaulets', 'Giantstalker Breastplate', 'Giantstalker Leggings', "Rhok'delar"],
    t1Palette: { primary: '#78350f', secondary: '#0d9488', trim: '#fdba74', glow: '#fb923c' },
    t2Name: 'Dragonstalker Armor',
    t2Pieces: ['Dragonstalker Helm', 'Dragonstalker Spaulders', 'Dragonstalker Breastplate', 'Dragonstalker Legguards', "Ashjre'thul"],
    t2Palette: { primary: '#4c1d95', secondary: '#d97706', trim: '#f5d07a', glow: '#c084fc' },
    t3Name: 'Cryptstalker Armor',
    t3Pieces: ['Cryptstalker Headpiece', 'Cryptstalker Spaulders', 'Cryptstalker Tunic', 'Cryptstalker Legguards', 'Nerubian Slavemaker'],
    t3Palette: { primary: '#334155', secondary: '#1e3a8a', trim: '#a3e635', glow: '#bef264' },
    t4Name: 'Demon Stalker Armor',
    t4Pieces: ['Demon Stalker Greathelm', 'Demon Stalker Shoulderguards', 'Demon Stalker Harness', 'Demon Stalker Greaves', 'Sunfury Bow of the Phoenix'],
    t4Palette: { primary: '#7c2d12', secondary: '#991b1b', trim: '#fbbf24', glow: '#fb923c' },
    t5Name: 'Rift Stalker Armor',
    t5Pieces: ['Rift Stalker Helm', 'Rift Stalker Mantle', 'Rift Stalker Hauberk', 'Rift Stalker Leggings', 'Brutalizer Longbow'],
    t5Palette: { primary: '#155e75', secondary: '#581c87', trim: '#cbd5e1', glow: '#22d3ee' },
  },
  mage: {
    t1Name: 'Arcanist Regalia',
    t1Pieces: ['Arcanist Crown', 'Arcanist Mantle', 'Arcanist Robes', 'Arcanist Leggings', 'Azuresong Mageblade'],
    t1Palette: { primary: '#1d4ed8', secondary: '#312e81', trim: '#fde68a', glow: '#60a5fa', robe: true },
    t2Name: 'Netherwind Regalia',
    t2Pieces: ['Netherwind Crown', 'Netherwind Mantle', 'Netherwind Robes', 'Netherwind Pants', 'Staff of the Shadow Flame'],
    t2Palette: { primary: '#3b0764', secondary: '#0284c7', trim: '#e0f2fe', glow: '#7dd3fc', robe: true },
    t3Name: 'Frostfire Regalia',
    t3Pieces: ['Frostfire Circlet', 'Frostfire Shoulderpads', 'Frostfire Robe', 'Frostfire Leggings', 'Soulseeker'],
    t3Palette: { primary: '#1e3a8a', secondary: '#991b1b', trim: '#7dd3fc', glow: '#38bdf8', robe: true },
    t4Name: 'Aldor Regalia',
    t4Pieces: ['Collar of the Aldor', 'Pauldrons of the Aldor', 'Vestments of the Aldor', 'Legwraps of the Aldor', 'Mindblade of the Nathrezim'],
    t4Palette: { primary: '#4c1d95', secondary: '#d97706', trim: '#fde68a', glow: '#e879f9', robe: true },
    t5Name: 'Tirisfal Regalia',
    t5Pieces: ['Cowl of Tirisfal', 'Mantle of Tirisfal', 'Robes of Tirisfal', 'Leggings of Tirisfal', 'Tempest of Chaos'],
    t5Palette: { primary: '#172554', secondary: '#0369a1', trim: '#f8fafc', glow: '#22d3ee', robe: true },
  },
  warlock: {
    t1Name: 'Felheart Raiment',
    t1Pieces: ['Felheart Horns', 'Felheart Shoulder Pads', 'Felheart Robes', 'Felheart Pants', 'Soul Harvester'],
    t1Palette: { primary: '#1e1b4b', secondary: '#7f1d1d', trim: '#fbbf24', glow: '#4ade80', robe: true },
    t2Name: 'Nemesis Raiment',
    t2Pieces: ['Nemesis Skullcap', 'Nemesis Spaulders', 'Nemesis Robes', 'Nemesis Leggings', "Zhar'doom, Greatstaff"],
    t2Palette: { primary: '#0f172a', secondary: '#991b1b', trim: '#cbd5e1', glow: '#22c55e', robe: true },
    t3Name: 'Plagueheart Raiment',
    t3Pieces: ['Plagueheart Circlet', 'Plagueheart Shoulderpads', 'Plagueheart Robe', 'Plagueheart Leggings', 'Brimstone Staff'],
    t3Palette: { primary: '#365314', secondary: '#4c1d95', trim: '#a3e635', glow: '#4ade80', robe: true },
    t4Name: 'Voidheart Raiment',
    t4Pieces: ['Voidheart Crown', 'Voidheart Mantle', 'Voidheart Robe', 'Voidheart Leggings', 'Nathrezim Mindblade'],
    t4Palette: { primary: '#2e1065', secondary: '#581c87', trim: '#c084fc', glow: '#e879f9', robe: true },
    t5Name: 'Corruptor Raiment',
    t5Pieces: ['Hood of the Corruptor', 'Mantle of the Corruptor', 'Robe of the Corruptor', 'Leggings of the Corruptor', 'Cursed Vision Staff'],
    t5Palette: { primary: '#18181b', secondary: '#991b1b', trim: '#22c55e', glow: '#86efac', robe: true },
  },
  priest: {
    t1Name: 'Vestments of Prophecy',
    t1Pieces: ['Circlet of Prophecy', 'Mantle of Prophecy', 'Robes of Prophecy', 'Pants of Prophecy', 'Staff of Hale Magefire'],
    t1Palette: { primary: '#e2e8f0', secondary: '#38bdf8', trim: '#fbbf24', glow: '#fef08a', robe: true },
    t2Name: 'Vestments of Transcendence',
    t2Pieces: ['Halo of Transcendence', 'Pauldrons of Transcendence', 'Robes of Transcendence', 'Leggings of Transcendence', 'Benediction'],
    t2Palette: { primary: '#f8fafc', secondary: '#0ea5e9', trim: '#f5d07a', glow: '#7dd3fc', robe: true },
    t3Name: 'Vestments of Faith',
    t3Pieces: ['Circlet of Faith', 'Shoulderpads of Faith', 'Robe of Faith', 'Leggings of Faith', 'Hammer of the Twisting Light'],
    t3Palette: { primary: '#f1f5f9', secondary: '#3730a3', trim: '#fde047', glow: '#fef08a', robe: true },
    t4Name: 'Incarnate Raiment',
    t4Pieces: ['Light-Collar of the Incarnate', 'Light-Mantle of the Incarnate', 'Robes of the Incarnate', 'Legwraps of the Incarnate', 'Staff of Infinite Mysteries'],
    t4Palette: { primary: '#e0f2fe', secondary: '#1d4ed8', trim: '#cbd5e1', glow: '#38bdf8', robe: true },
    t5Name: 'Avatar Raiment',
    t5Pieces: ['Hood of the Avatar', 'Mantle of the Avatar', 'Shroud of the Avatar', 'Breeches of the Avatar', 'Apostle of Argus'],
    t5Palette: { primary: '#f8fafc', secondary: '#0284c7', trim: '#f5b82e', glow: '#bae6fd', robe: true },
  },
  shaman: {
    t1Name: 'The Earthfury',
    t1Pieces: ['Earthfury Helmet', 'Earthfury Epaulets', 'Earthfury Vestments', 'Earthfury Legguards', 'Aurastone Hammer'],
    t1Palette: { primary: '#7c2d12', secondary: '#44403c', trim: '#fb923c', glow: '#facc15' },
    t2Name: 'The Ten Storms',
    t2Pieces: ['Helmet of Ten Storms', 'Epaulets of Ten Storms', 'Breastplate of Ten Storms', 'Legplates of Ten Storms', 'Hammer of the Twisting Nether'],
    t2Palette: { primary: '#1e3a8a', secondary: '#0369a1', trim: '#fde68a', glow: '#38bdf8' },
    t3Name: 'The Earthshatterer',
    t3Pieces: ['Earthshatter Headpiece', 'Earthshatter Spaulders', 'Earthshatter Tunic', 'Earthshatter Legguards', 'The Castigator'],
    t3Palette: { primary: '#334155', secondary: '#0d9488', trim: '#f5d07a', glow: '#38bdf8' },
    t4Name: 'Cyclone Harness',
    t4Pieces: ['Cyclone Faceguard', 'Cyclone Shoulderguards', 'Cyclone Chestguard', 'Cyclone War-Kilt', "Fool's Bane"],
    t4Palette: { primary: '#172554', secondary: '#0f766e', trim: '#fbbf24', glow: '#7dd3fc' },
    t5Name: 'Cataclysm Harness',
    t5Pieces: ['Cataclysm Faceguard', 'Cataclysm Shoulderguards', 'Cataclysm Chestguard', 'Cataclysm Legguards', 'Torch of the Damned'],
    t5Palette: { primary: '#1c1917', secondary: '#0e7490', trim: '#f97316', glow: '#22d3ee' },
  },
  evoker: {
    t1Name: 'Scales of the Awakened',
    t1Pieces: ['Awakened Crest', 'Awakened Wings', 'Awakened Hauberk', 'Awakened Greaves', 'Kharnalex, The First Light'],
    t1Palette: { primary: '#0f766e', secondary: '#115e59', trim: '#fbbf24', glow: '#2dd4bf' },
    t2Name: 'Obsidian Aspect Regalia',
    t2Pieces: ['Aspect Crown', 'Aspect Dragonwings', 'Aspect Scaleguard', 'Aspect Legguards', 'Neltharax, Aspect Spire'],
    t2Palette: { primary: '#1c1917', secondary: '#0f766e', trim: '#f59e0b', glow: '#5eead4' },
    t3Name: 'Emerald Flightmail',
    t3Pieces: ['Flightmail Crest', 'Flightmail Mantle', 'Flightmail Tunic', 'Flightmail Legguards', 'Time-Twisted Spire'],
    t3Palette: { primary: '#065f46', secondary: '#92400e', trim: '#fde047', glow: '#4ade80' },
    t4Name: 'Bronze Chrono-Scales',
    t4Pieces: ['Chrono-Scale Visor', 'Chrono-Scale Spaulders', 'Chrono-Scale Cuirass', 'Chrono-Scale Greaves', "Eternity's Edge"],
    t4Palette: { primary: '#78350f', secondary: '#0f766e', trim: '#f5d07a', glow: '#2dd4bf' },
    t5Name: "Weyrnkeeper's Aspect Armor",
    t5Pieces: ['Weyrnkeeper Crown', 'Weyrnkeeper Pinions', 'Weyrnkeeper Hauberk', 'Weyrnkeeper Greaves', 'Dream-Burner Greatstaff'],
    t5Palette: { primary: '#18181b', secondary: '#9f1239', trim: '#f59e0b', glow: '#5eead4' },
  },
};

export function getClassArmorSpec(classId: string): ClassTierSpec {
  return CLASS_ARMOR_SETS[classId] || CLASS_ARMOR_SETS.warrior;
}

function extractSetThemeWord(setName: string): string {
  const cleaned = setName
    .replace(/\b(Battlegear|Armor|Regalia|Vestments|Raiment|Plate|Harness|Warplate|Garb|Set|of|the|Aspect)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return setName;
  // Take the most distinctive word/phrase (e.g., "Might", "Judgement", "Dreamwalker")
  return cleaned.replace(/'s\b/i, '');
}

const SLOT_NOUN_BY_TIER: Record<TierNumber, {
  neck: string;
  cloak: string;
  wrist: string;
  hands: string;
  belt: string;
  feet: string;
  ring1: string;
  ring2: string;
  trinket1: string;
  trinket2: string;
}> = {
  1: { neck: 'Choker', cloak: 'Cloak', wrist: 'Bracers', hands: 'Gauntlets', belt: 'Belt', feet: 'Boots', ring1: 'Band', ring2: 'Signet', trinket1: 'Insignia', trinket2: 'Talisman' },
  2: { neck: 'Pendant', cloak: 'Drape', wrist: 'Vambraces', hands: 'Gloves', belt: 'Girdle', feet: 'Sabatons', ring1: 'Ring', ring2: 'Loop', trinket1: 'Charm', trinket2: 'Medallion' },
  3: { neck: 'Amulet', cloak: 'Shroud', wrist: 'Bindings', hands: 'Handguards', belt: 'Waistguard', feet: 'Greaves', ring1: 'Seal', ring2: 'Coil', trinket1: 'Relic', trinket2: 'Heart' },
  4: { neck: 'Collar', cloak: 'Drape', wrist: 'Armguards', hands: 'Grips', belt: 'Cord', feet: 'Warboots', ring1: 'Circle', ring2: 'Ringlet', trinket1: 'Idol', trinket2: 'Emblem' },
  5: { neck: 'Gorget', cloak: 'Greatcloak', wrist: 'Cuffs', hands: 'Fists', belt: 'Sash', feet: 'Treads', ring1: 'Sovereign Band', ring2: 'Aspect Signet', trinket1: 'Core', trinket2: 'Crest' },
};

function expandTierPieces(
  base: [string, string, string, string, string],
  setName: string,
  tier: TierNumber
): string[] {
  const theme = extractSetThemeWord(setName);
  const nouns = SLOT_NOUN_BY_TIER[tier];
  return [
    ...base,
    `${theme} ${nouns.neck}`,
    `${theme} ${nouns.cloak}`,
    `${theme} ${nouns.wrist}`,
    `${theme} ${nouns.hands}`,
    `${theme} ${nouns.belt}`,
    `${theme} ${nouns.feet}`,
    `${theme} ${nouns.ring1}`,
    `${theme} ${nouns.ring2}`,
    `${theme} ${nouns.trinket1}`,
    `${theme} ${nouns.trinket2}`,
  ];
}

export function getClassTierGear(classId: string, tier: TierNumber): TierGearEntry {
  const spec = getClassArmorSpec(classId);
  switch (tier) {
    case 1:
      return { name: spec.t1Name, pieces: expandTierPieces(spec.t1Pieces, spec.t1Name, 1), palette: spec.t1Palette };
    case 2:
      return { name: spec.t2Name, pieces: expandTierPieces(spec.t2Pieces, spec.t2Name, 2), palette: spec.t2Palette };
    case 3:
      return { name: spec.t3Name, pieces: expandTierPieces(spec.t3Pieces, spec.t3Name, 3), palette: spec.t3Palette };
    case 4:
      return { name: spec.t4Name, pieces: expandTierPieces(spec.t4Pieces, spec.t4Name, 4), palette: spec.t4Palette };
    case 5:
      return { name: spec.t5Name, pieces: expandTierPieces(spec.t5Pieces, spec.t5Name, 5), palette: spec.t5Palette };
  }
}

export function getEquippedArmorSlots(
  ownedPieces: Record<string, number[]> | undefined,
  classId: string,
  equippedPieces?: Record<string, Record<number, SlotTier>>
): EquippedArmorSlots {
  const ownedByTier: Record<TierNumber, number[]> = {
    1: ownedPieces?.[`${classId}_t1`] || [],
    2: ownedPieces?.[`${classId}_t2`] || [],
    3: ownedPieces?.[`${classId}_t3`] || [],
    4: ownedPieces?.[`${classId}_t4`] || [],
    5: ownedPieces?.[`${classId}_t5`] || [],
  };
  const eq = equippedPieces?.[classId];

  const resolveSlot = (idx: number): SlotTier => {
    if (eq && Object.prototype.hasOwnProperty.call(eq, idx)) {
      const explicit = eq[idx];
      if (explicit === 0) return 0;
      if (explicit >= 1 && explicit <= 5 && ownedByTier[explicit].includes(idx)) {
        return explicit;
      }
    }
    for (let t = 5; t >= 1; t--) {
      if (ownedByTier[t as TierNumber].includes(idx)) {
        return t as TierNumber;
      }
    }
    return 0;
  };

  return [
    resolveSlot(0), resolveSlot(1), resolveSlot(2), resolveSlot(3), resolveSlot(4),
    resolveSlot(5), resolveSlot(6), resolveSlot(7), resolveSlot(8), resolveSlot(9), resolveSlot(10),
    resolveSlot(11), resolveSlot(12), resolveSlot(13), resolveSlot(14),
  ];
}

export function getArmorSlotsKey(slots: EquippedArmorSlots): string {
  return ARMOR_VISUAL_SLOT_INDICES.map((i) => slots[i] ?? 0).join('');
}

export type ArmorStage =
  | 'back'
  | 'body'
  | 'legs'
  | 'feet'
  | 'belt'
  | 'neck'
  | 'wrist'
  | 'hands'
  | 'head'
  | 'weapon';

export interface HeroArmorFit {
  view: 'down' | 'up' | 'side';
  frame: 0 | 1 | 2 | 3;
  attackPose: 0 | 1 | 2;
  wide: number;
  bob: number;
  headX: number;
  headY: number;
  headW: number;
  headH: number;
  torsoX: number;
  torsoY: number;
  torsoW: number;
  torsoH: number;
  legLX: number;
  legLY: number;
  legRX: number;
  legRY: number;
  legW: number;
  legH: number;
  armLX: number;
  armLY: number;
  armRX: number;
  armRY: number;
  shLX: number;
  shLY: number;
  shRX: number;
  shRY: number;
  handX: number;
  handY: number;
  robeSway: number;
  capeSway: number;
  raceHasHorns?: boolean;
  raceHasAntlers?: boolean;
  raceHasLongEars?: boolean;
  raceHasWings?: boolean;
  raceHasTail?: boolean;
  raceHasBeard?: boolean;
  raceHasTusks?: boolean;
  raceHasQuills?: boolean;
  raceHasSnout?: boolean;
  raceHasBone?: boolean;
  raceCyber?: boolean;
}

export function buildHeroArmorFit(
  view: 'down' | 'up' | 'side',
  frame: 0 | 1 | 2 | 3,
  attackPose: 0 | 1 | 2,
  wide: number,
  race?: Partial<{
    horns: boolean;
    antlers: boolean;
    ears: 'long';
    wings: boolean;
    tail: boolean;
    beard: boolean;
    tusks: boolean;
    quills: boolean;
    snout: boolean;
    bone: boolean;
    cyber: boolean;
  }>
): HeroArmorFit {
  const bob = frame === 1 || frame === 3 ? -1 : 0;
  const stride = frame === 1 ? 1 : frame === 3 ? -1 : 0;
  const robeSway = frame === 1 ? -1 : frame === 3 ? 1 : 0;
  const capeSway = frame === 1 ? 1 : frame === 3 ? -1 : 0;

  if (view === 'side') {
    const torsoW = 10 + wide;
    const torsoX = Math.round(20 - torsoW / 2);
    const torsoY = 17 + bob;
    const headW = 11;
    const headH = 11;
    const headX = 15;
    const headY = 6 + bob;

    // Front/back stride offsets (right-facing)
    const frontDx = frame === 0 ? 1 : frame === 1 ? 4 : frame === 2 ? 0 : -3;
    const backDx = frame === 0 ? -1 : frame === 1 ? -4 : frame === 2 ? 0 : 3;
    const frontDy = frame === 1 ? -1 : 0;
    const backDy = frame === 3 ? -1 : frame === 2 ? -1 : 0;

    // Weapon hand stays clearly forward of the head/face silhouette
    const handRestX = torsoX + torsoW + 3 + (stride > 0 ? -1 : stride < 0 ? 1 : 0);
    const handRestY = torsoY + 5 + (stride < 0 ? -1 : 0);
    const handX = attackPose === 1 ? handRestX - 1 : attackPose === 2 ? handRestX + 4 : handRestX;
    const handY = attackPose === 1 ? handRestY - 3 : attackPose === 2 ? handRestY + 1 : handRestY;

    return {
      view,
      frame,
      attackPose,
      wide,
      bob,
      headX,
      headY,
      headW,
      headH,
      torsoX,
      torsoY,
      torsoW,
      torsoH: 10,
      legLX: 17 + backDx, // back leg
      legLY: 27 + bob + backDy,
      legRX: 18 + frontDx, // front leg
      legRY: 27 + bob + frontDy,
      legW: 5,
      legH: 8,
      armLX: torsoX + 1 + frontDx * 0.5,
      armLY: torsoY + 1,
      armRX: torsoX + torsoW - 4 + backDx * 0.5,
      armRY: torsoY + 1,
      shLX: torsoX + torsoW - 6, // foreground shoulder
      shLY: torsoY - 1,
      shRX: torsoX - 1, // far shoulder peek
      shRY: torsoY - 1,
      handX: Math.round(handX),
      handY: Math.round(handY),
      robeSway,
      capeSway: frame === 0 ? 0 : frame === 2 ? 1 : 2,
      raceHasHorns: !!race?.horns,
      raceHasAntlers: !!race?.antlers,
      raceHasLongEars: race?.ears === 'long',
      raceHasWings: !!race?.wings,
      raceHasTail: !!race?.tail,
      raceHasBeard: !!race?.beard,
      raceHasTusks: !!race?.tusks,
      raceHasQuills: !!race?.quills,
      raceHasSnout: !!race?.snout,
      raceHasBone: !!race?.bone,
      raceCyber: !!race?.cyber,
    };
  }

  // Front ('down') or Back ('up')
  const torsoW = 14 + wide * 2;
  const torsoX = 20 - Math.floor(torsoW / 2);
  const torsoY = 17 + bob;
  const headW = 12;
  const headH = 11;
  const headX = 14;
  const headY = 6 + bob;

  const legLiftL = frame === 1 ? -2 : frame === 3 ? 1 : 0;
  const legLiftR = frame === 3 ? -2 : frame === 1 ? 1 : 0;
  const armSwingL = frame === 1 ? 2 : frame === 3 ? -1 : 0;
  const armSwingR = frame === 3 ? 2 : frame === 1 ? -1 : 0;

  const baseHandX = view === 'up' ? torsoX + torsoW + 1 : torsoX + torsoW + 2;
  const baseHandY = torsoY + 5 + armSwingR;
  const handX =
    attackPose === 1
      ? baseHandX - 1
      : attackPose === 2
        ? view === 'up'
          ? baseHandX + 1
          : baseHandX + 2
        : baseHandX;
  const handY =
    attackPose === 1
      ? baseHandY - 4
      : attackPose === 2
        ? view === 'up'
          ? baseHandY - 5
          : baseHandY + 3
        : baseHandY;

  return {
    view,
    frame,
    attackPose,
    wide,
    bob,
    headX,
    headY,
    headW,
    headH,
    torsoX,
    torsoY,
    torsoW,
    torsoH: 10,
    legLX: torsoX + 1,
    legLY: 27 + bob + legLiftL,
    legRX: torsoX + torsoW - 6,
    legRY: 27 + bob + legLiftR,
    legW: 5,
    legH: 8,
    armLX: torsoX - 3,
    armLY: torsoY + 1 + armSwingL,
    armRX: torsoX + torsoW - 1,
    armRY: torsoY + 1 + armSwingR,
    shLX: torsoX - 4,
    shLY: torsoY - 1,
    shRX: torsoX + torsoW - 2,
    shRY: torsoY - 1,
    handX: Math.round(handX),
    handY: Math.round(handY),
    robeSway,
    capeSway,
    raceHasHorns: !!race?.horns,
    raceHasAntlers: !!race?.antlers,
    raceHasLongEars: race?.ears === 'long',
    raceHasWings: !!race?.wings,
    raceHasTail: !!race?.tail,
    raceHasBeard: !!race?.beard,
    raceHasTusks: !!race?.tusks,
    raceHasQuills: !!race?.quills,
    raceHasSnout: !!race?.snout,
    raceHasBone: !!race?.bone,
    raceCyber: !!race?.cyber,
  };
}

function drawHeldWeaponShape(
  g: CanvasRenderingContext2D,
  classId: string,
  wepTier: SlotTier,
  p: ArmorTierPalette,
  hx: number,
  hy: number,
  view: 'down' | 'up' | 'side',
  attackPose: 0 | 1 | 2
): void {
  // Subtle pivot transform for weapon swing / cast / draw animation
  g.save();
  g.translate(hx, hy);
  if (attackPose === 1) {
    g.rotate(view === 'side' ? -0.78 : -0.42);
  } else if (attackPose === 2) {
    g.rotate(view === 'side' ? 0.92 : view === 'up' ? -0.2 : 0.48);
  } else if (view === 'side') {
    g.rotate(0.18);
  } else if (view === 'up') {
    g.rotate(-0.14);
  }

  const drawBlade = (
    bladeCol: string,
    edgeCol: string,
    guardCol: string,
    hiltCol: string,
    w: number,
    h: number
  ) => {
    g.fillStyle = hiltCol;
    g.fillRect(-1, -1, 2, 6);
    g.fillStyle = guardCol;
    g.fillRect(-4, -2, 8, 2);
    g.fillStyle = bladeCol;
    g.fillRect(-Math.floor(w / 2), -2 - h, w, h);
    g.fillStyle = edgeCol;
    g.fillRect(Math.floor(w / 2) - 1, -2 - h, 1, h - 1);
  };

  const drawAxe = (shaft: string, head: string, edge: string, trim: string, big = false) => {
    g.fillStyle = shaft;
    g.fillRect(-1, -10, 2, 18);
    g.fillStyle = head;
    if (big) {
      g.fillRect(-3, -15, 9, 9);
      g.fillStyle = edge;
      g.fillRect(4, -14, 2, 7);
      g.fillRect(-3, -14, 2, 7);
    } else {
      g.fillRect(0, -14, 6, 8);
      g.fillStyle = edge;
      g.fillRect(4, -13, 2, 6);
    }
    g.fillStyle = trim;
    g.fillRect(-2, -10, 4, 2);
  };

  const drawHammer = (shaft: string, head: string, glow: string, trim: string, big = false) => {
    g.fillStyle = shaft;
    g.fillRect(-1, -9, 2, 17);
    const hw = big ? 10 : 8;
    const hh = big ? 7 : 6;
    g.fillStyle = head;
    g.fillRect(-Math.floor(hw / 2), -9 - hh, hw, hh);
    g.fillStyle = trim;
    g.fillRect(-Math.floor(hw / 2) + 1, -8 - hh, hw - 2, 1);
    g.fillStyle = glow;
    g.fillRect(-2, -7 - hh, 4, 3);
    if (big) {
      g.fillStyle = glow;
      g.fillRect(-Math.floor(hw / 2), -11 - hh, 2, 2);
      g.fillRect(Math.floor(hw / 2) - 2, -11 - hh, 2, 2);
    }
  };

  const drawStaff = (shaft: string, head: string, core: string, cross = false) => {
    g.fillStyle = shaft;
    g.fillRect(-1, -14, 2, 22);
    if (cross) {
      g.fillStyle = head;
      g.fillRect(-5, -17, 10, 3);
      g.fillRect(-1, -20, 3, 9);
      g.fillStyle = core;
      g.fillRect(-1, -17, 2, 3);
      g.fillStyle = '#ffffff';
      g.fillRect(-6, -19, 2, 3);
      g.fillRect(4, -19, 2, 3);
    } else {
      g.fillStyle = head;
      g.fillRect(-3, -18, 7, 6);
      g.fillStyle = core;
      g.fillRect(-1, -17, 3, 4);
      if (attackPose > 0) {
        g.fillStyle = core;
        g.globalAlpha = 0.45;
        g.fillRect(-5, -20, 11, 10);
        g.globalAlpha = 1;
      }
    }
  };

  const drawBow = (limb: string, stringCol: string, tip: string, gem?: string) => {
    g.strokeStyle = limb;
    g.lineWidth = wepTier >= 2 ? 2.6 : 2.1;
    g.beginPath();
    g.arc(-2, -2, 8, -1.32, 1.32);
    g.stroke();
    g.fillStyle = tip;
    g.fillRect(0, -11, 3, 3);
    g.fillRect(0, 4, 3, 3);
    if (gem) {
      g.fillStyle = gem;
      g.fillRect(5, -4, 3, 4);
    }
    const pull = attackPose > 0 ? -3 : 0;
    g.strokeStyle = stringCol;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0, -9);
    g.lineTo(pull, -2);
    g.lineTo(0, 6);
    g.stroke();
    if (attackPose > 0) {
      g.fillStyle = '#fef08a';
      g.fillRect(pull, -3, 10, 2);
      g.fillStyle = '#ffffff';
      g.fillRect(pull + 8, -4, 2, 4);
    }
  };

  if (classId === 'warrior') {
    if (wepTier === 0) drawAxe('#78350f', '#cbd5e1', '#f8fafc', '#94a3b8');
    else if (wepTier === 1) drawAxe('#475569', '#38bdf8', '#e0f2fe', '#fbbf24', true);
    else drawBlade('#7f1d1d', '#f87171', '#f5d07a', '#451a03', 4, 18);
  } else if (classId === 'paladin') {
    if (wepTier === 0) drawHammer('#78350f', '#94a3b8', '#fde047', '#f59e0b');
    else if (wepTier === 1) drawBlade('#e2e8f0', '#38bdf8', '#fde047', '#92400e', 3, 16);
    else drawHammer('#78350f', '#b91c1c', '#fef08a', '#f59e0b', true);
  } else if (classId === 'deathknight') {
    if (wepTier === 0) drawBlade('#38bdf8', '#e0f2fe', '#94a3b8', '#1e293b', 3, 17);
    else if (wepTier === 1) drawBlade('#1e293b', '#38bdf8', '#94a3b8', '#0f172a', 4, 17);
    else drawAxe('#1e293b', '#334155', '#7dd3fc', '#c084fc', true);
  } else if (classId === 'demonhunter') {
    g.fillStyle = wepTier === 0 ? '#22c55e' : '#166534';
    g.fillRect(-1, -13, 3, 22);
    g.fillStyle = wepTier === 0 ? '#bbf7d0' : '#4ade80';
    g.fillRect(1, -14, 4, 7);
    g.fillRect(1, 3, 4, 7);
    g.fillStyle = wepTier >= 2 ? '#a855f7' : '#bbf7d0';
    g.fillRect(-2, -3, 3, 4);
  } else if (classId === 'rogue') {
    if (wepTier === 0) drawBlade('#e2e8f0', '#f8fafc', '#fbbf24', '#1f2937', 2, 10);
    else if (wepTier === 1) drawBlade('#991b1b', '#fb923c', '#fde047', '#1f2937', 3, 11);
    else drawBlade('#171717', '#ef4444', '#f97316', '#0f172a', 3, 13);
  } else if (classId === 'monk') {
    if (wepTier === 0) drawStaff('#92400e', '#f59e0b', '#fef08a');
    else if (wepTier === 1) drawStaff('#b45309', '#10b981', '#f87171');
    else drawStaff('#d97706', '#fde68a', '#00ff98');
  } else if (classId === 'druid') {
    if (wepTier === 0) drawStaff('#78350f', '#65a30d', '#bef264');
    else if (wepTier === 1) drawStaff('#78350f', '#65a30d', '#a3e635');
    else {
      g.fillStyle = '#14532d';
      g.fillRect(-1, -14, 2, 22);
      g.fillStyle = '#fde68a';
      g.fillRect(-6, -18, 10, 4);
      g.fillRect(-7, -15, 4, 4);
      g.fillStyle = '#7dd3fc';
      g.fillRect(-3, -16, 5, 3);
    }
  } else if (classId === 'hunter') {
    if (wepTier === 0) drawBow('#d97706', '#e2e8f0', '#78350f');
    else if (wepTier === 1) drawBow('#65a30d', '#fef9c3', '#bef264');
    else drawBow('#6d28d9', '#fde047', '#f5d07a', '#c084fc');
  } else if (classId === 'mage') {
    if (wepTier === 0) drawStaff('#92400e', '#3b82f6', '#bae6fd');
    else if (wepTier === 1) drawBlade('#60a5fa', '#e0f2fe', '#fde68a', '#1e3a8a', 2, 16);
    else drawStaff('#3b0764', '#c084fc', '#7dd3fc');
  } else if (classId === 'warlock') {
    if (wepTier === 0) drawStaff('#4c1d95', '#7e22ce', '#4ade80');
    else if (wepTier === 1) {
      g.fillStyle = '#312e81';
      g.fillRect(-1, -14, 2, 22);
      g.fillStyle = '#4ade80';
      g.fillRect(-6, -17, 10, 4);
      g.fillRect(-7, -14, 3, 4);
    } else drawStaff('#1e1b4b', '#991b1b', '#22c55e');
  } else if (classId === 'priest') {
    if (wepTier === 0) drawStaff('#cbd5e1', '#f8fafc', '#fde047');
    else if (wepTier === 1) drawStaff('#e2e8f0', '#fbbf24', '#fef9c3');
    else drawStaff('#f8fafc', '#f5d07a', '#7dd3fc', true);
  } else if (classId === 'shaman') {
    if (wepTier === 0) drawHammer('#78350f', '#0284c7', '#7dd3fc', '#fbbf24');
    else if (wepTier === 1) drawHammer('#78350f', '#7c2d12', '#facc15', '#fb923c');
    else drawHammer('#1e3a8a', '#0369a1', '#38bdf8', '#e0f2fe', true);
  } else if (classId === 'evoker') {
    if (wepTier === 0) drawStaff('#0f766e', '#fbbf24', '#2dd4bf');
    else if (wepTier === 1) drawStaff('#0f766e', '#fbbf24', '#5eead4');
    else drawStaff('#1c1917', '#f59e0b', '#5eead4', true);
  } else {
    drawStaff(p.primary, p.trim, p.glow);
  }

  // Tier 3–5 sleek blade aura edge & floating rune sparks (keeps armor/face crisp)
  if (wepTier >= 3) {
    g.fillStyle = p.glow;
    g.globalAlpha = wepTier === 5 ? 0.24 : wepTier === 4 ? 0.18 : 0.12;
    g.fillRect(-2, -16, 4, 12);
    g.globalAlpha = 1;
    g.fillStyle = p.trim;
    g.fillRect(-2, -2, 5, 2);
  }
  if (wepTier >= 4) {
    g.fillStyle = p.glow;
    g.fillRect(-1, -18, 2, 2);
    g.fillRect(2, -12, 1, 2);
    g.fillRect(-3, -10, 1, 2);
  }
  if (wepTier === 5) {
    g.fillStyle = '#ffffff';
    g.fillRect(0, -15, 1, 2);
    g.fillRect(0, -9, 1, 2);
    g.fillStyle = p.glow;
    g.fillRect(-1, -19, 3, 2);
  }

  g.restore();
}

/**
 * Draw individual iconic WoW Tier 1–5 armor, cape, helm, pauldrons, and weapon
 * pieces accurately fitted to race proportions, cardinal perspective, running
 * stride, and attack pose.
 */
export function drawClassArmorLayers(
  g: CanvasRenderingContext2D,
  classId: string,
  wide: number,
  slots: EquippedArmorSlots,
  stage: ArmorStage,
  fit?: HeroArmorFit
): void {
  const f = fit || buildHeroArmorFit('down', 0, 0, wide);
  const spec = getClassArmorSpec(classId);
  const pal = (tier: SlotTier): ArmorTierPalette =>
    tier === 0 ? spec.t1Palette : getClassTierGear(classId, tier).palette;

  const isBack = f.view === 'up';
  const isSide = f.view === 'side';

  if (stage === 'back') {
    const cloakTier = slots[6] || 0;
    const chestTier = slots[2] || 0;
    // Dedicated cloak slot drives the hero cape; high-tier chest keeps a subtle mantle fallback on back view
    const activeTier = cloakTier > 0 ? cloakTier : (chestTier >= 2 ? chestTier : 0);
    const hasCape =
      cloakTier > 0 ||
      (activeTier > 0 && (isBack || isSide));
    if (!hasCape) return;

    const p = pal(activeTier);
    const capePrimary = cloakTier > 0 ? p.primary : p.secondary;
    const capeInner = cloakTier > 0 ? p.secondary : p.primary;
    const capeTrim = p.trim;
    const sway = f.capeSway;

    if (isBack) {
      const cx = f.torsoX - 1;
      const cw = f.torsoW + 2;
      g.fillStyle = '#0f172a';
      g.fillRect(cx - 1, f.torsoY, cw + 2, cloakTier > 0 ? 16 : 14);
      g.fillStyle = capePrimary;
      g.fillRect(cx, f.torsoY + 1, cw, cloakTier > 0 ? 13 : 11);
      g.fillStyle = capeInner;
      g.fillRect(cx + 2, f.torsoY + 2, Math.max(2, cw - 4), cloakTier > 0 ? 10 : 8);
      g.fillStyle = capePrimary;
      g.fillRect(cx + sway, f.torsoY + 11, cw, cloakTier > 0 ? 5 : 4);
      g.fillStyle = capeTrim;
      g.fillRect(cx + sway, f.torsoY + (cloakTier > 0 ? 15 : 14), cw, 2);
      if (activeTier >= 2 || cloakTier > 0) {
        g.fillStyle = p.glow;
        g.fillRect(19 + Math.round(sway * 0.5), f.torsoY + 3, 2, 9);
      }
      if (activeTier >= 4) {
        g.fillStyle = p.trim;
        g.fillRect(cx + 2, f.torsoY + 2, 1, 11);
        g.fillRect(cx + cw - 3, f.torsoY + 2, 1, 11);
      }
    } else if (isSide) {
      const len = cloakTier > 0 ? 15 : 13;
      g.fillStyle = '#0f172a';
      g.fillRect(f.torsoX - 3 - sway, f.torsoY + 1, 5 + sway, len);
      g.fillStyle = capePrimary;
      g.fillRect(f.torsoX - 2 - sway, f.torsoY + 1, 4 + sway, len - 1);
      g.fillStyle = capeTrim;
      g.fillRect(f.torsoX - 2 - sway, f.torsoY + len - 2, 4 + sway, 2);
      if (activeTier >= 3 || cloakTier >= 2) {
        g.fillStyle = p.glow;
        g.fillRect(f.torsoX - 1 - sway, f.torsoY + 5, 2, 5);
      }
    } else if (cloakTier > 0) {
      // Front-view cloak drapes peek cleanly beside shoulders/torso
      g.fillStyle = '#0f172a';
      g.fillRect(f.torsoX - 3, f.torsoY + 1, 3, 14);
      g.fillRect(f.torsoX + f.torsoW, f.torsoY + 1, 3, 14);
      g.fillStyle = capePrimary;
      g.fillRect(f.torsoX - 2, f.torsoY + 1, 2, 12);
      g.fillRect(f.torsoX + f.torsoW, f.torsoY + 1, 2, 12);
      g.fillStyle = capeTrim;
      g.fillRect(f.torsoX - 2, f.torsoY + 13, 2, 2);
      g.fillRect(f.torsoX + f.torsoW, f.torsoY + 13, 2, 2);
    }
    return;
  }

  if (stage === 'legs') {
    const legTier = slots[3];
    if (legTier === 0) return;
    const p = pal(legTier);
    if (p.robe) {
      if (isSide) {
        const rx = f.torsoX - 1 + f.robeSway * 0.5;
        const rw = f.torsoW + 3;
        g.fillStyle = '#0f172a';
        g.fillRect(rx - 1, f.torsoY + 9, rw + 2, 9);
        g.fillStyle = p.primary;
        g.fillRect(rx, f.torsoY + 9, rw, 8);
        g.fillStyle = p.secondary;
        g.fillRect(rx + 2, f.torsoY + 10, rw - 4, 6);
        g.fillStyle = p.trim;
        g.fillRect(rx, f.torsoY + 15, rw, 2);
        if (legTier >= 4) {
          g.fillStyle = p.glow;
          g.fillRect(rx, f.torsoY + 16, rw, 1);
        }
      } else {
        const rx = f.torsoX - 1 + Math.round(f.robeSway * 0.5);
        const rw = f.torsoW + 2;
        g.fillStyle = '#0f172a';
        g.fillRect(rx - 1, f.torsoY + 9, rw + 2, 9);
        g.fillStyle = p.primary;
        g.fillRect(rx, f.torsoY + 9, rw, 8);
        g.fillStyle = p.secondary;
        g.fillRect(17 + Math.round(f.robeSway * 0.5), f.torsoY + 9, 6, 8);
        g.fillStyle = p.trim;
        g.fillRect(rx, f.torsoY + 9, rw, 1);
        g.fillRect(rx, f.torsoY + 15, rw, 2);
        if (legTier >= 2 && !isBack) {
          g.fillStyle = p.glow;
          g.fillRect(19 + Math.round(f.robeSway * 0.5), f.torsoY + 10, 2, 5);
        }
        if (legTier >= 4) {
          g.fillStyle = p.glow;
          g.fillRect(rx, f.torsoY + 16, rw, 1);
        }
      }
    } else {
      const drawGreave = (x: number, y: number, shade: boolean) => {
        g.fillStyle = shade ? '#0f172a' : p.primary;
        g.fillRect(x, y, f.legW, f.legH);
        if (!shade) {
          g.fillStyle = p.secondary;
          g.fillRect(x + 1, y + 1, f.legW - 2, 3);
          g.fillStyle = p.trim;
          g.fillRect(x, y + f.legH - 3, f.legW, 2);
          if (legTier >= 2 && !isBack) {
            g.fillStyle = p.glow;
            g.fillRect(x + 2, y + 2, 2, 2);
          }
          if (legTier >= 5) {
            g.fillStyle = p.glow;
            g.fillRect(x, y + f.legH - 2, f.legW, 1);
          }
        } else {
          g.fillStyle = p.primary;
          g.globalAlpha = 0.65;
          g.fillRect(x, y, f.legW, f.legH - 1);
          g.globalAlpha = 1;
          g.fillStyle = p.trim;
          g.fillRect(x, y + f.legH - 3, f.legW, 1);
        }
      };
      if (isSide) {
        drawGreave(f.legLX, f.legLY, true);
        drawGreave(f.legRX, f.legRY, false);
      } else {
        drawGreave(f.legLX, f.legLY, false);
        drawGreave(f.legRX, f.legRY, false);
      }
    }
    return;
  }

  if (stage === 'feet') {
    const feetTier = slots[10] || 0;
    if (feetTier === 0) return;
    const p = pal(feetTier);
    const drawSabaton = (x: number, y: number, shade: boolean) => {
      const by = y + f.legH - 4;
      g.fillStyle = '#0f172a';
      g.fillRect(x - 1, by - 1, f.legW + (isSide ? 3 : 2), 6);
      g.fillStyle = shade ? p.secondary : p.primary;
      g.fillRect(x, by, f.legW + (isSide ? 1 : 0), 4);
      g.fillStyle = p.trim;
      g.fillRect(x, by, f.legW, 1);
      g.fillStyle = '#0f172a';
      g.fillRect(x, by + 3, f.legW + (isSide ? 1 : 0), 1);
      if (feetTier >= 3 && !shade) {
        g.fillStyle = p.glow;
        g.fillRect(x + 1, by + 1, 2, 1);
      }
      if (feetTier === 5 && !shade) {
        g.fillStyle = '#ffffff';
        g.fillRect(x + 1, by + 1, 1, 1);
      }
    };
    if (isSide) {
      drawSabaton(f.legLX, f.legLY, true);
      drawSabaton(f.legRX, f.legRY, false);
    } else {
      drawSabaton(f.legLX, f.legLY, false);
      drawSabaton(f.legRX, f.legRY, false);
    }
    return;
  }

  if (stage === 'belt') {
    const beltTier = slots[9] || 0;
    if (beltTier === 0) return;
    const p = pal(beltTier);
    const by = f.torsoY + 6;
    g.fillStyle = '#0f172a';
    g.fillRect(f.torsoX - 1, by, f.torsoW + 2, 4);
    g.fillStyle = p.primary;
    g.fillRect(f.torsoX, by + 1, f.torsoW, 2);
    if (isSide) {
      g.fillStyle = p.trim;
      g.fillRect(f.torsoX + f.torsoW - 4, by, 4, 4);
      g.fillStyle = beltTier >= 2 ? p.glow : p.secondary;
      g.fillRect(f.torsoX + f.torsoW - 3, by + 1, 2, 2);
    } else if (isBack) {
      g.fillStyle = p.trim;
      g.fillRect(17, by, 6, 3);
      if (beltTier >= 3) {
        g.fillStyle = p.glow;
        g.fillRect(19, by + 1, 2, 1);
      }
    } else {
      g.fillStyle = p.trim;
      g.fillRect(17, by, 6, 4);
      g.fillStyle = beltTier >= 2 ? p.glow : p.secondary;
      g.fillRect(18, by + 1, 4, 2);
      if (beltTier === 5) {
        g.fillStyle = '#ffffff';
        g.fillRect(19, by + 1, 2, 1);
      }
    }
    return;
  }

  if (stage === 'neck') {
    const neckTier = slots[5] || 0;
    if (neckTier === 0) return;
    const p = pal(neckTier);
    const ny = f.torsoY;
    if (isBack) {
      g.fillStyle = p.trim;
      g.fillRect(17, ny - 1, 6, 2);
      g.fillStyle = p.glow;
      g.fillRect(19, ny, 2, 1);
    } else if (isSide) {
      g.fillStyle = '#0f172a';
      g.fillRect(f.torsoX + f.torsoW - 6, ny - 1, 6, 3);
      g.fillStyle = p.trim;
      g.fillRect(f.torsoX + f.torsoW - 5, ny, 5, 1);
      g.fillStyle = p.glow;
      g.fillRect(f.torsoX + f.torsoW - 2, ny + 1, 2, 2);
    } else {
      // Sculpted gorget chain + glowing pendant gem
      g.fillStyle = '#0f172a';
      g.fillRect(15, ny - 1, 10, 3);
      g.fillStyle = p.trim;
      g.fillRect(16, ny, 8, 1);
      g.fillStyle = '#0f172a';
      g.fillRect(18, ny + 1, 4, 4);
      g.fillStyle = p.glow;
      g.fillRect(19, ny + 1, 2, 3);
      if (neckTier >= 4) {
        g.fillStyle = '#ffffff';
        g.fillRect(19, ny + 1, 1, 1);
      }
    }
    return;
  }

  if (stage === 'wrist') {
    const wristTier = slots[7] || 0;
    if (wristTier === 0) return;
    const p = pal(wristTier);
    const drawBracer = (ax: number, ay: number) => {
      g.fillStyle = '#0f172a';
      g.fillRect(ax - 1, ay + 3, 5, 3);
      g.fillStyle = p.primary;
      g.fillRect(ax, ay + 4, 3, 2);
      g.fillStyle = wristTier >= 2 ? p.glow : p.trim;
      g.fillRect(ax, ay + 4, 3, 1);
    };
    if (isSide) {
      drawBracer(f.armLX, f.armLY);
    } else {
      drawBracer(f.armLX, f.armLY);
      drawBracer(f.armRX, f.armRY);
    }
    return;
  }

  if (stage === 'hands') {
    const handsTier = slots[8] || 0;
    if (handsTier === 0) return;
    const p = pal(handsTier);
    const drawGauntlet = (ax: number, ay: number) => {
      g.fillStyle = '#0f172a';
      g.fillRect(ax - 1, ay + 5, 5, 4);
      g.fillStyle = p.primary;
      g.fillRect(ax, ay + 5, 3, 3);
      g.fillStyle = p.trim;
      g.fillRect(ax, ay + 5, 3, 1);
      if (handsTier >= 3) {
        g.fillStyle = p.glow;
        g.fillRect(ax + 1, ay + 6, 1, 1);
      }
    };
    if (isSide) {
      drawGauntlet(f.armLX, f.armLY);
    } else {
      drawGauntlet(f.armLX, f.armLY);
      drawGauntlet(f.armRX, f.armRY);
    }
    return;
  }

  if (stage === 'body') {
    const chestTier = slots[2];
    if (chestTier === 0) return;
    const p = pal(chestTier);
    g.fillStyle = p.primary;
    g.fillRect(f.torsoX, f.torsoY, f.torsoW, f.torsoH);
    g.fillStyle = 'rgba(255,255,255,0.16)';
    g.fillRect(f.torsoX + 1, f.torsoY, f.torsoW - 2, 2);

    if (isSide) {
      g.fillStyle = p.secondary;
      g.fillRect(f.torsoX + f.torsoW - 4, f.torsoY + 1, 3, 7);
      g.fillStyle = '#0f172a';
      g.fillRect(f.torsoX, f.torsoY + 7, f.torsoW, 2);
      g.fillStyle = p.trim;
      g.fillRect(f.torsoX + f.torsoW - 4, f.torsoY + 7, 4, 2);
      if (chestTier >= 3) {
        g.fillStyle = p.glow;
        g.fillRect(f.torsoX + f.torsoW - 3, f.torsoY + 3, 2, 2);
      }
    } else if (isBack) {
      // Back cuirass straps & belt
      g.fillStyle = p.secondary;
      g.fillRect(f.torsoX + 2, f.torsoY + 1, f.torsoW - 4, 6);
      g.fillStyle = '#0f172a';
      g.fillRect(f.torsoX, f.torsoY + 7, f.torsoW, 2);
      g.fillStyle = p.trim;
      g.fillRect(17, f.torsoY + 7, 6, 2);
      if (chestTier >= 3) {
        g.fillStyle = p.glow;
        g.fillRect(19, f.torsoY + 3, 2, 3);
      }
    } else {
      g.fillStyle = p.secondary;
      g.fillRect(16, f.torsoY + 1, 8, 7);
      g.fillStyle = '#0f172a';
      g.fillRect(f.torsoX, f.torsoY + 7, f.torsoW, 2);
      g.fillStyle = p.trim;
      g.fillRect(17, f.torsoY + 6, 6, 3);

      if (classId === 'paladin') {
        g.fillStyle = chestTier === 2 ? p.trim : p.glow;
        g.fillRect(19, f.torsoY + 1, 2, 5);
        g.fillRect(17, f.torsoY + 2, 6, 2);
      } else if (classId === 'deathknight' || classId === 'warlock' || classId === 'mage') {
        g.fillStyle = p.glow;
        g.fillRect(18, f.torsoY + 2, 4, 3);
      } else if (chestTier >= 2) {
        g.fillStyle = p.glow;
        g.fillRect(19, f.torsoY + 2, 2, 2);
      }
      if (chestTier >= 3) {
        g.fillStyle = p.glow;
        g.fillRect(f.torsoX + 1, f.torsoY + 5, 3, 2);
        g.fillRect(f.torsoX + f.torsoW - 4, f.torsoY + 5, 3, 2);
      }
      if (chestTier === 5) {
        g.fillStyle = '#ffffff';
        g.fillRect(19, f.torsoY + 2, 2, 2);
      }
    }
    return;
  }

  if (stage === 'weapon') {
    const wepTier = slots[4];
    const p = pal(wepTier);
    drawHeldWeaponShape(g, classId, wepTier, p, f.handX, f.handY, f.view, f.attackPose);

    // Off-hand dual wield blade for T2+ rogue / demonhunter in front/back view
    if ((classId === 'rogue' || classId === 'demonhunter') && wepTier >= 2 && !isSide) {
      g.save();
      g.translate(f.armLX + 1, f.armLY + 5);
      g.scale(-1, 1);
      if (f.attackPose === 1) g.rotate(-0.3);
      if (f.attackPose === 2) g.rotate(0.4);
      g.fillStyle = classId === 'demonhunter' ? '#4ade80' : '#ef4444';
      g.fillRect(-1, -10, 2, 16);
      g.fillStyle = classId === 'demonhunter' ? '#bbf7d0' : '#fef08a';
      g.fillRect(0, -10, 2, 6);
      g.restore();
    }
    return;
  }

  // stage === 'head': Pauldrons (slot 1) + Helm / Hood / Crown (slot 0)
  const shoulderTier = slots[1];
  if (shoulderTier > 0) {
    const p = pal(shoulderTier);
    const drawPauldron = (x: number, y: number, w: number, h: number, spikeDir: -1 | 0 | 1) => {
      g.fillStyle = '#0f172a';
      g.fillRect(x - 1, y - 1, w + 2, h + 2);
      g.fillStyle = p.primary;
      g.fillRect(x, y, w, h);
      g.fillStyle = p.secondary;
      g.fillRect(x + 1, y + 1, Math.max(2, w - 2), Math.max(2, h - 2));
      g.fillStyle = p.trim;
      g.fillRect(x, y, w, 2);

      // Class-specific silhouette flair
      if (['warrior', 'deathknight', 'warlock', 'demonhunter'].includes(classId) || shoulderTier >= 3) {
        g.fillStyle = shoulderTier >= 2 ? p.glow : p.trim;
        const sx = spikeDir < 0 ? x - 2 : spikeDir > 0 ? x + w - 1 : x + Math.floor(w / 2) - 1;
        g.fillRect(sx, y - 3, 3, 4);
      }
      if (['paladin', 'priest', 'evoker'].includes(classId)) {
        g.fillStyle = p.trim;
        g.fillRect(x + (spikeDir < 0 ? -1 : 1), y - 2, w - 1, 2);
        g.fillStyle = p.glow;
        g.fillRect(x + Math.floor(w / 2) - 1, y + 1, 2, 2);
      }
      if (shoulderTier >= 4) {
        g.fillStyle = p.glow;
        g.fillRect(x + (spikeDir < 0 ? -2 : spikeDir > 0 ? w : 1), y - 5, 2, 3);
      }
      if (shoulderTier === 5) {
        g.fillStyle = '#ffffff';
        g.fillRect(x + Math.floor(w / 2), y + 1, 2, 2);
      }
    };

    if (isSide) {
      // Far shoulder peeks behind neck, near shoulder prominent in front
      drawPauldron(f.shRX, f.shRY, 5, 5, -1);
      drawPauldron(f.shLX, f.shLY, 7, 6, 0);
    } else {
      drawPauldron(f.shLX, f.shLY, 6, 6, -1);
      drawPauldron(f.shRX, f.shRY, 6, 6, 1);
    }
  }

  const helmTier = slots[0];
  if (helmTier === 0) return;
  const p = pal(helmTier);
  const hx = f.headX;
  const hy = f.headY;
  const hw = f.headW;
  const hh = f.headH;
  // Clearances for race horns/antlers
  const notch = f.raceHasHorns || f.raceHasAntlers;

  if (isSide) {
    // Side-profile helm/hood/hat accurately hugging head
    g.fillStyle = '#0f172a';
    g.fillRect(hx - 1, hy - 2, hw + 2, 7);
    if (classId === 'mage') {
      g.fillStyle = p.primary;
      g.fillRect(hx - 4, hy + 1, hw + 6, 2);
      g.fillRect(hx - 1, hy - 2, hw, 4);
      g.fillRect(hx + 1, hy - 5, 6, 4);
      g.fillStyle = p.glow;
      g.fillRect(hx + 6, hy - 2, 2, 2);
    } else if (classId === 'monk') {
      g.fillStyle = p.primary;
      g.fillRect(hx - 4, hy + 1, hw + 8, 2);
      g.fillRect(hx + 1, hy - 2, hw - 2, 3);
      g.fillStyle = p.trim;
      g.fillRect(hx + 2, hy, hw - 4, 1);
    } else if (['rogue', 'warlock', 'priest', 'hunter'].includes(classId)) {
      g.fillStyle = p.primary;
      g.fillRect(hx - 2, hy - 2, hw + 2, 5);
      g.fillRect(hx - 2, hy + 2, 5, hh - 2);
      if (classId === 'rogue') {
        g.fillRect(hx + 4, hy + 7, 7, 4);
        g.fillStyle = p.glow;
        g.fillRect(hx + 7, hy + 4, 3, 2);
      } else if (classId === 'warlock') {
        g.fillStyle = helmTier >= 2 ? p.glow : p.trim;
        g.fillRect(hx + 2, hy - 5, 3, 4);
        g.fillStyle = p.glow;
        g.fillRect(hx + 7, hy + 4, 3, 2);
      } else if (classId === 'priest') {
        g.fillStyle = p.trim;
        g.fillRect(hx, hy - 4, hw, 2);
        g.fillStyle = p.glow;
        g.fillRect(hx + 6, hy - 3, 4, 2);
      } else {
        g.fillStyle = p.trim;
        g.fillRect(hx + 4, hy - 4, 4, 3);
      }
    } else if (classId === 'demonhunter') {
      g.fillStyle = p.primary;
      g.fillRect(hx - 1, hy + 3, hw + 2, 4);
      g.fillStyle = p.glow;
      g.fillRect(hx + 6, hy + 4, 4, 2);
      if (!notch) {
        g.fillStyle = p.trim;
        g.fillRect(hx + 3, hy - 5, 3, 5);
      }
    } else if (classId === 'druid') {
      g.fillStyle = p.primary;
      g.fillRect(hx - 1, hy - 1, hw + 2, 4);
      g.fillStyle = helmTier >= 2 ? p.trim : '#b45309';
      g.fillRect(hx + 2, hy - 5, 3, 5);
      g.fillRect(hx + 4, hy - 6, 4, 2);
    } else {
      // Plate helms (warrior / paladin / deathknight / shaman / evoker)
      g.fillStyle = p.primary;
      g.fillRect(hx - 1, hy - 2, hw + 2, 5);
      g.fillRect(hx - 1, hy + 2, 4, hh - 2);
      if (classId === 'paladin' && helmTier >= 2) {
        g.fillRect(hx + 3, hy + 6, 8, 5);
        g.fillStyle = p.trim;
        g.fillRect(hx + 1, hy - 3, hw, 2);
      } else {
        g.fillStyle = p.trim;
        g.fillRect(hx + 3, hy - 4, 5, 3);
      }
      if (!notch && (classId === 'deathknight' || (classId === 'warrior' && helmTier >= 2))) {
        g.fillStyle = p.trim;
        g.fillRect(hx + 2, hy - 6, 3, 5);
      }
      g.fillStyle = p.glow;
      g.fillRect(hx + 7, hy + 4, 3, 2);
    }
    if (helmTier >= 4) {
      g.fillStyle = p.glow;
      g.fillRect(hx + 2, hy - 6, 3, 3);
    }
    if (helmTier === 5) {
      g.fillStyle = '#ffffff';
      g.fillRect(hx + 8, hy + 4, 1, 1);
      g.fillRect(hx + 3, hy - 6, 2, 1);
    }
    return;
  }

  // Front ('down') & Back ('up') helms
  const cx = hx - 1;
  const cw = hw + 2;

  if (classId === 'mage') {
    g.fillStyle = '#0f172a';
    g.fillRect(cx - 3, hy + 1, cw + 6, 4);
    g.fillStyle = p.primary;
    g.fillRect(cx - 2, hy + 2, cw + 4, 2);
    g.fillRect(cx + 2, hy - 2, cw - 4, 4);
    g.fillRect(cx + 4, hy - 4, cw - 8, 3);
    g.fillStyle = p.glow;
    if (!isBack) g.fillRect(19, hy - 1, 2, 3);
    else g.fillStyle = p.trim, g.fillRect(17, hy + 2, 6, 2);
  } else if (classId === 'monk') {
    g.fillStyle = p.primary;
    g.fillRect(cx - 4, hy + 1, cw + 8, 3);
    g.fillRect(cx + 2, hy - 1, cw - 4, 3);
    g.fillStyle = p.trim;
    g.fillRect(16, hy, 8, 2);
  } else if (['warrior', 'paladin', 'deathknight', 'shaman', 'evoker'].includes(classId)) {
    g.fillStyle = '#0f172a';
    g.fillRect(cx - 1, hy - 2, cw + 2, isBack ? hh + 2 : 7);
    g.fillStyle = p.primary;
    g.fillRect(cx, hy - 1, cw, isBack ? hh : 5);
    if (!isBack) {
      g.fillRect(cx, hy + 4, 3, 6);
      g.fillRect(cx + cw - 3, hy + 4, 3, 6);
      if (classId === 'paladin' && helmTier >= 2) {
        g.fillStyle = p.secondary;
        g.fillRect(cx + 1, hy + 7, cw - 2, 4);
        g.fillStyle = p.trim;
        g.fillRect(19, hy, 2, 11);
      }
      g.fillStyle = p.trim;
      g.fillRect(17, hy - 3, 6, 2);
      if (classId === 'warrior') g.fillRect(19, hy + 2, 2, 6);
      if (helmTier >= 2 || classId === 'deathknight' || classId === 'evoker') {
        g.fillStyle = p.glow;
        g.fillRect(16, hy + 4, 3, 2);
        g.fillRect(21, hy + 4, 3, 2);
      }
    } else {
      // Back of plate helm shows nape guard + crest spine
      g.fillStyle = p.secondary;
      g.fillRect(cx + 2, hy + 2, cw - 4, 6);
      g.fillStyle = p.trim;
      g.fillRect(19, hy - 3, 2, 11);
    }
    if (!notch && (classId === 'deathknight' || classId === 'evoker' || (classId === 'warrior' && helmTier >= 2))) {
      g.fillStyle = p.trim;
      g.fillRect(cx - 2, hy - 5, 3, 6);
      g.fillRect(cx + cw - 1, hy - 5, 3, 6);
    }
  } else if (classId === 'rogue' || classId === 'warlock' || classId === 'hunter') {
    g.fillStyle = '#0f172a';
    g.fillRect(cx - 1, hy - 2, cw + 2, isBack ? hh + 2 : 7);
    g.fillStyle = p.primary;
    g.fillRect(cx, hy - 1, cw, isBack ? hh : 5);
    if (!isBack) {
      g.fillRect(cx, hy + 3, 3, 7);
      g.fillRect(cx + cw - 3, hy + 3, 3, 7);
      if (classId === 'rogue') {
        g.fillRect(cx + 1, hy + 7, cw - 2, 4);
        g.fillStyle = p.trim;
        g.fillRect(18, hy + 7, 4, 2);
      }
      if (classId === 'warlock' && !notch) {
        g.fillStyle = helmTier >= 2 ? p.glow : p.secondary;
        g.fillRect(cx - 2, hy - 5, 3, 5);
        g.fillRect(cx + cw - 1, hy - 5, 3, 5);
      }
      g.fillStyle = p.glow;
      g.fillRect(16, hy + 4, 3, 2);
      g.fillRect(21, hy + 4, 3, 2);
    } else {
      g.fillStyle = p.secondary;
      g.fillRect(cx + 2, hy + 2, cw - 4, 6);
      if (classId === 'hunter') {
        g.fillStyle = p.trim;
        g.fillRect(18, hy - 4, 4, 5);
      }
    }
  } else if (classId === 'priest') {
    g.fillStyle = p.primary;
    g.fillRect(cx, hy, cw, 4);
    g.fillStyle = p.trim;
    g.fillRect(cx + 2, hy - 3, cw - 4, 2);
    g.fillStyle = p.glow;
    if (helmTier >= 2) {
      g.fillRect(cx - 1, hy - 2, 2, 4);
      g.fillRect(cx + cw - 1, hy - 2, 2, 4);
      g.fillRect(16, hy - 4, 8, 1);
    } else {
      g.fillRect(18, hy - 1, 4, 2);
    }
  } else if (classId === 'druid') {
    g.fillStyle = p.primary;
    g.fillRect(cx + 1, hy, cw - 2, 4);
    if (!notch) {
      g.fillStyle = helmTier >= 2 ? p.trim : '#b45309';
      g.fillRect(cx - 2, hy - 5, 3, 6);
      g.fillRect(cx + cw - 1, hy - 5, 3, 6);
      g.fillRect(cx - 5, hy - 4, 3, 2);
      g.fillRect(cx + cw + 2, hy - 4, 3, 2);
    }
    if (helmTier >= 2) {
      g.fillStyle = p.glow;
      g.fillRect(17, hy - 1, 6, 2);
    }
  } else if (classId === 'demonhunter') {
    g.fillStyle = p.primary;
    g.fillRect(cx, hy + 3, cw, 4);
    if (!isBack) {
      g.fillStyle = p.glow;
      g.fillRect(16, hy + 4, 3, 2);
      g.fillRect(21, hy + 4, 3, 2);
    }
    if (!notch) {
      g.fillStyle = helmTier >= 2 ? p.glow : p.trim;
      g.fillRect(cx - 2, hy - 5, 3, 6);
      g.fillRect(cx + cw - 1, hy - 5, 3, 6);
    }
  }

  // Tier 3–5 radiant crests & crowns
  if (helmTier >= 3) {
    g.fillStyle = p.trim;
    g.fillRect(17, hy - 4, 6, 2);
  }
  if (helmTier >= 4) {
    g.fillStyle = p.glow;
    g.fillRect(cx - 1, hy - 3, 2, 4);
    g.fillRect(cx + cw - 1, hy - 3, 2, 4);
  }
  if (helmTier === 5) {
    g.fillStyle = p.glow;
    g.fillRect(18, hy - 5, 4, 2);
    g.fillStyle = '#ffffff';
    g.fillRect(19, hy - 5, 2, 1);
    if (!isBack) {
      g.fillRect(16, hy + 4, 1, 1);
      g.fillRect(23, hy + 4, 1, 1);
    }
  }
}

