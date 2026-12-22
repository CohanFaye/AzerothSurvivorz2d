import {
  ClassDef,
  CoreUpgradeDef,
  RaceDef,
  SpellWithClass,
  ZoneDef,
  ZoneTheme,
} from './types';

export const META_KEY = 'azeroth_survivors_meta_v2';

// 13 World of Warcraft Classes (each with 5 real WoW-inspired abilities)
export const WOW_CLASSES: ClassDef[] = [
  {
    id: 'warrior', name: 'Warrior', icon: '⚔️', role: 'Melee / Tank', color: '#c8a070', hp: 78, weapon: 'axe',
    spells: [
      { id: 'war_slam', name: 'Heroic Strike', kind: 'cleave', cd: 1.05, dmg: 26, range: 92, arc: 1.5, color: '#c8a070' },
      { id: 'war_stormbolt', name: 'Storm Bolt', kind: 'proj', cd: 2.3, dmg: 46, speed: 520, color: '#e0be92' },
      { id: 'war_ww', name: 'Whirlwind', kind: 'nova', cd: 3.8, dmg: 36, radius: 120, color: '#d4ab79' },
      { id: 'war_shock', name: 'Shockwave', kind: 'beam', cd: 4.5, dmg: 52, range: 230, width: 46, color: '#9c6f44' },
      { id: 'war_bladestorm', name: 'Bladestorm', kind: 'aoe', cd: 6.5, dmg: 22, radius: 135, dur: 2.2, color: '#c8a070' },
    ],
  },
  {
    id: 'paladin', name: 'Paladin', icon: '🛡️', role: 'Melee / Holy', color: '#facc15', hp: 75, weapon: 'hammer',
    spells: [
      { id: 'pal_cs', name: 'Crusader Strike', kind: 'cleave', cd: 1.15, dmg: 25, range: 90, arc: 1.4, color: '#facc15' },
      { id: 'pal_cons', name: 'Consecration', kind: 'aoe', cd: 4.2, dmg: 20, radius: 125, dur: 3.0, color: '#fde047' },
      { id: 'pal_hotr', name: 'Hammer of Wrath', kind: 'proj', cd: 2.2, dmg: 42, speed: 460, color: '#fef08a' },
      { id: 'pal_divstorm', name: 'Divine Storm', kind: 'nova', cd: 4.0, dmg: 44, radius: 130, color: '#facc15' },
      { id: 'pal_avshield', name: "Avenger's Shield", kind: 'beam', cd: 5.0, dmg: 55, range: 270, width: 34, color: '#fef9c3' },
    ],
  },
  {
    id: 'deathknight', name: 'Unholy Paladin', icon: '💀', role: 'Melee / Frost', color: '#ff1e42', hp: 80, weapon: 'runeblade',
    spells: [
      { id: 'dk_oblit', name: 'Obliterate', kind: 'cleave', cd: 1.2, dmg: 30, range: 96, arc: 1.5, color: '#38bdf8' },
      { id: 'dk_dnd', name: 'Death & Decay', kind: 'aoe', cd: 4.5, dmg: 24, radius: 135, dur: 3.2, color: '#39ff14' },
      { id: 'dk_coil', name: 'Death Coil', kind: 'proj', cd: 2.1, dmg: 40, speed: 430, color: '#ff1e42' },
      { id: 'dk_howling', name: 'Howling Blast', kind: 'nova', cd: 3.8, dmg: 38, radius: 135, color: '#38bdf8' },
      { id: 'dk_breath', name: 'Frostwyrm Breath', kind: 'beam', cd: 5.4, dmg: 60, range: 280, width: 52, color: '#39ff14' },
    ],
  },
  {
    id: 'demonhunter', name: 'Demon Fighter', icon: '🦇', role: 'Melee / Fel', color: '#7c3aed', hp: 71, weapon: 'warglaive',
    spells: [
      { id: 'dh_chaos', name: 'Chaos Strike', kind: 'cleave', cd: 0.95, dmg: 28, range: 95, arc: 1.6, color: '#c026d3' },
      { id: 'dh_felrush', name: 'Fel Rush', kind: 'beam', cd: 2.6, dmg: 50, range: 255, width: 48, color: '#7c3aed' },
      { id: 'dh_imm', name: 'Immolation Aura', kind: 'aoe', cd: 4.0, dmg: 23, radius: 118, dur: 3.0, color: '#a855f7' },
      { id: 'dh_eyebeam', name: 'Eye Beam', kind: 'beam', cd: 4.8, dmg: 68, range: 300, width: 44, color: '#e879f9' },
      { id: 'dh_glaive', name: 'Glaive Tempest', kind: 'nova', cd: 4.2, dmg: 46, radius: 140, color: '#6d28d9' },
    ],
  },
  {
    id: 'rogue', name: 'Rogue', icon: '🗡️', role: 'Melee / Burst', color: '#b91c1c', hp: 63, weapon: 'dagger',
    spells: [
      { id: 'rog_sin', name: 'Sinister Strike', kind: 'cleave', cd: 0.85, dmg: 26, range: 88, arc: 1.3, color: '#dc2626' },
      { id: 'rog_shadow', name: 'Shadowstrike', kind: 'cleave', cd: 2.6, dmg: 54, range: 145, arc: 1.45, color: '#991b1b' },
      { id: 'rog_fok', name: 'Fan of Knives', kind: 'nova', cd: 3.4, dmg: 35, radius: 125, color: '#b91c1c' },
      { id: 'rog_pistol', name: 'Between the Eyes', kind: 'proj', cd: 2.0, dmg: 44, speed: 560, color: '#ef4444' },
      { id: 'rog_blade', name: 'Blade Flurry', kind: 'aoe', cd: 5.5, dmg: 26, radius: 115, dur: 2.6, color: '#dc2626' },
    ],
  },
  {
    id: 'monk', name: 'Monk', icon: '🥋', role: 'Melee / Chi', color: '#2dd4bf', hp: 69, weapon: 'staff',
    spells: [
      { id: 'monk_tiger', name: 'Tiger Palm', kind: 'cleave', cd: 0.9, dmg: 25, range: 90, arc: 1.4, color: '#2dd4bf' },
      { id: 'monk_roll', name: 'Chi Torpedo', kind: 'proj', cd: 2.5, dmg: 48, speed: 520, color: '#5eead4' },
      { id: 'monk_crane', name: 'Spinning Crane Kick', kind: 'nova', cd: 3.2, dmg: 37, radius: 128, color: '#14b8a6' },
      { id: 'monk_fists', name: 'Fists of Fury', kind: 'beam', cd: 4.4, dmg: 62, range: 210, width: 54, color: '#99f6e4' },
      { id: 'monk_jade', name: 'Jade Lightning', kind: 'aoe', cd: 5.2, dmg: 24, radius: 122, dur: 2.8, color: '#2dd4bf' },
    ],
  },
  {
    id: 'druid', name: 'Nature Mage', icon: '🌿', role: 'Hybrid / Nature', color: '#f97316', hp: 70, weapon: 'staff',
    spells: [
      { id: 'dru_swipe', name: 'Thrash & Swipe', kind: 'nova', cd: 2.3, dmg: 32, radius: 118, color: '#f97316' },
      { id: 'dru_moon', name: 'Moonfire', kind: 'proj', cd: 1.2, dmg: 26, speed: 460, color: '#22c55e' },
      { id: 'dru_starfall', name: 'Starfall', kind: 'aoe', cd: 4.8, dmg: 25, radius: 150, dur: 3.2, color: '#22c55e' },
      { id: 'dru_feral', name: 'Feral Lunge', kind: 'nova', cd: 3.1, dmg: 47, radius: 132, color: '#fb923c' },
      { id: 'dru_sun', name: 'Solar Beam', kind: 'beam', cd: 5.0, dmg: 58, range: 290, width: 42, color: '#f97316' },
    ],
  },
  {
    id: 'hunter', name: 'Hunter', icon: '🏹', role: 'Ranged / Phys', color: '#22c55e', hp: 64, weapon: 'bow',
    spells: [
      { id: 'hun_cobra', name: 'Cobra Shot', kind: 'proj', cd: 0.95, dmg: 26, speed: 520, color: '#22c55e' },
      { id: 'hun_multi', name: 'Multi-Shot', kind: 'beam', cd: 2.7, dmg: 42, range: 290, width: 58, color: '#4ade80' },
      { id: 'hun_volley', name: 'Volley', kind: 'aoe', cd: 4.6, dmg: 25, radius: 135, dur: 2.8, color: '#16a34a' },
      { id: 'hun_trap', name: 'Explosive Trap', kind: 'nova', cd: 4.2, dmg: 46, radius: 125, color: '#22c55e' },
      { id: 'hun_aimed', name: 'Aimed Shot', kind: 'proj', cd: 3.2, dmg: 64, speed: 650, color: '#86efac' },
    ],
  },
  {
    id: 'mage', name: 'Mage', icon: '🔮', role: 'Ranged / Arcane', color: '#a855f7', hp: 56, weapon: 'staff',
    spells: [
      { id: 'mag_bolt', name: 'Fireball', kind: 'proj', cd: 0.95, dmg: 28, speed: 460, color: '#a855f7' },
      { id: 'mag_orb', name: 'Frozen Orb', kind: 'nova', cd: 3.6, dmg: 38, radius: 135, color: '#c084fc' },
      { id: 'mag_bliz', name: 'Blizzard', kind: 'aoe', cd: 4.8, dmg: 26, radius: 145, dur: 3.2, color: '#e879f9' },
      { id: 'mag_ray', name: 'Arcane Barrage', kind: 'beam', cd: 3.4, dmg: 52, range: 310, width: 38, color: '#f0abfc' },
      { id: 'mag_meteor', name: 'Meteor', kind: 'aoe', cd: 6.5, dmg: 52, radius: 125, dur: 1.8, color: '#a855f7' },
    ],
  },
  {
    id: 'warlock', name: 'Necromancer', icon: '🔥', role: 'Ranged / Fel', color: '#7e22ce', hp: 61, weapon: 'staff',
    spells: [
      { id: 'lock_sb', name: 'Shadow Bolt', kind: 'proj', cd: 1.0, dmg: 29, speed: 450, color: '#7e22ce' },
      { id: 'lock_seed', name: 'Seed of Corruption', kind: 'nova', cd: 3.7, dmg: 42, radius: 132, color: '#9333ea' },
      { id: 'lock_rain', name: 'Rain of Fire', kind: 'aoe', cd: 4.6, dmg: 27, radius: 142, dur: 3.1, color: '#6b21a8' },
      { id: 'lock_drain', name: 'Drain Soul', kind: 'beam', cd: 4.2, dmg: 56, range: 295, width: 36, color: '#c084fc' },
      { id: 'lock_chaos', name: 'Chaos Bolt', kind: 'proj', cd: 3.4, dmg: 70, speed: 540, color: '#9333ea' },
    ],
  },
  {
    id: 'priest', name: 'Priest', icon: '✨', role: 'Ranged / Holy', color: '#f8fafc', hp: 58, weapon: 'staff',
    spells: [
      { id: 'pri_smite', name: 'Smite', kind: 'proj', cd: 1.0, dmg: 26, speed: 470, color: '#ffffff' },
      { id: 'pri_nova', name: 'Holy Nova', kind: 'nova', cd: 3.3, dmg: 37, radius: 130, color: '#f8fafc' },
      { id: 'pri_pain', name: 'Shadow Word: Pain', kind: 'aoe', cd: 4.5, dmg: 25, radius: 130, dur: 3.0, color: '#e2e8f0' },
      { id: 'pri_mind', name: 'Mind Flay', kind: 'beam', cd: 3.9, dmg: 54, range: 295, width: 34, color: '#ffffff' },
      { id: 'pri_halo', name: 'Divine Star', kind: 'proj', cd: 2.8, dmg: 48, speed: 430, color: '#f1f5f9' },
    ],
  },
  {
    id: 'shaman', name: 'Shaman', icon: '⚡', role: 'Hybrid / Storm', color: '#1d4ed8', hp: 67, weapon: 'hammer',
    spells: [
      { id: 'sha_chain', name: 'Lightning Bolt', kind: 'proj', cd: 0.98, dmg: 28, speed: 510, color: '#1d4ed8' },
      { id: 'sha_lava', name: 'Lava Burst', kind: 'proj', cd: 2.5, dmg: 52, speed: 470, color: '#2563eb' },
      { id: 'sha_storm', name: 'Stormstrike', kind: 'cleave', cd: 1.4, dmg: 32, range: 94, arc: 1.5, color: '#1d4ed8' },
      { id: 'sha_eq', name: 'Earthquake', kind: 'aoe', cd: 4.9, dmg: 26, radius: 145, dur: 3.1, color: '#1e40af' },
      { id: 'sha_nova', name: 'Thunderstorm', kind: 'nova', cd: 4.3, dmg: 45, radius: 138, color: '#3b82f6' },
    ],
  },
  {
    id: 'evoker', name: 'Enoker Magi', icon: '🐉', role: 'Mid / Draconic', color: '#090b10', hp: 66, weapon: 'staff',
    spells: [
      { id: 'evo_living', name: 'Living Flame', kind: 'proj', cd: 1.0, dmg: 29, speed: 490, color: '#00f5ff' },
      { id: 'evo_dis', name: 'Disintegrate', kind: 'beam', cd: 4.0, dmg: 64, range: 300, width: 42, color: '#090b10' },
      { id: 'evo_fire', name: 'Fire Breath', kind: 'cleave', cd: 2.4, dmg: 46, range: 165, arc: 1.35, color: '#00f5ff' },
      { id: 'evo_deep', name: 'Deep Breath', kind: 'beam', cd: 4.8, dmg: 68, range: 310, width: 58, color: '#090b10' },
      { id: 'evo_eternity', name: 'Eternity Surge', kind: 'nova', cd: 4.4, dmg: 44, radius: 136, color: '#00f5ff' },
    ],
  },
];

// 27 World of Warcraft & Skyborne Races with canonical height scales
export const WOW_RACES: RaceDef[] = [
  { id: 'human', name: 'Human', faction: 'Alliance', icon: '👑', bonus: '+5% XP', scale: 1.00, skin: '#f1c29b', hair: '#5c3a21' },
  { id: 'dwarf', name: 'Dwarf', faction: 'Alliance', icon: '⛏️', bonus: '+4 Armor', scale: 0.78, skin: '#e8b38c', hair: '#7c2d12', beard: true },
  { id: 'nightelf', name: 'Moon Elf', faction: 'Alliance', icon: '🌙', bonus: '+6% Move', scale: 1.22, skin: '#9b87d6', hair: '#3b82f6', ears: 'long' },
  { id: 'gnome', name: 'Gnome', faction: 'Alliance', icon: '⚙️', bonus: '+8% CDR', scale: 0.56, skin: '#f5c7a8', hair: '#38bdf8', ears: 'long' },
  { id: 'draenei', name: "Grey'Nye", faction: 'Alliance', icon: '💎', bonus: '+18 HP', scale: 1.28, skin: '#60a5fa', hair: '#93c5fd', horns: true, tail: true },
  { id: 'worgen', name: 'Warewolf', faction: 'Alliance', icon: '🐺', bonus: '+8% DMG', scale: 1.18, skin: '#57534e', hair: '#292524', snout: true },
  { id: 'voidelf', name: 'Spacial Elf', faction: 'Alliance', icon: '🌌', bonus: '+7% Area', scale: 1.04, skin: '#4c1d95', hair: '#a855f7', ears: 'long' },
  { id: 'lightforged', name: "Light'Nye", faction: 'Alliance', icon: '☀️', bonus: '+22 HP', scale: 1.28, skin: '#e2e8f0', hair: '#fde047', horns: true },
  { id: 'darkiron', name: 'Dark Dwarf', faction: 'Alliance', icon: '🔥', bonus: '+6 Armor', scale: 0.78, skin: '#451a03', hair: '#fb923c', beard: true },
  { id: 'kultiran', name: 'Giant', faction: 'Alliance', icon: '⚓', bonus: '+28 HP', scale: 1.24, skin: '#eab38b', hair: '#475569', wide: true },
  { id: 'mechagnome', name: 'Mecha', faction: 'Alliance', icon: '🤖', bonus: '+10% CDR', scale: 0.56, skin: '#94a3b8', hair: '#f59e0b', cyber: true },
  { id: 'orc', name: 'Ogre', faction: 'Horde', icon: '🪓', bonus: '+10% DMG', scale: 1.16, skin: '#4d7c0f', hair: '#1c1917', tusks: true, wide: true },
  { id: 'undead', name: 'Undead', faction: 'Horde', icon: '🦴', bonus: '+1.2 Regen', scale: 1.00, skin: '#9ca3af', hair: '#334155', bone: true },
  { id: 'tauren', name: 'Minotaur', faction: 'Horde', icon: '🐂', bonus: '+32 HP', scale: 1.38, skin: '#854d0e', hair: '#451a03', horns: true, snout: true, wide: true },
  { id: 'troll', name: 'Troll', faction: 'Horde', icon: '🪶', bonus: '+7% Move', scale: 1.24, skin: '#2dd4bf', hair: '#ef4444', tusks: true, ears: 'long' },
  { id: 'bloodelf', name: 'Light Elf', faction: 'Horde', icon: '☀️', bonus: '+7% CDR', scale: 1.03, skin: '#f3c6a5', hair: '#ef4444', ears: 'long' },
  { id: 'goblin', name: 'Goblin', faction: 'Horde', icon: '💣', bonus: '+15% Gold', scale: 0.62, skin: '#65a30d', hair: '#f97316', ears: 'long' },
  { id: 'nightborne', name: 'Star Elf', faction: 'Horde', icon: '🍇', bonus: '+8% Area', scale: 1.22, skin: '#6b21a8', hair: '#e879f9', ears: 'long' },
  { id: 'highmountain', name: 'Mountain Giant', faction: 'Horde', icon: '🦌', bonus: '+34 HP', scale: 1.40, skin: '#713f12', hair: '#292524', antlers: true, snout: true, wide: true },
  { id: 'maghar', name: 'Red Ogre', faction: 'Horde', icon: '🏜️', bonus: '+9% DMG', scale: 1.16, skin: '#9a3412', hair: '#1c1917', tusks: true, wide: true },
  { id: 'zandalari', name: 'Zula Troll', faction: 'Horde', icon: '🦖', bonus: '+10% DMG', scale: 1.32, skin: '#0f766e', hair: '#f59e0b', tusks: true, ears: 'long' },
  { id: 'vulpera', name: 'Rat', faction: 'Horde', icon: '🦊', bonus: '+12% Gold', scale: 0.62, skin: '#ea580c', hair: '#fef3c7', snout: true, tail: true },
  { id: 'pandaren', name: 'Panda', faction: 'Neutral', icon: '🐼', bonus: '+24 HP', scale: 1.18, skin: '#e2e8f0', hair: '#0f172a', wide: true },
  { id: 'dracthyr', name: 'Dragon', faction: 'Neutral', icon: '🐲', bonus: '+10% Area', scale: 1.26, skin: '#0d9488', hair: '#f59e0b', wings: true, horns: true },
  { id: 'earthen', name: 'Crystal Dwarf', faction: 'Neutral', icon: '🪨', bonus: '+26 HP', scale: 1.14, skin: '#64748b', hair: '#38bdf8', beard: true, wide: true },
  { id: 'haranir', name: 'Troll Hybrid', faction: 'Neutral', icon: '🌺', bonus: '+8% Move', scale: 1.12, skin: '#7e22ce', hair: '#ec4899', quills: true },
  { id: 'skyelf', name: 'Sky Elf', faction: 'Skyborne', icon: '🪽', bonus: '+9% Move', scale: 1.10, skin: '#e0f2fe', hair: '#fef08a', ears: 'long', wings: true, wingStyle: 'feathered' },
];

// 23 Revamped Zones (exact user-specified order & renamed titles, WoW-designed palettes)
export const WOW_ZONES: ZoneDef[] = [
  { id: 'elwynn', name: 'Forest of Elvym', continent: 'Eastern Kingdoms', boss: 'Hogger', ground: '#3f7d3a', groundAlt: '#356c31', road: '#b89463', tree: '#1f5c28', vig: 'rgba(10,24,14,0.38)', npcs: ['Kobold Vermin', 'Defias Thug', 'Young Wolf', 'Forest Spider', 'River Murloc'] },
  { id: 'durotar', name: "Tar'Duro", continent: 'Kalimdor', boss: 'Gazlowe Warlord', ground: '#b86b35', groundAlt: '#a35b2a', road: '#d49a6a', tree: '#7c5328', vig: 'rgba(60,22,8,0.38)', npcs: ['Razormane Quilboar', 'Dune Scorpid', 'Kul Tiras Marine', 'Saltwater Crocolisk', 'Thunder Lizard'] },
  { id: 'westfall', name: 'EastFall', continent: 'Eastern Kingdoms', boss: 'Edwin VanCleef', ground: '#a68346', groundAlt: '#947239', road: '#c9a96e', tree: '#6d7a36', vig: 'rgba(46,28,10,0.36)', npcs: ['Defias Pillager', 'Harvest Golem', 'Dust Devil', 'Gnoll Brute', 'Fleshripper'] },
  { id: 'barrens', name: 'The Desolate Barrens', continent: 'Kalimdor', boss: 'Mankrik Nemesis', ground: '#b98f45', groundAlt: '#a47c38', road: '#d1b277', tree: '#786632', vig: 'rgba(56,38,12,0.36)', npcs: ['Centaur Marauder', 'Bristleback Boar', 'Savannah Lion', 'Harpy Scout', 'Kolkar Raider'] },
  { id: 'duskwood', name: 'Wood of Dusk', continent: 'Eastern Kingdoms', boss: "Mor'Ladim", ground: '#2a3d33', groundAlt: '#213128', road: '#5d534a', tree: '#15241d', vig: 'rgba(6,10,22,0.56)', npcs: ['Plague Spreader', 'Skeletal Fiend', 'Nightbane Wolf', 'Ghoul Stalker', 'Darkened Treant'] },
  { id: 'ashenvale', name: 'Vale of Ashen', continent: 'Kalimdor', boss: 'Grommash Shade', ground: '#2f6e52', groundAlt: '#255a42', road: '#8c7a6b', tree: '#144438', vig: 'rgba(10,22,40,0.42)', npcs: ['Warsong Outrider', 'Ancient Treant', 'Satyr Trickster', 'Shadow Wisp', 'Furbolg Shaman'] },
  { id: 'stranglethorn', name: "Vale of Choking'Thorns", continent: 'Eastern Kingdoms', boss: 'Hakkar Avatar', ground: '#2f7a44', groundAlt: '#256738', road: '#b7975a', tree: '#14532d', vig: 'rgba(6,34,20,0.40)', npcs: ['Bloodscalp Troll', 'Jungle Raptor', 'Panther Stalker', 'Kurzen Merc', 'Naga Tidecaller'] },
  { id: 'searing', name: 'Burning Gorge', continent: 'Eastern Kingdoms', boss: 'Ragnaros Echo', ground: '#4a251d', groundAlt: '#3b1c15', road: '#78350f', tree: '#29120d', vig: 'rgba(78,14,6,0.50)', npcs: ['Dark Iron Slag', 'Magma Elemental', 'Twilight Cultist', 'Cinder Drake', 'Forge Construct'] },
  { id: 'tanaris', name: "Ris'Tana", continent: 'Kalimdor', boss: 'Sandfury Pharaoh', ground: '#d6b267', groundAlt: '#c29d53', road: '#e6cb8e', tree: '#8a7942', vig: 'rgba(88,60,16,0.32)', npcs: ['Dunemaul Ogre', 'Silithid Swarmer', 'Wastewander Bandit', 'Roc Scavenger', 'Sand Elemental'] },
  { id: 'silithus', name: 'Salathos', continent: 'Kalimdor', boss: "C'Thun Fragment", ground: '#9c7844', groundAlt: '#876536', road: '#6e5232', tree: '#4a3520', vig: 'rgba(46,14,42,0.48)', npcs: ['Hive Drone', 'Twilight Zealot', 'Colossus Hatchling', 'Qiraji Wasp', 'Void Stalker'] },
  { id: 'deepholm', name: 'The Maelstrom Depths', continent: 'Cataclysm', boss: 'Therazane Fury', ground: '#475569', groundAlt: '#334155', road: '#64748b', tree: '#0f172a', vig: 'rgba(12,18,38,0.50)', npcs: ['Stone Trogg', 'Quartz Elemental', 'Twilight Geomancer', 'Deep Drake', 'Crystal Golem'] },
  { id: 'icecrown', name: 'Crown of Ice', continent: 'Northrend', boss: 'The Lich King', ground: '#6d8294', groundAlt: '#586b7a', road: '#3f4c59', tree: '#283440', vig: 'rgba(8,14,34,0.58)', npcs: ['Vrykul Reaver', 'Geist Ravager', 'Bone Golem', 'Sanctum Cultist', 'Frost Wyrmling'] },
  { id: 'jadeforest', name: 'Green Gem Forest', continent: 'Pandaria', boss: 'Sha of Doubt', ground: '#348c62', groundAlt: '#287450', road: '#c2a878', tree: '#14533a', vig: 'rgba(8,42,32,0.36)', npcs: ['Hozen Raider', 'Jinyu Tidecaller', 'Saurok Stalker', 'Sprite Darter', 'Pandaren Spirit'] },
  { id: 'kunlai', name: "Summit of Lai 'Kun", continent: 'Pandaria', boss: 'Nalak Stormlord', ground: '#cfe3ed', groundAlt: '#b4d0de', road: '#8c9ba5', tree: '#2d5a4c', vig: 'rgba(18,34,54,0.40)', npcs: ['Yaungol Berserker', 'Grummle Miner', 'Yeti Crusher', 'Zandalari Scout', 'Mogu Sentinel'] },
  { id: 'suramar', name: "Amar'Sur", continent: 'Broken Isles', boss: "Gul'dan Remnant", ground: '#4c3a69', groundAlt: '#3b2c54', road: '#9d8bb8', tree: '#6d28d9', vig: 'rgba(24,10,48,0.48)', npcs: ['Nightborne Wraith', 'Felborne Brute', 'Mana Wyrm', 'Duskwatch Guard', 'Arcane Construct'] },
  { id: 'zuldazar', name: "Dazar'Zula", continent: 'Zandalar', boss: 'King Rastakhan', ground: '#3b8252', groundAlt: '#2c6940', road: '#c7a45c', tree: '#14532d', vig: 'rgba(12,36,20,0.36)', npcs: ['Blood Troll', 'Direhorn', 'Sethrak Viper', 'Zandalari Brute', 'Loa Stalker'] },
  { id: 'outlands', name: "Dan'Gul's Portal", continent: 'Outland', boss: 'Magtheridon', ground: '#8f3322', groundAlt: '#702418', road: '#a65032', tree: '#4f1810', vig: 'rgba(72,12,8,0.52)', npcs: ['Fel Orc Grunt', 'Hellboar', 'Bonechewer Brute', 'Felhound', 'Infernal Shard'] },
  { id: 'oribos', name: "Bos'Orii", continent: 'Shadowlands', boss: "The Arbiter's Echo", ground: '#4c576b', groundAlt: '#3d4657', road: '#9aa7b8', tree: '#1e293b', vig: 'rgba(14,22,44,0.50)', npcs: ['Broker Enforcer', 'Anima Construct', 'Attendant Warden', 'Soul Weaver', 'Waystone Sentinel'] },
  { id: 'bastion', name: "Bastion's Keep", continent: 'Shadowlands', boss: 'Devos, Paragon', ground: '#c4b878', groundAlt: '#a89c60', road: '#e2e8f0', tree: '#5b829e', vig: 'rgba(30,52,78,0.30)', npcs: ['Forsworn Centurion', 'Steward Construct', 'Cloudrunner', 'Ascended Herald', 'Kyrian Praetor'] },
  { id: 'maldraxxus', name: "Draxx'mal", continent: 'Shadowlands', boss: 'Margrave Krexus', ground: '#3e5435', groundAlt: '#304229', road: '#6e735c', tree: '#1c2b18', vig: 'rgba(12,26,10,0.54)', npcs: ['Plagueborn Brute', 'Boneweaver', 'Necrolord Guard', 'Blighted Hound', 'Flesh Abomination'] },
  { id: 'ardenweald', name: 'Wealding Arden', continent: 'Shadowlands', boss: "Mueh'zala Shade", ground: '#24416b', groundAlt: '#1b3254', road: '#5878a3', tree: '#0f2847', vig: 'rgba(8,18,46,0.50)', npcs: ['Drust Spriggan', 'Boggart Stalker', 'Wildseed Moth', 'Gorm Ravager', 'Sylvar Warden'] },
  { id: 'revendreth', name: "Vampire's Lair", continent: 'Shadowlands', boss: 'Sire Denathrius', ground: '#4a353a', groundAlt: '#38262b', road: '#785a60', tree: '#261419', vig: 'rgba(42,8,16,0.56)', npcs: ['Venthyr Aristocrat', 'Stoneborn Gargoyle', 'Dredger Brute', 'Sinfall Hound', 'Sanguine Inquisitor'] },
  { id: 'themaw', name: 'The Mavv', continent: 'Shadowlands', boss: 'The Jailer', ground: '#2e3036', groundAlt: '#222429', road: '#524943', tree: '#141518', vig: 'rgba(6,8,14,0.68)', npcs: ['Mawsworn Guard', 'Soulseeker Hound', 'Stygian Shade', 'Tormented Spirit', 'Oathbreaker Colossus'] },
];

// 23 Matching Dungeons (1-to-1 with every zone above, unlocked strictly on linked zone clear)
export const WOW_DUNGEONS: ZoneDef[] = [
  { id: 'dungeon_fargodeep', name: 'Mines of Fargodepths', continent: 'Eastern Kingdoms', boss: 'Goldtooth', ground: '#3d342d', groundAlt: '#2f2721', road: '#6b5847', tree: '#5c4b3c', vig: 'rgba(8,6,4,0.62)', isDungeon: true, requiredZoneId: 'elwynn', npcs: ['Kobold Miner', 'Kobold Tunneler', 'Deep Spider', 'Mine Geomancer', 'Candle Sniffer'] },
  { id: 'dungeon_ragefire', name: 'Chasm of Fire', continent: 'Kalimdor', boss: 'Taragaman the Hungerer', ground: '#4a2117', groundAlt: '#381810', road: '#7a341e', tree: '#260f0b', vig: 'rgba(62,12,6,0.64)', isDungeon: true, requiredZoneId: 'durotar', npcs: ['Ragefire Trogg', 'Searing Blade Cultist', 'Lava Guard', 'Molten Felhound', 'Dark Shaman'] },
  { id: 'dungeon_deadmines', name: 'The Deepmines', continent: 'Eastern Kingdoms', boss: 'Mr. Smite', ground: '#363b42', groundAlt: '#2a2e34', road: '#6b5a45', tree: '#475569', vig: 'rgba(6,10,16,0.64)', isDungeon: true, requiredZoneId: 'westfall', npcs: ['Defias Striker', 'Goblin Woodcarver', 'Ironclad Overseer', 'Deckhand Pillager', 'Sneed Shredder'] },
  { id: 'dungeon_wailing', name: 'Screaming Caverns', continent: 'Kalimdor', boss: 'Mutanus the Devourer', ground: '#2d4732', groundAlt: '#213626', road: '#5c6b53', tree: '#183320', vig: 'rgba(6,24,14,0.62)', isDungeon: true, requiredZoneId: 'barrens', npcs: ['Druid of the Fang', 'Deviate Ravager', 'Evolving Ectoplasm', 'Nightmare Shambler', 'Deviate Viper'] },
  { id: 'dungeon_twilight_grove', name: 'Grove of Twilight', continent: 'Eastern Kingdoms', boss: 'Emeriss', ground: '#1f332c', groundAlt: '#162620', road: '#4a4f52', tree: '#11211b', vig: 'rgba(4,12,18,0.66)', isDungeon: true, requiredZoneId: 'duskwood', npcs: ['Corrupted Stalker', 'Nightmare Wisp', 'Twilight Guardian', 'Emerald Shade', 'Blighted Treant'] },
  { id: 'dungeon_bfd', name: 'Whitefathom Depths', continent: 'Kalimdor', boss: "Aku'mai", ground: '#1d3647', groundAlt: '#152936', road: '#3e5e6e', tree: '#102433', vig: 'rgba(4,14,32,0.65)', isDungeon: true, requiredZoneId: 'ashenvale', npcs: ['Blackfathom Naga', 'Twilight Aquamancer', 'Crustacean Snapper', 'Drowned Cultist', 'Deep Hydra Spawn'] },
  { id: 'dungeon_zulgurub', name: "Gurub'Zool", continent: 'Eastern Kingdoms', boss: 'High Priest Venoxis', ground: '#274d35', groundAlt: '#1d3b28', road: '#8a7a52', tree: '#113823', vig: 'rgba(4,24,12,0.62)', isDungeon: true, requiredZoneId: 'stranglethorn', npcs: ['Gurubashi Berserker', 'Razzashi Cobra', 'Atalai Witch Doctor', 'Bloodseeker Bat', 'Hakkari Shadowcaster'] },
  { id: 'dungeon_brd', name: 'The Hold of Blackrocks', continent: 'Eastern Kingdoms', boss: 'Emperor Thaurissan', ground: '#38201d', groundAlt: '#2a1614', road: '#5c2a1b', tree: '#1f110f', vig: 'rgba(54,10,4,0.64)', isDungeon: true, requiredZoneId: 'searing', npcs: ['Anvilrage Footman', 'Fireguard Destroyer', 'Twilight Emissary', 'Molten War Golem', 'Shadowforge Senator'] },
  { id: 'dungeon_zulfarrak', name: "Farak'Zool", continent: 'Kalimdor', boss: 'Chief Ukorz Sandscalp', ground: '#8c6d3f', groundAlt: '#755930', road: '#b0915a', tree: '#5e4b2a', vig: 'rgba(46,28,8,0.58)', isDungeon: true, requiredZoneId: 'tanaris', npcs: ['Sandfury Shadowhunter', 'Sulthraze Brute', 'Sandfury Scarab', 'Dustwraith Zombie', 'Sandfury Witch Doctor'] },
  { id: 'dungeon_ahnqiraj', name: "Quiraj'Ahnn", continent: 'Kalimdor', boss: "C'Thun", ground: '#5e424e', groundAlt: '#4a323c', road: '#7a5a68', tree: '#331d28', vig: 'rgba(42,8,38,0.66)', isDungeon: true, requiredZoneId: 'silithus', npcs: ['Qiraji Gladiator', 'Obsidian Eradicator', 'Vekniss Soldier', 'Anubisath Defender', 'Eye Tentacle'] },
  { id: 'dungeon_stonecore', name: 'The Center of Stone', continent: 'Cataclysm', boss: 'Ozruk', ground: '#343b4a', groundAlt: '#262b36', road: '#555d70', tree: '#151924', vig: 'rgba(14,10,34,0.65)', isDungeon: true, requiredZoneId: 'deepholm', npcs: ['Crystalspawn Giant', 'Rock Borer', 'Millhouse Follower', 'Stonecore Flayer', 'Earthshaper Cultist'] },
  { id: 'dungeon_pitofsaron', name: 'Pit of Ice', continent: 'Northrend', boss: 'Scourgelord Tyrannus', ground: '#3d4a57', groundAlt: '#2f3a45', road: '#607080', tree: '#1f2830', vig: 'rgba(6,12,28,0.66)', isDungeon: true, requiredZoneId: 'icecrown', npcs: ['Ymirjar Deathbringer', 'Rimefang Drudge', 'Fallen Warrior', 'Plagueborn Horror', 'Wrathbone Skeleton'] },
  { id: 'dungeon_jadeserpent', name: 'Temple of the Gem Dragon', continent: 'Pandaria', boss: 'Liu Flameheart', ground: '#245244', groundAlt: '#1b3f34', road: '#8a8268', tree: '#12332a', vig: 'rgba(4,28,22,0.58)', isDungeon: true, requiredZoneId: 'jadeforest', npcs: ['Corrupted Living Water', 'Sha-Touched Guardian', 'Minion of Doubt', 'Lesser Sha', 'Jade Serpent Hatchling'] },
  { id: 'dungeon_shadopan', name: 'Monastery of Shadow', continent: 'Pandaria', boss: 'Taran Zhu', ground: '#4a5566', groundAlt: '#3a4352', road: '#7b8799', tree: '#262e3a', vig: 'rgba(10,16,32,0.62)', isDungeon: true, requiredZoneId: 'kunlai', npcs: ['Ethereal Sha', 'Shado-Pan Novice', 'Residual Hatred', 'Volatilized Violence', 'Corrupted Disciple'] },
  { id: 'dungeon_courtofstars', name: 'Court of Burning Suns', continent: 'Broken Isles', boss: 'Advisor Melandrus', ground: '#382a54', groundAlt: '#2b2042', road: '#7e6c9e', tree: '#4c1d95', vig: 'rgba(18,6,42,0.62)', isDungeon: true, requiredZoneId: 'suramar', npcs: ['Duskwatch Sentry', 'Mana Wyrmling', 'Bound Energy', 'Gerdo Arcanist', 'Felborne Enforcer'] },
  { id: 'dungeon_ataldazar', name: 'Queens Rest', continent: 'Zandalar', boss: 'Yazma', ground: '#3b4a33', groundAlt: '#2d3927', road: '#b0914f', tree: '#1d3019', vig: 'rgba(10,24,10,0.6)', isDungeon: true, requiredZoneId: 'zuldazar', npcs: ['Dazarai Confessor', 'Reanimated Honor Guard', 'Gilded Priestess', 'Toxic Saurid', 'Feasting Skyscreamer'] },
  { id: 'dungeon_ramparts', name: 'Tower of Hellfire', continent: 'Outland', boss: 'Vazruden the Herald', ground: '#59291e', groundAlt: '#451f16', road: '#7d3e2b', tree: '#33150e', vig: 'rgba(64,12,8,0.62)', isDungeon: true, requiredZoneId: 'outlands', npcs: ['Bonechewer Ravener', 'Bleeding Hollow Archer', 'Hellfire Sentry', 'Fel Orc Destroyer', 'Shattered Hand Warlock'] },
  { id: 'dungeon_tazavesh', name: "Vesh'Tazah", continent: 'Shadowlands', boss: "So'leah", ground: '#2e3c52', groundAlt: '#232f42', road: '#6f85a3', tree: '#131d2e', vig: 'rgba(10,22,48,0.62)', isDungeon: true, requiredZoneId: 'oribos', npcs: ['Cartel Bruiser', 'Bazaar Smuggler', 'Anima Relic', 'Portalmancer', 'Market Sentinel'] },
  { id: 'dungeon_spires', name: 'Ascending Spire', continent: 'Shadowlands', boss: 'Kyrian Paragon', ground: '#94a3b8', groundAlt: '#7e8fa3', road: '#e2e8f0', tree: '#475569', vig: 'rgba(20,40,68,0.42)', isDungeon: true, requiredZoneId: 'bastion', npcs: ['Forsworn Vanguard', 'Ethereal Goliath', 'Kin-Tara Guard', 'Stormfeather Hawk', 'Dark Praetor'] },
  { id: 'dungeon_plaguefall', name: 'Arena of Plague', continent: 'Shadowlands', boss: 'Margrave Stradama', ground: '#2c4226', groundAlt: '#20331b', road: '#586942', tree: '#12210e', vig: 'rgba(8,26,8,0.64)', isDungeon: true, requiredZoneId: 'maldraxxus', npcs: ['Plague Slime', 'Rotting Spine', 'Venomous Spider', 'Blighted Guard', 'Globgrog Spawn'] },
  { id: 'dungeon_deotherside', name: 'Da Other Realm', continent: 'Shadowlands', boss: 'Hakkar the Soulflayer', ground: '#1f2b4d', groundAlt: '#16203b', road: '#4c5b8c', tree: '#0f172a', vig: 'rgba(10,12,42,0.65)', isDungeon: true, requiredZoneId: 'ardenweald', npcs: ['Atal\'ai Spirit', 'Risen Mask', 'Drust Hexxer', 'Manastorm Drone', 'Soulflayer Spawn'] },
  { id: 'dungeon_nathria', name: 'TransylNathria', continent: 'Shadowlands', boss: 'General Kaal', ground: '#3d242a', groundAlt: '#2e1a1f', road: '#6b424b', tree: '#1c0f13', vig: 'rgba(46,6,14,0.66)', isDungeon: true, requiredZoneId: 'revendreth', npcs: ['Castle Gargoyle', 'Crimson Inquisitor', 'Sanguine Guard', 'Anima Construct', 'Blood Shriekbat'] },
  { id: 'dungeon_torghast', name: 'Tower of the Punished', continent: 'Shadowlands', boss: 'Sylvanas Echo', ground: '#222429', groundAlt: '#17191d', road: '#424752', tree: '#0f1014', vig: 'rgba(4,6,12,0.72)', isDungeon: true, requiredZoneId: 'themaw', npcs: ['Mawsworn Stalker', 'Tower Sentinel', 'Soulforged Golem', 'Wailing Shade', 'Stygian Reaver'] },
];

export const ALL_LOCATIONS: ZoneDef[] = [...WOW_ZONES, ...WOW_DUNGEONS];

// Canonical WoW race/class combinations
const _C: Record<string, string> = {
  dk: 'deathknight', dh: 'demonhunter', dr: 'druid', hu: 'hunter', ma: 'mage',
  mo: 'monk', pa: 'paladin', pr: 'priest', ro: 'rogue', sh: 'shaman',
  wl: 'warlock', wa: 'warrior', ev: 'evoker',
};

const _RC: Record<string, string> = {
  human: 'dk hu ma mo pa pr ro wl wa',
  dwarf: 'dk hu ma mo pa pr ro sh wl wa',
  nightelf: 'dk dh dr hu ma mo pr ro wl wa',
  gnome: 'dk hu ma mo pr ro wl wa',
  draenei: 'dk hu ma mo pa pr ro sh wl wa',
  worgen: 'dk dr hu ma mo pr ro wl wa',
  voidelf: 'dk hu ma mo pr ro wl wa',
  lightforged: 'dk hu ma mo pa pr ro wl wa',
  darkiron: 'dk hu ma mo pa pr ro sh wl wa',
  kultiran: 'dk dr hu ma mo pr ro sh wl wa',
  mechagnome: 'dk hu ma mo pr ro wl wa',
  orc: 'dk hu ma mo pr ro sh wl wa',
  undead: 'dk hu ma mo pr ro wl wa',
  tauren: 'dk dr hu ma mo pa pr ro sh wl wa',
  troll: 'dk dr hu ma mo pr ro sh wl wa',
  bloodelf: 'dk dh hu ma mo pa pr ro wl wa',
  goblin: 'dk hu ma mo pr ro sh wl wa',
  nightborne: 'dk hu ma mo pr ro wl wa',
  highmountain: 'dk dr hu ma mo pr ro sh wl wa',
  maghar: 'dk hu ma mo pr ro sh wl wa',
  zandalari: 'dk dr hu ma mo pa pr ro sh wl wa',
  vulpera: 'dk hu ma mo pr ro sh wl wa',
  pandaren: 'dk hu ma mo pr ro sh wl wa',
  dracthyr: 'ev hu ma pr ro wl wa',
  earthen: 'hu ma mo pa pr ro sh wl wa',
  haranir: 'dr hu mo pr ro sh wa',
  skyelf: 'wa hu dr ma sh ro',
};

export const RACE_CLASSES: Record<string, string[]> = {};
Object.keys(_RC).forEach((r) => {
  RACE_CLASSES[r] = _RC[r].split(' ').map((k) => _C[k]);
});

export const CORE_UPGRADES: CoreUpgradeDef[] = [
  { id: 'core_dmg', name: 'Weapon Mastery', desc: '+5.6% Spell & Attack Damage', icon: '⚔️', color: '#f59e0b' },
  { id: 'core_cdr', name: 'Haste Surge', desc: '-3.6% Cooldowns across all abilities', icon: '⚡', color: '#38bdf8' },
  { id: 'core_area', name: 'Expanded Reach', desc: '+5.6% AoE radius & cleave size', icon: '🌀', color: '#a855f7' },
  { id: 'core_spd', name: 'Fleetfoot', desc: '+4% Movement Speed', icon: '👢', color: '#34d399' },
  { id: 'core_hp', name: 'Fortitude', desc: '+11 Max HP & heal 11 HP', icon: '❤️', color: '#f43f5e' },
  { id: 'core_arm', name: 'Ironclad', desc: '+1.6 Armor (reduces incoming damage)', icon: '🛡️', color: '#94a3b8' },
  { id: 'core_reg', name: 'Second Wind', desc: '+0.24 HP/sec Regeneration', icon: '💚', color: '#22c55e' },
  { id: 'core_leech', name: 'Vampiric Edge', desc: '+0.8% Life Leech on hits', icon: '🩸', color: '#dc2626' },
  { id: 'core_mag', name: 'Astral Magnet', desc: '+10.4% XP Gem pickup radius', icon: '🧲', color: '#60a5fa' },
  { id: 'core_heal', name: 'Healing Potion', desc: 'Restore 22% Max HP immediately', icon: '🧪', color: '#fde047' },
];

export const ALL_SPELLS: SpellWithClass[] = [];
WOW_CLASSES.forEach((c) => {
  c.spells.forEach((sp) => {
    ALL_SPELLS.push({
      ...sp,
      classId: c.id,
      className: c.name,
      classIcon: c.icon,
      classColor: c.color,
    });
  });
});

export const ZONE_THEMES: Record<string, ZoneTheme> = {
  elwynn: { t: ['oak', 'oak', 'oak', 'bush', 'flower', 'rock'], l: ['windmill', 'cottage', 'lamp'], d: 'grass', a: 'leaf' },
  durotar: { t: ['cactus', 'spire', 'deadtree', 'tent', 'rock', 'bone'], l: ['palisade', 'hordebanner', 'tent'], d: 'sand', a: 'dust' },
  westfall: { t: ['wheat', 'wheat', 'wheat', 'deadtree', 'scarecrow', 'bush'], l: ['windmill', 'watchtower', 'cottage'], d: 'dry', a: 'dust' },
  barrens: { t: ['baobab', 'baobab', 'bush', 'bone', 'rock', 'wheat'], l: ['watchtower', 'hordebanner'], d: 'dry', a: 'dust' },
  duskwood: { t: ['gnarl', 'gnarl', 'deadtree', 'grave', 'rock', 'bush'], l: ['gothic', 'lamp'], d: 'moss', a: 'fog' },
  ashenvale: { t: ['pine', 'pine', 'pine', 'bush', 'flower', 'moonwell'], l: ['moonpillar', 'moonwell'], d: 'grass', a: 'wisp' },
  stranglethorn: { t: ['jungle', 'jungle', 'palm', 'bush', 'flower', 'rock'], l: ['ziggurat', 'totem'], d: 'grass', a: 'leaf' },
  searing: { t: ['lavarock', 'lavarock', 'spire', 'rock'], l: ['forge', 'forge'], d: 'crack', a: 'ember' },
  tanaris: { t: ['cactus', 'palm', 'ruin', 'bone', 'rock'], l: ['obelisk', 'tent'], d: 'sand', a: 'dust' },
  silithus: { t: ['hive', 'spire', 'crystal', 'rock'], l: ['obelisk', 'hive'], d: 'sand', a: 'void' },
  deepholm: { t: ['crystal', 'crystal', 'floatrock', 'rock', 'spire'], l: ['crystalpillar'], d: 'crack', a: 'dust' },
  icecrown: { t: ['spike', 'ice', 'ruin', 'snowpine'], l: ['citadel'], d: 'snow', a: 'snow' },
  jadeforest: { t: ['bamboo', 'bamboo', 'bush', 'flower', 'pine'], l: ['pagoda', 'jadestatue'], d: 'grass', a: 'leaf' },
  kunlai: { t: ['snowpine', 'snowpine', 'pagoda', 'ice', 'rock'], l: ['yurt', 'pagoda'], d: 'snow', a: 'snow' },
  suramar: { t: ['arcpine', 'arcpine', 'crystal', 'moonwell', 'bush'], l: ['arcpillar'], d: 'moss', a: 'mana' },
  zuldazar: { t: ['jungle', 'palm', 'totem', 'pyramid', 'flower', 'bush'], l: ['ziggurat', 'totem'], d: 'grass', a: 'leaf' },
  outlands: { t: ['lavarock', 'spire', 'rock', 'spike', 'bone'], l: ['portal', 'forge'], d: 'crack', a: 'ember' },
  oribos: { t: ['statue', 'crystal', 'ruin', 'floatrock'], l: ['obelisk', 'crystalpillar'], d: 'crack', a: 'mana' },
  bastion: { t: ['statue', 'oak', 'flower', 'moonwell', 'floatrock'], l: ['moonpillar', 'obelisk'], d: 'grass', a: 'wisp' },
  maldraxxus: { t: ['bone', 'spike', 'pool', 'shroom', 'deadtree'], l: ['watchtower', 'citadel'], d: 'moss', a: 'spore' },
  ardenweald: { t: ['arcpine', 'arcpine', 'moonwell', 'shroom', 'flower'], l: ['moonpillar', 'giantshroom'], d: 'moss', a: 'wisp' },
  revendreth: { t: ['gnarl', 'grave', 'statue', 'ruin', 'spire'], l: ['gothic', 'lamp'], d: 'crack', a: 'ember' },
  themaw: { t: ['spike', 'bone', 'deadtree', 'lavarock', 'grave'], l: ['citadel', 'obelisk'], d: 'crack', a: 'fog' },
  // Dungeons
  dungeon_fargodeep: { t: ['rock', 'rock', 'crystal', 'barrel', 'grave'], l: ['lamp', 'forge'], d: 'crack', a: 'dust' },
  dungeon_ragefire: { t: ['lavarock', 'spike', 'bone', 'spire'], l: ['forge', 'hordebanner'], d: 'crack', a: 'ember' },
  dungeon_deadmines: { t: ['barrel', 'rock', 'spire', 'bone'], l: ['forge', 'lamp'], d: 'dry', a: 'dust' },
  dungeon_wailing: { t: ['shroom', 'pool', 'reed', 'rock'], l: ['giantshroom', 'moonwell'], d: 'moss', a: 'spore' },
  dungeon_twilight_grove: { t: ['gnarl', 'deadtree', 'shroom', 'bush'], l: ['moonpillar', 'lamp'], d: 'moss', a: 'fog' },
  dungeon_bfd: { t: ['ruin', 'pool', 'crystal', 'rock'], l: ['obelisk', 'moonpillar'], d: 'moss', a: 'wisp' },
  dungeon_zulgurub: { t: ['jungle', 'totem', 'ruin', 'pyramid'], l: ['ziggurat', 'totem'], d: 'moss', a: 'spore' },
  dungeon_brd: { t: ['lavarock', 'spire', 'rock', 'statue'], l: ['forge', 'watchtower'], d: 'crack', a: 'ember' },
  dungeon_zulfarrak: { t: ['ruin', 'bone', 'cactus', 'rock'], l: ['obelisk', 'ziggurat'], d: 'sand', a: 'dust' },
  dungeon_ahnqiraj: { t: ['hive', 'crystal', 'spire', 'ruin'], l: ['obelisk', 'hive'], d: 'sand', a: 'void' },
  dungeon_stonecore: { t: ['crystal', 'floatrock', 'spire', 'rock'], l: ['crystalpillar', 'obelisk'], d: 'crack', a: 'dust' },
  dungeon_pitofsaron: { t: ['ice', 'spike', 'bone', 'rock'], l: ['citadel', 'watchtower'], d: 'snow', a: 'snow' },
  dungeon_jadeserpent: { t: ['bamboo', 'statue', 'ruin', 'pool'], l: ['pagoda', 'jadestatue'], d: 'moss', a: 'wisp' },
  dungeon_shadopan: { t: ['pine', 'statue', 'grave', 'rock'], l: ['pagoda', 'lamp'], d: 'snow', a: 'fog' },
  dungeon_courtofstars: { t: ['arcpine', 'crystal', 'ruin', 'statue'], l: ['arcpillar', 'lamp'], d: 'moss', a: 'mana' },
  dungeon_ataldazar: { t: ['pyramid', 'totem', 'ruin', 'palm'], l: ['ziggurat', 'totem'], d: 'moss', a: 'spore' },
  dungeon_ramparts: { t: ['spike', 'lavarock', 'bone', 'spire'], l: ['watchtower', 'hordebanner'], d: 'crack', a: 'ember' },
  dungeon_tazavesh: { t: ['crystal', 'statue', 'barrel', 'ruin'], l: ['arcpillar', 'lamp'], d: 'crack', a: 'mana' },
  dungeon_spires: { t: ['statue', 'crystal', 'floatrock', 'ruin'], l: ['moonpillar', 'crystalpillar'], d: 'snow', a: 'wisp' },
  dungeon_plaguefall: { t: ['pool', 'shroom', 'bone', 'deadtree'], l: ['giantshroom', 'watchtower'], d: 'moss', a: 'spore' },
  dungeon_deotherside: { t: ['totem', 'arcpine', 'grave', 'shroom'], l: ['ziggurat', 'moonpillar'], d: 'moss', a: 'void' },
  dungeon_nathria: { t: ['statue', 'grave', 'ruin', 'spire'], l: ['gothic', 'lamp'], d: 'crack', a: 'ember' },
  dungeon_torghast: { t: ['spike', 'bone', 'grave', 'lavarock'], l: ['citadel', 'watchtower'], d: 'crack', a: 'fog' },
};

export const AMBIENT_CONFIG: Record<string, [string, number, number]> = {
  leaf: ['#a3e635', 3, 0.7],
  dust: ['#d6b478', 4, 0.4],
  snow: ['#ffffff', 2, 0.8],
  ember: ['#fb923c', 2, 0.9],
  wisp: ['#67e8f9', 3, 0.8],
  spore: ['#5eead4', 2, 0.7],
  void: ['#c084fc', 2, 0.7],
  mana: ['#f0abfc', 2, 0.8],
  fog: ['#cbd5e1', 0, 0.08],
};

export const ATMOSPHERE_CONFIG: Record<string, [string, number?, number?]> = {
  elwynn: ['rgba(255,236,170,.10)', 1],
  durotar: ['rgba(255,150,70,.14)'],
  westfall: ['rgba(255,200,110,.14)'],
  barrens: ['rgba(255,210,120,.13)'],
  duskwood: ['rgba(20,30,60,.32)'],
  ashenvale: ['rgba(110,150,255,.14)', 1],
  stranglethorn: ['rgba(40,120,70,.12)', 1],
  searing: ['rgba(255,90,20,.14)', 0, 1],
  tanaris: ['rgba(255,220,140,.14)'],
  silithus: ['rgba(150,60,170,.16)'],
  deepholm: ['rgba(120,90,200,.14)'],
  icecrown: ['rgba(60,110,200,.22)'],
  jadeforest: ['rgba(120,255,190,.10)', 1],
  kunlai: ['rgba(210,235,255,.12)'],
  suramar: ['rgba(190,80,255,.16)'],
  zuldazar: ['rgba(255,210,90,.10)', 1],
  outlands: ['rgba(255,60,30,.18)', 0, 1],
  oribos: ['rgba(120,190,255,.14)'],
  bastion: ['rgba(240,230,190,.12)', 1],
  maldraxxus: ['rgba(90,190,60,.16)'],
  ardenweald: ['rgba(70,150,255,.18)', 1],
  revendreth: ['rgba(190,40,60,.20)'],
  themaw: ['rgba(40,55,75,.28)'],
  // Dungeons
  dungeon_fargodeep: ['rgba(255,190,110,.08)'],
  dungeon_ragefire: ['rgba(255,70,20,.22)', 0, 1],
  dungeon_deadmines: ['rgba(180,190,210,.08)'],
  dungeon_wailing: ['rgba(70,180,100,.14)'],
  dungeon_twilight_grove: ['rgba(20,50,55,.28)'],
  dungeon_bfd: ['rgba(40,110,190,.20)'],
  dungeon_zulgurub: ['rgba(40,140,70,.16)'],
  dungeon_brd: ['rgba(255,90,20,.20)', 0, 1],
  dungeon_zulfarrak: ['rgba(255,200,110,.14)'],
  dungeon_ahnqiraj: ['rgba(160,50,150,.22)'],
  dungeon_stonecore: ['rgba(120,80,220,.18)'],
  dungeon_pitofsaron: ['rgba(80,120,210,.24)'],
  dungeon_jadeserpent: ['rgba(80,220,170,.14)'],
  dungeon_shadopan: ['rgba(100,120,170,.20)'],
  dungeon_courtofstars: ['rgba(180,70,255,.20)'],
  dungeon_ataldazar: ['rgba(200,180,70,.14)'],
  dungeon_ramparts: ['rgba(255,70,30,.20)', 0, 1],
  dungeon_tazavesh: ['rgba(90,165,255,.18)'],
  dungeon_spires: ['rgba(210,230,255,.16)', 1],
  dungeon_plaguefall: ['rgba(90,210,65,.20)'],
  dungeon_deotherside: ['rgba(130,80,220,.22)'],
  dungeon_nathria: ['rgba(220,35,55,.24)', 0, 1],
  dungeon_torghast: ['rgba(50,80,95,.28)'],
};
