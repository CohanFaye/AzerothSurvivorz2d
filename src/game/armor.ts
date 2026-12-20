export type TierNumber = 1 | 2 | 3 | 4 | 5;
export type SlotTier = 0 | TierNumber;
// [Helm, Shoulders, Chest, Legs, Weapon]
export type EquippedArmorSlots = [SlotTier, SlotTier, SlotTier, SlotTier, SlotTier];

export const ARMOR_TIERS: readonly TierNumber[] = [1, 2, 3, 4, 5] as const;

export const ARMOR_TIER_PRICES: Record<TierNumber, number> = {
  1: 300,
  2: 600,
  3: 900,
  4: 1200,
  5: 1500,
};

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
  pieces: [string, string, string, string, string];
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

export function getClassTierGear(classId: string, tier: TierNumber): TierGearEntry {
  const spec = getClassArmorSpec(classId);
  switch (tier) {
    case 1:
      return { name: spec.t1Name, pieces: spec.t1Pieces, palette: spec.t1Palette };
    case 2:
      return { name: spec.t2Name, pieces: spec.t2Pieces, palette: spec.t2Palette };
    case 3:
      return { name: spec.t3Name, pieces: spec.t3Pieces, palette: spec.t3Palette };
    case 4:
      return { name: spec.t4Name, pieces: spec.t4Pieces, palette: spec.t4Palette };
    case 5:
      return { name: spec.t5Name, pieces: spec.t5Pieces, palette: spec.t5Palette };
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

  return [resolveSlot(0), resolveSlot(1), resolveSlot(2), resolveSlot(3), resolveSlot(4)];
}

export function getArmorSlotsKey(slots: EquippedArmorSlots): string {
  return `${slots[0]}${slots[1]}${slots[2]}${slots[3]}${slots[4]}`;
}

/**
 * Draw individual iconic WoW Tier 1 / Tier 2 armor and weapon pieces directly onto
 * the 32x32 hero canvas. Each slot (0 Helm, 1 Pauldrons, 2 Chest, 3 Legs, 4 Weapon)
 * renders independently so players visually see every worn piece.
 */
export function drawClassArmorLayers(
  g: CanvasRenderingContext2D,
  classId: string,
  wide: number,
  slots: EquippedArmorSlots,
  stage: 'body' | 'head' | 'weapon'
): void {
  const spec = getClassArmorSpec(classId);
  const pal = (tier: SlotTier): ArmorTierPalette =>
    tier === 0 ? spec.t1Palette : getClassTierGear(classId, tier).palette;

  if (stage === 'body') {
    const legTier = slots[3];
    if (legTier > 0) {
      const p = pal(legTier);
      if (p.robe) {
        g.fillStyle = p.primary;
        g.fillRect(8 - wide, 21, 16 + wide * 2, 8);
        g.fillStyle = p.secondary;
        g.fillRect(12, 21, 8, 8);
        g.fillStyle = p.trim;
        g.fillRect(8 - wide, 21, 16 + wide * 2, 1);
        g.fillRect(8 - wide, 27, 16 + wide * 2, 2);
        if (legTier >= 2) {
          g.fillStyle = p.glow;
          g.fillRect(15, 22, 2, 5);
        }
        if (legTier >= 3) {
          g.fillStyle = p.trim;
          g.fillRect(12, 23, 2, 4);
          g.fillRect(18, 23, 2, 4);
        }
        if (legTier >= 4) {
          g.fillStyle = p.glow;
          g.fillRect(8 - wide, 28, 16 + wide * 2, 1);
        }
      } else {
        g.fillStyle = p.primary;
        g.fillRect(9 - wide, 21, 6, 8);
        g.fillRect(17 + wide, 21, 6, 8);
        g.fillStyle = p.secondary;
        g.fillRect(10 - wide, 22, 4, 4);
        g.fillRect(18 + wide, 22, 4, 4);
        g.fillStyle = p.trim;
        g.fillRect(9 - wide, 26, 6, 2);
        g.fillRect(17 + wide, 26, 6, 2);
        if (legTier >= 2) {
          g.fillStyle = p.glow;
          g.fillRect(11 - wide, 23, 2, 2);
          g.fillRect(19 + wide, 23, 2, 2);
        }
        if (legTier >= 3) {
          g.fillStyle = p.trim;
          g.fillRect(9 - wide, 21, 6, 1);
          g.fillRect(17 + wide, 21, 6, 1);
        }
        if (legTier >= 5) {
          g.fillStyle = p.glow;
          g.fillRect(9 - wide, 27, 6, 1);
          g.fillRect(17 + wide, 27, 6, 1);
        }
      }
    }

    const chestTier = slots[2];
    if (chestTier > 0) {
      const p = pal(chestTier);
      g.fillStyle = p.primary;
      g.fillRect(8 - wide, 14, 16 + wide * 2, 9);
      g.fillStyle = 'rgba(255,255,255,0.16)';
      g.fillRect(9 - wide, 14, 14 + wide * 2, 2);
      g.fillStyle = p.secondary;
      g.fillRect(12, 14, 8, 8);
      g.fillStyle = '#0f172a';
      g.fillRect(8 - wide, 20, 16 + wide * 2, 2);
      g.fillStyle = p.trim;
      g.fillRect(13, 19, 6, 3);
      if (classId === 'paladin') {
        g.fillStyle = chestTier === 2 ? p.trim : p.glow;
        g.fillRect(15, 14, 2, 6);
        g.fillRect(13, 16, 6, 2);
      } else if (classId === 'deathknight' || classId === 'warlock' || classId === 'mage') {
        g.fillStyle = p.glow;
        g.fillRect(14, 15, 4, 3);
      } else if (classId === 'warrior' && chestTier === 2) {
        g.fillStyle = p.trim;
        g.fillRect(9 - wide, 16, 3, 2);
        g.fillRect(20 + wide, 16, 3, 2);
        g.fillStyle = p.glow;
        g.fillRect(15, 15, 2, 3);
      } else if (chestTier === 2) {
        g.fillStyle = p.glow;
        g.fillRect(15, 15, 2, 2);
      }
      if (chestTier >= 2) {
        g.fillStyle = p.trim;
        g.fillRect(10 - wide, 14, 12 + wide * 2, 1);
      }
      if (chestTier >= 3) {
        g.fillStyle = p.glow;
        g.fillRect(9 - wide, 18, 3, 2);
        g.fillRect(20 + wide, 18, 3, 2);
      }
      if (chestTier >= 4) {
        g.fillStyle = p.trim;
        g.fillRect(11 - wide, 15, 10 + wide * 2, 1);
        g.fillStyle = p.glow;
        g.fillRect(14, 19, 4, 2);
      }
      if (chestTier === 5) {
        g.fillStyle = p.glow;
        g.fillRect(14, 14, 4, 5);
        g.fillStyle = '#ffffff';
        g.fillRect(15, 15, 2, 2);
      }
    }
    return;
  }

  if (stage === 'weapon') {
    const wepTier = slots[4];
    if (wepTier === 0) return;
    const p = pal(wepTier);

    if (classId === 'warrior') {
      if (wepTier === 1) {
        // Arcanite Reaper: iconic blue-steel crescent greataxe
        g.fillStyle = '#475569';
        g.fillRect(25, 10, 2, 19);
        g.fillStyle = '#38bdf8';
        g.fillRect(24, 5, 7, 9);
        g.fillStyle = '#e0f2fe';
        g.fillRect(29, 6, 2, 7);
        g.fillStyle = '#fbbf24';
        g.fillRect(25, 9, 3, 2);
      } else {
        // Ashkandi: colossal crimson-gold dragon-winged greatsword
        g.fillStyle = '#7f1d1d';
        g.fillRect(26, 2, 3, 21);
        g.fillStyle = '#f87171';
        g.fillRect(27, 2, 1, 18);
        g.fillStyle = '#f5d07a';
        g.fillRect(23, 20, 9, 2);
        g.fillRect(22, 18, 2, 2);
        g.fillRect(30, 18, 2, 2);
        g.fillStyle = '#451a03';
        g.fillRect(26, 22, 3, 6);
        g.fillStyle = '#fde047';
        g.fillRect(26, 27, 3, 2);
      }
    } else if (classId === 'paladin') {
      if (wepTier === 1) {
        // Quel'Serrar: luminous silver-gold runeblade
        g.fillStyle = '#e2e8f0';
        g.fillRect(26, 3, 3, 19);
        g.fillStyle = '#38bdf8';
        g.fillRect(27, 4, 1, 16);
        g.fillStyle = '#fde047';
        g.fillRect(23, 20, 9, 2);
        g.fillStyle = '#92400e';
        g.fillRect(26, 22, 3, 6);
      } else {
        // Sulfuras, Hand of Ragnaros: legendary blazing magma hammer
        g.fillStyle = '#78350f';
        g.fillRect(26, 12, 2, 17);
        g.fillStyle = '#b91c1c';
        g.fillRect(21, 5, 11, 8);
        g.fillStyle = '#f59e0b';
        g.fillRect(22, 6, 9, 6);
        g.fillStyle = '#fef08a';
        g.fillRect(24, 7, 5, 4);
        g.fillStyle = '#f97316';
        g.fillRect(21, 3, 2, 2);
        g.fillRect(30, 3, 2, 2);
      }
    } else if (classId === 'deathknight') {
      if (wepTier === 1) {
        // Slayer of the Lifeless: dark frost-blue runeblade
        g.fillStyle = '#1e293b';
        g.fillRect(25, 3, 4, 19);
        g.fillStyle = '#38bdf8';
        g.fillRect(26, 4, 2, 16);
        g.fillStyle = '#94a3b8';
        g.fillRect(23, 21, 8, 2);
        g.fillRect(26, 23, 2, 6);
      } else {
        // Shadowmourne: jagged glowing soulfire axe
        g.fillStyle = '#1e293b';
        g.fillRect(26, 9, 2, 20);
        g.fillStyle = '#334155';
        g.fillRect(22, 4, 10, 9);
        g.fillStyle = '#7dd3fc';
        g.fillRect(23, 5, 2, 7);
        g.fillRect(29, 5, 2, 7);
        g.fillStyle = '#e0f2fe';
        g.fillRect(25, 6, 4, 5);
        g.fillStyle = '#c084fc';
        g.fillRect(26, 7, 2, 3);
      }
    } else if (classId === 'demonhunter') {
      if (wepTier === 1) {
        // Warglaive of Azzinoth: curved emerald fel-blade
        g.fillStyle = '#166534';
        g.fillRect(25, 4, 3, 23);
        g.fillStyle = '#4ade80';
        g.fillRect(27, 4, 4, 7);
        g.fillRect(27, 19, 4, 7);
        g.fillStyle = '#bbf7d0';
        g.fillRect(29, 5, 2, 5);
        g.fillRect(29, 20, 2, 5);
      } else {
        // Twin Blades of Azzinoth: dual neon-green blazing warglaives
        g.fillStyle = '#4ade80';
        g.fillRect(26, 3, 4, 24);
        g.fillRect(2, 5, 3, 21);
        g.fillStyle = '#bbf7d0';
        g.fillRect(28, 3, 3, 7);
        g.fillRect(28, 19, 3, 7);
        g.fillRect(1, 5, 2, 6);
        g.fillRect(1, 18, 2, 6);
        g.fillStyle = '#a855f7';
        g.fillRect(25, 14, 3, 3);
        g.fillRect(2, 14, 3, 3);
      }
    } else if (classId === 'rogue') {
      if (wepTier === 1) {
        // Core Hound Tooth: fiery serrated crimson fang dagger
        g.fillStyle = '#991b1b';
        g.fillRect(26, 11, 3, 12);
        g.fillStyle = '#fb923c';
        g.fillRect(27, 11, 2, 10);
        g.fillStyle = '#fde047';
        g.fillRect(24, 21, 6, 2);
        g.fillStyle = '#1f2937';
        g.fillRect(26, 23, 2, 4);
      } else {
        // Perdition's Blade: molten obsidian & blazing magma assassin blades (dual)
        g.fillStyle = '#171717';
        g.fillRect(26, 9, 3, 14);
        g.fillStyle = '#ef4444';
        g.fillRect(27, 9, 3, 11);
        g.fillStyle = '#fef08a';
        g.fillRect(28, 10, 2, 8);
        g.fillStyle = '#f97316';
        g.fillRect(24, 21, 7, 2);
        // Off-hand blade
        g.fillStyle = '#ef4444';
        g.fillRect(2, 13, 2, 10);
        g.fillStyle = '#fef08a';
        g.fillRect(2, 13, 1, 8);
      }
    } else if (classId === 'monk') {
      if (wepTier === 1) {
        // Ranseur of the Red Crane: emerald-gold polearm
        g.fillStyle = '#b45309';
        g.fillRect(26, 7, 2, 22);
        g.fillStyle = '#10b981';
        g.fillRect(24, 2, 6, 7);
        g.fillStyle = '#fbbf24';
        g.fillRect(25, 7, 4, 2);
        g.fillStyle = '#f87171';
        g.fillRect(29, 8, 2, 4);
      } else {
        // Fu Zan, Companion: ornate golden-jade glowing brewmaster staff
        g.fillStyle = '#d97706';
        g.fillRect(26, 6, 2, 23);
        g.fillStyle = '#fde68a';
        g.fillRect(23, 3, 7, 5);
        g.fillStyle = '#00ff98';
        g.fillRect(25, 4, 3, 3);
        g.fillStyle = '#f59e0b';
        g.fillRect(22, 6, 3, 3);
      }
    } else if (classId === 'druid') {
      if (wepTier === 1) {
        // Staff of Dominance: gnarled oak with glowing emerald orb
        g.fillStyle = '#78350f';
        g.fillRect(26, 7, 2, 22);
        g.fillStyle = '#65a30d';
        g.fillRect(23, 3, 8, 6);
        g.fillStyle = '#bef264';
        g.fillRect(25, 4, 4, 4);
      } else {
        // Scythe of Elune: glowing moonlit crescent scythe
        g.fillStyle = '#14532d';
        g.fillRect(26, 6, 2, 23);
        g.fillStyle = '#fde68a';
        g.fillRect(21, 2, 10, 4);
        g.fillRect(20, 5, 4, 4);
        g.fillStyle = '#7dd3fc';
        g.fillRect(24, 4, 5, 3);
      }
    } else if (classId === 'hunter') {
      if (wepTier === 1) {
        // Rhok'delar: living emerald leaf-entwined longbow
        g.strokeStyle = '#65a30d';
        g.lineWidth = 2.6;
        g.beginPath();
        g.arc(25, 17, 8, -1.35, 1.35);
        g.stroke();
        g.fillStyle = '#bef264';
        g.fillRect(26, 8, 3, 3);
        g.fillRect(26, 23, 3, 3);
        g.strokeStyle = '#fef9c3';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(26, 9);
        g.lineTo(26, 25);
        g.stroke();
      } else {
        // Ashjre'thul: royal purple & gold dragon-wing bow
        g.strokeStyle = '#6d28d9';
        g.lineWidth = 3;
        g.beginPath();
        g.arc(24, 17, 8.5, -1.38, 1.38);
        g.stroke();
        g.fillStyle = '#f5d07a';
        g.fillRect(24, 6, 5, 3);
        g.fillRect(24, 25, 5, 3);
        g.fillStyle = '#c084fc';
        g.fillRect(29, 15, 3, 4);
        g.strokeStyle = '#fde047';
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(25, 8);
        g.lineTo(25, 26);
        g.stroke();
      }
    } else if (classId === 'mage') {
      if (wepTier === 1) {
        // Azuresong Mageblade: radiant sapphire-silver blade
        g.fillStyle = '#60a5fa';
        g.fillRect(26, 4, 2, 18);
        g.fillStyle = '#e0f2fe';
        g.fillRect(27, 4, 1, 14);
        g.fillStyle = '#fde68a';
        g.fillRect(23, 21, 8, 2);
        g.fillStyle = '#1e3a8a';
        g.fillRect(26, 23, 2, 5);
      } else {
        // Staff of the Shadow Flame: violet-cyan blazing dragonstaff
        g.fillStyle = '#3b0764';
        g.fillRect(26, 8, 2, 21);
        g.fillStyle = '#c084fc';
        g.fillRect(23, 3, 8, 6);
        g.fillStyle = '#7dd3fc';
        g.fillRect(25, 2, 4, 4);
        g.fillStyle = '#e0f2fe';
        g.fillRect(26, 3, 2, 2);
      }
    } else if (classId === 'warlock') {
      if (wepTier === 1) {
        // Soul Harvester: cursed violet-emerald scythe
        g.fillStyle = '#312e81';
        g.fillRect(26, 6, 2, 23);
        g.fillStyle = '#4ade80';
        g.fillRect(21, 3, 10, 4);
        g.fillRect(20, 6, 3, 4);
      } else {
        // Zhar'doom, Greatstaff: demon-eyed fel-green spire
        g.fillStyle = '#1e1b4b';
        g.fillRect(26, 7, 2, 22);
        g.fillStyle = '#991b1b';
        g.fillRect(22, 2, 10, 7);
        g.fillStyle = '#22c55e';
        g.fillRect(24, 3, 6, 5);
        g.fillStyle = '#bbf7d0';
        g.fillRect(26, 4, 2, 3);
      }
    } else if (classId === 'priest') {
      if (wepTier === 1) {
        // Staff of Hale Magefire: radiant white-gold spire
        g.fillStyle = '#e2e8f0';
        g.fillRect(26, 7, 2, 22);
        g.fillStyle = '#fbbf24';
        g.fillRect(23, 3, 8, 6);
        g.fillStyle = '#fef9c3';
        g.fillRect(25, 4, 4, 4);
      } else {
        // Benediction: iconic golden winged-cross staff
        g.fillStyle = '#f8fafc';
        g.fillRect(26, 6, 2, 23);
        g.fillStyle = '#f5d07a';
        g.fillRect(21, 4, 11, 3);
        g.fillRect(25, 1, 3, 8);
        g.fillStyle = '#7dd3fc';
        g.fillRect(26, 4, 2, 3);
        g.fillStyle = '#ffffff';
        g.fillRect(20, 2, 2, 3);
        g.fillRect(30, 2, 2, 3);
      }
    } else if (classId === 'shaman') {
      if (wepTier === 1) {
        // Aurastone Hammer: molten-amber volcanic mace
        g.fillStyle = '#78350f';
        g.fillRect(26, 11, 2, 18);
        g.fillStyle = '#7c2d12';
        g.fillRect(22, 6, 9, 6);
        g.fillStyle = '#facc15';
        g.fillRect(24, 7, 5, 4);
      } else {
        // Hammer of the Twisting Nether: lightning-storm mace
        g.fillStyle = '#1e3a8a';
        g.fillRect(26, 11, 2, 18);
        g.fillStyle = '#0369a1';
        g.fillRect(21, 5, 11, 7);
        g.fillStyle = '#38bdf8';
        g.fillRect(23, 6, 7, 5);
        g.fillStyle = '#e0f2fe';
        g.fillRect(25, 4, 3, 2);
        g.fillRect(25, 12, 3, 2);
      }
    } else if (classId === 'evoker') {
      if (wepTier === 1) {
        // Kharnalex: emerald-bronze dragon spire
        g.fillStyle = '#0f766e';
        g.fillRect(26, 7, 2, 22);
        g.fillStyle = '#fbbf24';
        g.fillRect(23, 3, 8, 6);
        g.fillStyle = '#2dd4bf';
        g.fillRect(25, 2, 4, 5);
      } else {
        // Neltharax, Aspect Spire: obsidian & blazing teal-gold aspect staff
        g.fillStyle = '#1c1917';
        g.fillRect(26, 7, 2, 22);
        g.fillStyle = '#f59e0b';
        g.fillRect(22, 4, 10, 4);
        g.fillStyle = '#5eead4';
        g.fillRect(24, 1, 6, 6);
        g.fillStyle = '#fef9c3';
        g.fillRect(26, 2, 2, 3);
      }
    } else {
      g.fillStyle = p.primary;
      g.fillRect(26, 8, 2, 20);
      g.fillStyle = p.glow;
      g.fillRect(24, 4, 6, 6);
    }

    // Tier 3–5 escalating weapon glow & runic silhouette accents
    if (wepTier >= 3) {
      g.fillStyle = p.glow;
      g.globalAlpha = wepTier === 5 ? 0.55 : wepTier === 4 ? 0.38 : 0.25;
      g.fillRect(23, 2, 7, 16);
      g.globalAlpha = 1;
      g.fillStyle = p.trim;
      g.fillRect(24, 20, 7, 2);
    }
    if (wepTier >= 4) {
      g.fillStyle = p.glow;
      g.fillRect(25, 1, 3, 3);
      g.fillRect(29, 7, 2, 2);
      g.fillRect(22, 9, 2, 2);
    }
    if (wepTier === 5) {
      g.fillStyle = '#ffffff';
      g.fillRect(26, 2, 2, 2);
      g.fillRect(26, 8, 2, 2);
      g.fillStyle = p.glow;
      g.fillRect(24, 0, 5, 2);
      g.fillRect(29, 4, 2, 5);
    }
    return;
  }

  // Stage === 'head': Slot 1 (Pauldrons) & Slot 0 (Helm / Crown)
  const shoulderTier = slots[1];
  if (shoulderTier > 0) {
    const p = pal(shoulderTier);
    g.fillStyle = p.primary;
    g.fillRect(3 - wide, 11, 7, 6);
    g.fillRect(22 + wide, 11, 7, 6);
    g.fillStyle = p.secondary;
    g.fillRect(4 - wide, 12, 5, 4);
    g.fillRect(23 + wide, 12, 5, 4);
    g.fillStyle = p.trim;
    g.fillRect(3 - wide, 11, 7, 2);
    g.fillRect(22 + wide, 11, 7, 2);

    if (classId === 'warrior') {
      g.fillStyle = p.trim;
      g.fillRect(1 - wide, 9, 4, 4);
      g.fillRect(27 + wide, 9, 4, 4);
      if (shoulderTier === 2) {
        g.fillStyle = p.primary;
        g.fillRect(0, 6, 3, 6);
        g.fillRect(29, 6, 3, 6);
        g.fillStyle = p.glow;
        g.fillRect(1, 7, 2, 4);
        g.fillRect(29, 7, 2, 4);
      }
    } else if (classId === 'paladin') {
      if (shoulderTier === 1) {
        g.fillStyle = p.primary;
        g.fillRect(2 - wide, 8, 6, 4);
        g.fillRect(24 + wide, 8, 6, 4);
        g.fillStyle = p.glow;
        g.fillRect(4 - wide, 9, 2, 2);
        g.fillRect(26 + wide, 9, 2, 2);
      } else {
        g.fillStyle = p.trim;
        g.fillRect(1, 6, 4, 6);
        g.fillRect(27, 6, 4, 6);
        g.fillStyle = p.secondary;
        g.fillRect(3, 8, 4, 4);
        g.fillRect(25, 8, 4, 4);
        g.fillStyle = p.glow;
        g.fillRect(1, 6, 2, 3);
        g.fillRect(29, 6, 2, 3);
      }
    } else if (classId === 'deathknight') {
      g.fillStyle = p.trim;
      g.fillRect(2 - wide, 7, 2, 5);
      g.fillRect(28 + wide, 7, 2, 5);
      g.fillStyle = p.glow;
      g.fillRect(4 - wide, 12, 2, 2);
      g.fillRect(26 + wide, 12, 2, 2);
      if (shoulderTier === 2) {
        g.fillStyle = p.glow;
        g.fillRect(0, 6, 3, 2);
        g.fillRect(29, 6, 3, 2);
      }
    } else if (classId === 'demonhunter') {
      g.fillStyle = p.glow;
      g.fillRect(1, 7, 3, 5);
      g.fillRect(28, 7, 3, 5);
      if (shoulderTier === 2) {
        g.fillRect(0, 5, 2, 4);
        g.fillRect(30, 5, 2, 4);
      }
    } else if (classId === 'rogue') {
      g.fillStyle = shoulderTier === 2 ? p.trim : p.secondary;
      g.fillRect(2 - wide, 8, 2, 4);
      g.fillRect(5 - wide, 9, 2, 3);
      g.fillRect(25 + wide, 9, 2, 3);
      g.fillRect(28 + wide, 8, 2, 4);
      if (shoulderTier === 2) {
        g.fillStyle = p.glow;
        g.fillRect(3 - wide, 13, 3, 2);
        g.fillRect(26 + wide, 13, 3, 2);
      }
    } else if (classId === 'monk') {
      g.fillStyle = p.glow;
      g.fillRect(3 - wide, 7, 3, 3);
      g.fillRect(26 + wide, 7, 3, 3);
    } else if (classId === 'druid') {
      g.fillStyle = p.trim;
      g.fillRect(1 - wide, 8, 5, 3);
      g.fillRect(26 + wide, 8, 5, 3);
      if (shoulderTier === 2) {
        g.fillStyle = p.glow;
        g.fillRect(0, 6, 4, 3);
        g.fillRect(28, 6, 4, 3);
      }
    } else if (classId === 'hunter') {
      g.fillStyle = p.trim;
      g.fillRect(1 - wide, 7, 3, 5);
      g.fillRect(28 + wide, 7, 3, 5);
      if (shoulderTier === 2) {
        g.fillStyle = p.glow;
        g.fillRect(2 - wide, 12, 3, 2);
        g.fillRect(27 + wide, 12, 3, 2);
      }
    } else if (classId === 'mage') {
      g.fillStyle = p.glow;
      g.fillRect(2 - wide, 6, 3, 4);
      g.fillRect(27 + wide, 6, 3, 4);
      if (shoulderTier === 2) {
        g.fillStyle = p.trim;
        g.fillRect(1, 5, 2, 2);
        g.fillRect(29, 5, 2, 2);
      }
    } else if (classId === 'warlock') {
      g.fillStyle = p.glow;
      g.fillRect(2 - wide, 7, 4, 4);
      g.fillRect(26 + wide, 7, 4, 4);
      if (shoulderTier === 2) {
        g.fillStyle = p.secondary;
        g.fillRect(1, 5, 2, 4);
        g.fillRect(29, 5, 2, 4);
      }
    } else if (classId === 'priest') {
      g.fillStyle = p.trim;
      g.fillRect(1, 6, 4, 5);
      g.fillRect(27, 6, 4, 5);
      g.fillStyle = p.glow;
      g.fillRect(0, 5, 2, 3);
      g.fillRect(30, 5, 2, 3);
    } else if (classId === 'shaman') {
      g.fillStyle = p.glow;
      g.fillRect(2 - wide, 6, 3, 5);
      g.fillRect(27 + wide, 6, 3, 5);
      if (shoulderTier === 2) {
        g.fillStyle = '#e0f2fe';
        g.fillRect(3 - wide, 4, 2, 3);
        g.fillRect(27 + wide, 4, 2, 3);
      }
    } else if (classId === 'evoker') {
      g.fillStyle = p.trim;
      g.fillRect(1, 7, 4, 5);
      g.fillRect(27, 7, 4, 5);
      g.fillStyle = p.glow;
      g.fillRect(0, 6, 3, 3);
      g.fillRect(29, 6, 3, 3);
    }

    // Tier 3–5 escalating pauldron spikes, trim & aura gems
    if (shoulderTier >= 3) {
      g.fillStyle = p.glow;
      g.fillRect(1 - wide, 8, 3, 2);
      g.fillRect(28 + wide, 8, 3, 2);
    }
    if (shoulderTier >= 4) {
      g.fillStyle = p.trim;
      g.fillRect(0, 6, 3, 5);
      g.fillRect(29, 6, 3, 5);
      g.fillStyle = p.glow;
      g.fillRect(0, 4, 2, 3);
      g.fillRect(30, 4, 2, 3);
    }
    if (shoulderTier === 5) {
      g.fillStyle = '#ffffff';
      g.fillRect(2, 10, 2, 2);
      g.fillRect(28, 10, 2, 2);
      g.fillStyle = p.glow;
      g.fillRect(0, 2, 2, 3);
      g.fillRect(30, 2, 2, 3);
    }
  }

  const helmTier = slots[0];
  if (helmTier > 0) {
    const p = pal(helmTier);
    if (classId === 'warrior') {
      g.fillStyle = p.primary;
      g.fillRect(8, 2, 16, 6);
      g.fillRect(8, 7, 4, 8);
      g.fillRect(20, 7, 4, 8);
      g.fillStyle = p.trim;
      g.fillRect(14, 1, 4, 3);
      g.fillRect(11, 6, 10, 2);
      g.fillRect(14, 8, 4, 6);
      if (helmTier === 2) {
        g.fillStyle = p.trim;
        g.fillRect(5, 0, 3, 5);
        g.fillRect(24, 0, 3, 5);
        g.fillRect(6, 4, 3, 2);
        g.fillRect(23, 4, 3, 2);
        g.fillStyle = p.glow;
        g.fillRect(11, 8, 3, 2);
        g.fillRect(18, 8, 3, 2);
      }
    } else if (classId === 'paladin') {
      if (helmTier === 1) {
        g.fillStyle = p.primary;
        g.fillRect(8, 2, 16, 6);
        g.fillRect(8, 7, 3, 7);
        g.fillRect(21, 7, 3, 7);
        g.fillStyle = p.glow;
        g.fillRect(11, 0, 10, 2);
      } else {
        g.fillStyle = p.primary;
        g.fillRect(8, 2, 16, 13);
        g.fillStyle = p.secondary;
        g.fillRect(9, 3, 14, 3);
        g.fillRect(9, 11, 14, 4);
        g.fillStyle = p.trim;
        g.fillRect(10, 1, 12, 2);
        g.fillRect(15, 3, 2, 12);
        g.fillStyle = p.glow;
        g.fillRect(11, 8, 3, 2);
        g.fillRect(18, 8, 3, 2);
      }
    } else if (classId === 'deathknight') {
      g.fillStyle = p.primary;
      g.fillRect(8, 2, 16, 7);
      g.fillRect(8, 8, 3, 7);
      g.fillRect(21, 8, 3, 7);
      g.fillStyle = p.trim;
      g.fillRect(6, 0, 2, 6);
      g.fillRect(24, 0, 2, 6);
      g.fillStyle = p.glow;
      g.fillRect(11, 8, 3, 2);
      g.fillRect(18, 8, 3, 2);
      if (helmTier === 2) {
        g.fillRect(14, 1, 4, 2);
      }
    } else if (classId === 'rogue') {
      g.fillStyle = p.primary;
      g.fillRect(8, 2, 16, 6);
      g.fillRect(8, 6, 3, 9);
      g.fillRect(21, 6, 3, 9);
      g.fillRect(10, 11, 12, 4);
      g.fillStyle = p.secondary;
      g.fillRect(9, 2, 14, 2);
      if (helmTier === 2) {
        g.fillStyle = p.trim;
        g.fillRect(14, 11, 4, 2);
      }
      g.fillStyle = p.glow;
      g.fillRect(11, 8, 3, 2);
      g.fillRect(18, 8, 3, 2);
    } else if (classId === 'druid') {
      g.fillStyle = p.primary;
      g.fillRect(9, 3, 14, 4);
      g.fillStyle = helmTier === 2 ? p.trim : '#b45309';
      g.fillRect(6, 0, 3, 6);
      g.fillRect(23, 0, 3, 6);
      g.fillRect(3, 1, 3, 2);
      g.fillRect(26, 1, 3, 2);
      if (helmTier === 2) {
        g.fillStyle = p.glow;
        g.fillRect(13, 2, 6, 2);
      }
    } else if (classId === 'mage') {
      g.fillStyle = p.primary;
      g.fillRect(6, 4, 20, 3);
      g.fillRect(10, 1, 12, 4);
      g.fillRect(13, 0, 6, 2);
      g.fillStyle = p.glow;
      g.fillRect(15, 2, 2, 3);
      if (helmTier === 2) {
        g.fillStyle = p.trim;
        g.fillRect(6, 2, 2, 4);
        g.fillRect(24, 2, 2, 4);
      }
    } else if (classId === 'warlock') {
      g.fillStyle = p.primary;
      g.fillRect(8, 2, 16, 6);
      g.fillRect(8, 7, 3, 8);
      g.fillRect(21, 7, 3, 8);
      g.fillStyle = helmTier === 2 ? p.glow : p.secondary;
      g.fillRect(6, 0, 3, 5);
      g.fillRect(23, 0, 3, 5);
      g.fillStyle = p.glow;
      g.fillRect(11, 8, 3, 2);
      g.fillRect(18, 8, 3, 2);
    } else if (classId === 'priest') {
      g.fillStyle = p.primary;
      g.fillRect(8, 3, 16, 4);
      g.fillStyle = p.trim;
      g.fillRect(10, 0, 12, 2);
      g.fillStyle = p.glow;
      if (helmTier === 2) {
        g.fillRect(7, 1, 2, 4);
        g.fillRect(23, 1, 2, 4);
        g.fillRect(13, 0, 6, 1);
      } else {
        g.fillRect(14, 2, 4, 2);
      }
    } else if (classId === 'hunter') {
      g.fillStyle = p.primary;
      g.fillRect(8, 2, 16, 5);
      g.fillRect(8, 6, 3, 7);
      g.fillRect(21, 6, 3, 7);
      g.fillStyle = p.trim;
      g.fillRect(14, 0, 4, 4);
      if (helmTier === 2) {
        g.fillStyle = p.glow;
        g.fillRect(7, 1, 3, 3);
        g.fillRect(22, 1, 3, 3);
      }
    } else if (classId === 'monk') {
      g.fillStyle = p.primary;
      g.fillRect(5, 3, 22, 3);
      g.fillRect(10, 1, 12, 3);
      g.fillStyle = p.trim;
      g.fillRect(13, 2, 6, 2);
      if (helmTier === 2) {
        g.fillStyle = p.glow;
        g.fillRect(15, 0, 2, 2);
      }
    } else if (classId === 'demonhunter') {
      g.fillStyle = p.primary;
      g.fillRect(8, 7, 16, 4);
      g.fillStyle = p.glow;
      g.fillRect(11, 8, 3, 2);
      g.fillRect(18, 8, 3, 2);
      g.fillStyle = helmTier === 2 ? p.glow : p.trim;
      g.fillRect(6, 0, 3, 6);
      g.fillRect(23, 0, 3, 6);
    } else if (classId === 'shaman') {
      g.fillStyle = p.primary;
      g.fillRect(8, 2, 16, 6);
      g.fillStyle = p.glow;
      g.fillRect(14, 0, 4, 4);
      g.fillRect(6, 1, 3, 4);
      g.fillRect(23, 1, 3, 4);
    } else if (classId === 'evoker') {
      g.fillStyle = p.primary;
      g.fillRect(9, 2, 14, 5);
      g.fillStyle = p.trim;
      g.fillRect(6, 0, 3, 5);
      g.fillRect(23, 0, 3, 5);
      g.fillStyle = p.glow;
      g.fillRect(14, 0, 4, 4);
    }

    // Tier 3–5 escalating helm crowns, glowing visors & radiant crests
    if (helmTier >= 3) {
      g.fillStyle = p.glow;
      g.fillRect(11, 8, 3, 2);
      g.fillRect(18, 8, 3, 2);
      g.fillStyle = p.trim;
      g.fillRect(13, 0, 6, 2);
    }
    if (helmTier >= 4) {
      g.fillStyle = p.glow;
      g.fillRect(6, 0, 2, 4);
      g.fillRect(24, 0, 2, 4);
      g.fillStyle = p.trim;
      g.fillRect(10, 1, 12, 1);
    }
    if (helmTier === 5) {
      g.fillStyle = p.glow;
      g.fillRect(14, 0, 4, 2);
      g.fillStyle = '#ffffff';
      g.fillRect(15, 0, 2, 1);
      g.fillRect(11, 8, 1, 1);
      g.fillRect(20, 8, 1, 1);
    }
  }
}
