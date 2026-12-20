import {
  drawClassArmorLayers,
  EquippedArmorSlots,
  getArmorSlotsKey,
  getEquippedArmorSlots,
  SlotTier,
} from './armor';
import { getClassById, getRaceById } from './rules';

const heroSpriteCache = new Map<string, HTMLCanvasElement>();
const npcSpriteCache = new Map<string, HTMLCanvasElement>();
const upgradeIconCache = new Map<string, string>();

export function getHeroSprite(
  raceId: string,
  classId: string,
  ownedPieces?: Record<string, number[]>,
  overrideSlots?: EquippedArmorSlots,
  equippedPieces?: Record<string, Record<number, SlotTier>>
): HTMLCanvasElement {
  const slots = overrideSlots || getEquippedArmorSlots(ownedPieces, classId, equippedPieces);
  const key = `${raceId}__${classId}__${getArmorSlotsKey(slots)}`;
  const cached = heroSpriteCache.get(key);
  if (cached) return cached;

  const race = getRaceById(raceId);
  const cls = getClassById(classId);
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;

  const wide = race.wide ? 2 : 0;
  const trim = '#fef08a';
  const darkArmor = 'rgba(15, 23, 42, 0.36)';

  // Grounded shadow
  g.fillStyle = 'rgba(0,0,0,0.42)';
  g.fillRect(7 - wide, 28, 18 + wide * 2, 3);

  // Legs & boots with ankle cuff highlights
  g.fillStyle = darkArmor;
  g.fillRect(9 - wide, 22, 6, 7);
  g.fillRect(17 + wide, 22, 6, 7);
  g.fillStyle = cls.color;
  g.fillRect(10 - wide, 22, 5, 5);
  g.fillRect(17 + wide, 22, 5, 5);
  g.fillStyle = race.cyber ? '#f59e0b' : trim;
  g.fillRect(10 - wide, 26, 5, 2);
  g.fillRect(17 + wide, 26, 5, 2);

  // Torso, belt buckle & chestplate shading
  g.fillStyle = cls.color;
  g.fillRect(9 - wide, 14, 14 + wide * 2, 9);
  g.fillStyle = 'rgba(255,255,255,0.22)';
  g.fillRect(10 - wide, 14, 12 + wide * 2, 3);
  g.fillStyle = darkArmor;
  g.fillRect(9 - wide, 20, 14 + wide * 2, 3);
  g.fillStyle = '#fbbf24';
  g.fillRect(14, 20, 4, 3);

  // Sculpted pauldrons
  g.fillStyle = cls.color;
  g.fillRect(5 - wide, 12, 5, 6);
  g.fillRect(22 + wide, 12, 5, 6);
  g.fillStyle = '#fde68a';
  g.fillRect(5 - wide, 12, 5, 2);
  g.fillRect(22 + wide, 12, 5, 2);

  // Equipped WoW Tier 1 / Tier 2 legs & chest armor layers
  drawClassArmorLayers(g, cls.id, wide, slots, 'body');

  // Wings (Dracthyr)
  if (race.wings) {
    g.fillStyle = '#0f766e';
    g.fillRect(1, 11, 6, 12);
    g.fillRect(25, 11, 6, 12);
    g.fillStyle = '#2dd4bf';
    g.fillRect(2, 13, 3, 7);
    g.fillRect(27, 13, 3, 7);
  }

  // Tail
  if (race.tail) {
    g.fillStyle = race.skin;
    g.fillRect(3, 21, 6, 3);
    g.fillStyle = race.hair;
    g.fillRect(2, 20, 3, 3);
  }

  // Head
  g.fillStyle = '#0f172a';
  g.fillRect(9, 4, 14, 12);
  g.fillStyle = race.skin;
  g.fillRect(10, 5, 12, 10);
  g.fillStyle = 'rgba(255,255,255,0.14)';
  g.fillRect(11, 5, 10, 2);

  // Hair / Crests / Horns / Ears / Beards
  g.fillStyle = race.hair;
  g.fillRect(10, 4, 12, 3);
  if (race.ears === 'long') {
    g.fillRect(6, 8, 4, 3);
    g.fillRect(22, 8, 4, 3);
  }
  if (race.horns) {
    g.fillStyle = '#cbd5e1';
    g.fillRect(7, 2, 3, 6);
    g.fillRect(22, 2, 3, 6);
    g.fillStyle = '#f8fafc';
    g.fillRect(7, 2, 2, 2);
    g.fillRect(23, 2, 2, 2);
  }
  if (race.antlers) {
    g.fillStyle = '#d6d3d1';
    g.fillRect(7, 1, 3, 8);
    g.fillRect(22, 1, 3, 8);
    g.fillRect(4, 2, 3, 2);
    g.fillRect(25, 2, 3, 2);
    g.fillRect(5, 0, 2, 2);
    g.fillRect(25, 0, 2, 2);
  }
  if (race.tusks) {
    g.fillStyle = '#fef3c7';
    g.fillRect(9, 13, 2, 4);
    g.fillRect(21, 13, 2, 4);
  }
  if (race.beard) {
    g.fillStyle = race.hair;
    g.fillRect(10, 12, 12, 6);
    g.fillStyle = 'rgba(255,255,255,0.12)';
    g.fillRect(11, 13, 10, 2);
  }
  if (race.bone) {
    g.fillStyle = '#e2e8f0';
    g.fillRect(11, 13, 10, 2);
  }
  if (race.quills) {
    g.fillStyle = '#ec4899';
    g.fillRect(7, 4, 3, 7);
    g.fillRect(22, 4, 3, 7);
  }

  // Expressive eyes
  g.fillStyle =
    cls.id === 'demonhunter' ? '#4ade80' : cls.id === 'deathknight' ? '#38bdf8' : '#0f172a';
  g.fillRect(12, 9, 2, 2);
  g.fillRect(18, 9, 2, 2);

  // Class gear
  const id = cls.id;
  const metal = id === 'paladin' ? '#fde68a' : id === 'deathknight' ? '#334155' : '#94a3b8';
  if (['warrior', 'paladin', 'deathknight'].includes(id)) {
    g.fillStyle = metal;
    g.fillRect(9, 3, 14, 6);
    g.fillRect(9, 8, 3, 7);
    g.fillRect(20, 8, 3, 7);
    g.fillStyle = cls.color;
    g.fillRect(15, 1, 2, 3);
    if (id === 'deathknight') {
      g.fillStyle = '#e2e8f0';
      g.fillRect(8, 1, 2, 6);
      g.fillRect(22, 1, 2, 6);
      g.fillStyle = '#38bdf8';
      g.fillRect(14, 15, 4, 4);
    }
    if (id === 'paladin') {
      g.fillStyle = '#f8fafc';
      g.fillRect(14, 15, 4, 6);
      g.fillRect(12, 17, 8, 2);
    }
    if (id === 'warrior') {
      g.fillStyle = '#64748b';
      g.fillRect(1 - wide, 14, 6, 9);
      g.fillStyle = '#b91c1c';
      g.fillRect(2 - wide, 16, 4, 5);
    }
  } else if (['mage', 'priest', 'warlock'].includes(id)) {
    g.fillStyle = cls.color;
    g.fillRect(8 - wide, 22, 16 + wide * 2, 7);
    g.fillStyle = darkArmor;
    g.fillRect(8 - wide, 26, 16 + wide * 2, 3);
    g.fillStyle = trim;
    g.fillRect(8 - wide, 22, 16 + wide * 2, 1);
    if (id === 'mage') {
      g.fillStyle = '#1d4ed8';
      g.fillRect(7, 5, 18, 2);
      g.fillRect(11, 2, 10, 4);
      g.fillRect(14, 0, 4, 2);
    } else {
      g.fillStyle = id === 'warlock' ? '#312e81' : '#f8fafc';
      g.fillRect(9, 3, 14, 5);
      g.fillRect(9, 3, 3, 12);
      g.fillRect(20, 3, 3, 12);
      if (id === 'warlock') {
        g.fillStyle = '#4ade80';
        g.fillRect(8, 0, 2, 5);
        g.fillRect(22, 0, 2, 5);
      } else {
        g.fillStyle = '#fde047';
        g.fillRect(14, 3, 4, 1);
      }
    }
  } else if (id === 'rogue') {
    g.fillStyle = '#1f2937';
    g.fillRect(9, 3, 14, 5);
    g.fillRect(9, 3, 3, 10);
    g.fillRect(20, 3, 3, 10);
    g.fillRect(11, 12, 10, 3);
  } else if (id === 'hunter') {
    g.fillStyle = '#3f6212';
    g.fillRect(10, 3, 12, 4);
    g.fillStyle = '#fb923c';
    g.fillRect(20, 0, 2, 5);
  } else if (id === 'druid') {
    g.fillStyle = '#65a30d';
    g.fillRect(4 - wide, 11, 7, 4);
    g.fillRect(21 + wide, 11, 7, 4);
    g.fillStyle = '#a16207';
    g.fillRect(9, 1, 2, 5);
    g.fillRect(21, 1, 2, 5);
  } else if (id === 'monk') {
    g.fillStyle = '#f59e0b';
    g.fillRect(10, 5, 12, 2);
    g.fillRect(9, 19, 14, 2);
  } else if (id === 'demonhunter') {
    g.fillStyle = '#312e81';
    g.fillRect(1, 10, 5, 8);
    g.fillRect(26, 10, 5, 8);
    g.fillStyle = '#4b5563';
    g.fillRect(9, 1, 2, 5);
    g.fillRect(21, 1, 2, 5);
    g.fillStyle = '#1f2937';
    g.fillRect(10, 8, 12, 3);
    g.fillStyle = '#4ade80';
    g.fillRect(12, 9, 2, 2);
    g.fillRect(18, 9, 2, 2);
  } else if (id === 'shaman') {
    g.fillStyle = '#7c2d12';
    g.fillRect(4 - wide, 10, 7, 4);
    g.fillRect(21 + wide, 10, 7, 4);
    g.fillStyle = '#38bdf8';
    g.fillRect(5 - wide, 6, 2, 4);
    g.fillRect(24 + wide, 6, 2, 4);
  } else if (id === 'evoker') {
    g.fillStyle = '#2dd4bf';
    g.fillRect(15, 0, 2, 5);
    g.fillStyle = '#fde68a';
    g.fillRect(8, 1, 2, 5);
    g.fillRect(22, 1, 2, 5);
  }

  // Equipped WoW Tier 1 / Tier 2 pauldrons & helm layers (override base silhouettes)
  drawClassArmorLayers(g, cls.id, wide, slots, 'head');

  // Weapon (use equipped WoW Tier 1 / Tier 2 weapon if worn)
  if (slots[4] > 0) {
    drawClassArmorLayers(g, cls.id, wide, slots, 'weapon');
  } else if (cls.weapon === 'axe') {
    g.fillStyle = '#78350f';
    g.fillRect(25, 11, 2, 17);
    g.fillStyle = '#cbd5e1';
    g.fillRect(26, 8, 5, 8);
    g.fillStyle = '#f8fafc';
    g.fillRect(29, 9, 2, 6);
  } else if (cls.weapon === 'hammer') {
    g.fillStyle = '#78350f';
    g.fillRect(25, 12, 2, 16);
    g.fillStyle = '#94a3b8';
    g.fillRect(22, 7, 8, 6);
    g.fillStyle = '#fde047';
    g.fillRect(23, 8, 6, 2);
  } else if (cls.weapon === 'warglaive') {
    g.fillStyle = '#22c55e';
    g.fillRect(25, 7, 3, 20);
    g.fillStyle = '#bbf7d0';
    g.fillRect(27, 7, 3, 5);
    g.fillRect(24, 15, 3, 3);
  } else if (cls.weapon === 'dagger') {
    g.fillStyle = '#e2e8f0';
    g.fillRect(26, 14, 2, 11);
    g.fillStyle = '#fbbf24';
    g.fillRect(25, 22, 4, 2);
  } else if (cls.weapon === 'bow') {
    g.strokeStyle = '#d97706';
    g.lineWidth = 2.2;
    g.beginPath();
    g.arc(26, 18, 7, -1.25, 1.25);
    g.stroke();
    g.strokeStyle = '#e2e8f0';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(27, 11);
    g.lineTo(27, 25);
    g.stroke();
  } else if (cls.weapon === 'runeblade') {
    g.fillStyle = '#38bdf8';
    g.fillRect(26, 5, 2, 21);
    g.fillStyle = '#e0f2fe';
    g.fillRect(26, 7, 1, 14);
    g.fillRect(24, 20, 6, 2);
  } else {
    g.fillStyle = '#92400e';
    g.fillRect(26, 8, 2, 20);
    g.fillStyle = cls.color;
    g.fillRect(24, 5, 6, 5);
    g.fillStyle = '#fef08a';
    g.fillRect(26, 6, 2, 2);
  }

  heroSpriteCache.set(key, c);
  return c;
}

interface ManOpts {
  s?: number;
  skin?: string;
  body?: string;
  trim?: string;
  legs?: string;
  head?: string;
  metal?: string;
  hair?: string;
  tusks?: number;
  ears?: number;
  eye?: string;
  wep?: string;
  orb?: string;
}

interface QuadOpts {
  body: string;
  tail?: string;
  belly?: string;
  mane?: string;
  snout?: string;
  tusk?: number;
  horn?: number;
  eye?: string;
  spots?: string | null;
  stripe?: string | null;
}

export function getNpcSprite(rawName: string, isBoss: boolean): HTMLCanvasElement {
  const name = rawName.trim();
  const key = `${name}__${isBoss ? 'B' : 'M'}`;
  const cached = npcSpriteCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;

  const R = (x: number, y: number, w: number, h: number, col: string) => {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
  };
  const E = (x: number, y: number, rx: number, ry: number, col: string) => {
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, 6.283);
    g.fill();
  };
  const P = (pts: [number, number][], col: string) => {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    pts.slice(1).forEach((q) => g.lineTo(q[0], q[1]));
    g.fill();
  };
  const eyes = (x: number, y: number, col: string, gap: number) => {
    R(x, y, 2, 2, col);
    R(x + gap, y, 2, 2, col);
  };

  const L = name.toLowerCase();
  R(5, 28, 22, 3, 'rgba(0,0,0,0.42)');

  const man = (o: ManOpts) => {
    const s = o.s || 0;
    const sk = o.skin || '#e8b894';
    const bd = o.body || '#475569';
    const t = o.trim || '#fbbf24';
    const lg = o.legs || '#1f2937';
    R(10 - s / 2, 22, 5, 6, lg);
    R(17 + s / 2, 22, 5, 6, lg);
    R(9 - s, 13, 14 + 2 * s, 10, bd);
    R(9 - s, 13, 14 + 2 * s, 3, 'rgba(255,255,255,.18)');
    R(9 - s, 20, 14 + 2 * s, 2, t);
    R(6 - s, 14, 3, 8, sk);
    R(23 + s, 14, 3, 8, sk);
    R(11, 5, 10, 9, sk);
    const h = o.head;
    const mt = o.metal || '#94a3b8';
    if (h === 'bandana') {
      R(10, 4, 12, 4, '#b91c1c');
      R(21, 6, 3, 3, '#b91c1c');
      R(11, 11, 10, 3, '#b91c1c');
    } else if (h === 'hood') {
      R(9, 3, 14, 6, bd);
      R(9, 3, 3, 13, bd);
      R(20, 3, 3, 13, bd);
    } else if (h === 'helm') {
      R(10, 3, 12, 6, mt);
      R(14, 3, 4, 10, mt);
    } else if (h === 'tricorn') {
      R(8, 5, 16, 3, '#1e3a8a');
      R(11, 2, 10, 4, '#1e3a8a');
      R(11, 2, 10, 1, t);
    } else if (h === 'mohawk') {
      R(14, 1, 4, 6, o.hair || '#ef4444');
    } else if (h === 'horns') {
      R(9, 2, 3, 6, '#e5e7eb');
      R(20, 2, 3, 6, '#e5e7eb');
    } else if (h === 'crown') {
      R(10, 3, 12, 3, '#fbbf24');
      R(11, 1, 2, 3, '#fbbf24');
      R(15, 0, 2, 4, '#fbbf24');
      R(19, 1, 2, 3, '#fbbf24');
    }
    if (o.tusks) {
      R(12, 12, 2, 3, '#fef3c7');
      R(18, 12, 2, 3, '#fef3c7');
    }
    if (o.ears) {
      R(7, 7, 4, 2, sk);
      R(21, 7, 4, 2, sk);
    }
    eyes(13, 8, o.eye || '#111827', 4);
    const w = o.wep;
    if (w === 'axe') {
      R(26, 9, 2, 18, '#78350f');
      R(25, 6, 6, 6, '#cbd5e1');
    } else if (w === 'dagger') {
      R(27, 16, 2, 8, '#e2e8f0');
      R(26, 23, 4, 2, '#92400e');
    } else if (w === 'staff') {
      R(26, 5, 2, 23, '#78350f');
      E(27, 5, 3, 3, o.orb || '#a855f7');
    } else if (w === 'sword') {
      R(26, 8, 2, 16, '#e2e8f0');
      R(24, 23, 6, 2, '#92400e');
    } else if (w === 'club') {
      R(26, 10, 3, 17, '#78350f');
      R(25, 6, 5, 6, '#a16207');
    } else if (w === 'pick') {
      R(26, 8, 2, 20, '#78350f');
      R(23, 7, 8, 3, '#94a3b8');
    }
  };

  const quad = (o: QuadOpts) => {
    const bd = o.body;
    const d = 'rgba(0,0,0,.35)';
    [6, 11, 17, 22].forEach((x) => R(x, 22, 3, 6, d));
    if (o.tail) R(1, 13, 6, 3, o.tail);
    R(5, 13, 21, 10, bd);
    R(5, 19, 21, 4, d);
    if (o.belly) R(8, 19, 15, 3, o.belly);
    if (o.mane) R(18, 9, 7, 12, o.mane);
    R(22, 9, 8, 9, bd);
    R(23, 8, 2, 3, bd);
    R(27, 8, 2, 3, bd);
    R(28, 13, 3, 5, o.snout || bd);
    if (o.tusk) R(28, 17, 2, 4, '#fef3c7');
    if (o.horn) {
      R(24, 4, 2, 5, '#e5e7eb');
      R(28, 4, 2, 5, '#e5e7eb');
    }
    R(25, 11, 2, 2, o.eye || '#fef08a');
    if (o.spots) {
      for (let i = 0; i < 5; i++) R(8 + i * 3, 14 + (i % 2) * 3, 2, 2, o.spots);
    }
    if (o.stripe) {
      for (let i = 0; i < 4; i++) R(8 + i * 4, 13, 2, 8, o.stripe);
    }
  };

  const bug = (o: { body: string; leg: string; head?: string; eye?: string; sting?: string; wings?: number; fangs?: number }) => {
    g.strokeStyle = o.leg;
    g.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const x = 10 + i * 3;
      g.beginPath();
      g.moveTo(x, 20);
      g.lineTo(x - 3, 28);
      g.moveTo(x + 2, 20);
      g.lineTo(x + 5, 28);
      g.stroke();
    }
    E(11, 17, 7, 6, o.body);
    E(21, 17, 5, 4, o.head || o.body);
    E(11, 15, 4, 2, 'rgba(255,255,255,.2)');
    eyes(21, 15, o.eye || '#ef4444', 2);
    if (o.sting) {
      R(3, 8, 3, 9, o.body);
      R(2, 6, 3, 3, o.sting);
    }
    if (o.wings) {
      E(10, 10, 6, 4, 'rgba(186,230,253,.7)');
      E(18, 10, 6, 4, 'rgba(186,230,253,.7)');
    }
    if (o.fangs) {
      R(25, 19, 1, 3, '#f8fafc');
      R(27, 19, 1, 3, '#f8fafc');
    }
  };

  const dragon = (o: { body: string; wing: string; accent: string; belly?: string; eye?: string; fire?: number }) => {
    P([[16, 14], [2, 5], [5, 15], [12, 20]], o.wing);
    P([[16, 14], [30, 5], [27, 15], [20, 20]], o.wing);
    R(2, 21, 9, 3, o.body);
    R(1, 20, 3, 2, o.accent);
    E(16, 19, 8, 6, o.body);
    E(16, 21, 5, 3, o.belly || o.accent);
    R(18, 6, 6, 8, o.body);
    R(22, 8, 8, 5, o.body);
    R(23, 3, 2, 4, o.accent);
    R(19, 3, 2, 4, o.accent);
    R(21, 8, 2, 2, o.eye || '#fef08a');
    R(27, 10, 3, 1, 'rgba(0,0,0,.4)');
    if (o.fire) R(29, 9, 2, 3, '#fb923c');
  };

  const golem = (o: { body: string; dark: string; glow: string; crack?: number }) => {
    R(7, 10, 18, 18, o.dark);
    R(9, 9, 14, 17, o.body);
    R(3, 12, 5, 12, o.dark);
    R(24, 12, 5, 12, o.dark);
    R(4, 13, 3, 9, o.body);
    R(25, 13, 3, 9, o.body);
    R(10, 10, 12, 3, 'rgba(255,255,255,.2)');
    R(11, 13, 3, 3, o.glow);
    R(18, 13, 3, 3, o.glow);
    R(14, 18, 4, 6, o.glow);
    R(9, 26, 5, 3, o.dark);
    R(18, 26, 5, 3, o.dark);
    if (o.crack) {
      for (let i = 0; i < 4; i++) R(10 + i * 4, 16 + (i % 2) * 4, 1, 5, o.glow);
    }
  };

  const fish = (o: { body: string; belly: string; fin: string; trident?: number }) => {
    R(10, 12, 12, 14, o.body);
    R(11, 13, 10, 8, o.belly);
    R(9, 26, 4, 3, o.fin);
    R(19, 26, 4, 3, o.fin);
    R(7, 15, 3, 7, o.body);
    R(22, 15, 3, 7, o.body);
    R(13, 3, 6, 8, o.fin);
    R(14, 2, 4, 2, o.fin);
    E(12, 10, 3, 3, '#fef9c3');
    E(20, 10, 3, 3, '#fef9c3');
    R(11, 9, 2, 2, '#111');
    R(19, 9, 2, 2, '#111');
    R(13, 15, 6, 2, '#111');
    if (o.trident) {
      R(26, 4, 2, 24, '#9ca3af');
      R(24, 3, 6, 2, '#9ca3af');
      R(24, 3, 1, 4, '#9ca3af');
      R(29, 3, 1, 4, '#9ca3af');
    }
  };

  const wisp = (o: { a: string }) => {
    E(16, 16, 12, 12, o.a + '44');
    E(16, 16, 9, 9, o.a + '88');
    E(16, 16, 6, 6, o.a);
    E(16, 16, 3, 3, '#ffffff');
    eyes(12, 14, '#111', 6);
  };

  const tree = (o: { leaf: string }) => {
    R(11, 11, 10, 17, '#78350f');
    R(6, 12, 5, 3, '#78350f');
    R(21, 12, 5, 3, '#78350f');
    E(16, 8, 10, 7, o.leaf);
    E(9, 11, 6, 5, o.leaf);
    E(23, 11, 6, 5, o.leaf);
    eyes(13, 16, '#fde047', 5);
    R(14, 21, 4, 2, '#111');
  };

  const shroom = (o: { cap: string }) => {
    R(12, 14, 8, 14, '#e7e5e4');
    g.fillStyle = o.cap;
    g.beginPath();
    g.arc(16, 15, 13, Math.PI, 0);
    g.fill();
    R(9, 8, 3, 3, '#f8fafc');
    R(18, 6, 4, 4, '#f8fafc');
    R(14, 11, 2, 2, '#f8fafc');
    eyes(13, 18, '#111', 5);
  };

  const bird = (o: { body: string; wing?: string | null }) => {
    P([[11, 13], [0, 6], [3, 17]], o.wing || o.body);
    P([[21, 13], [31, 6], [29, 17]], o.wing || o.body);
    R(11, 12, 10, 9, o.body);
    R(20, 8, 6, 6, o.body);
    R(25, 10, 5, 3, '#f59e0b');
    R(23, 9, 2, 2, '#111');
    R(12, 21, 2, 6, '#f59e0b');
    R(18, 21, 2, 6, '#f59e0b');
  };

  const centaur = (o: { horse: string; skin: string; hair: string; cloth: string }) => {
    [4, 9, 14, 18].forEach((x) => R(x, 22, 3, 6, 'rgba(0,0,0,.35)'));
    R(3, 16, 18, 8, o.horse);
    R(1, 17, 3, 3, o.horse);
    R(17, 8, 8, 10, o.skin);
    R(18, 2, 7, 7, o.skin);
    R(17, 1, 8, 3, o.hair);
    eyes(19, 5, '#111', 3);
    R(25, 8, 2, 16, '#78350f');
    R(24, 6, 4, 3, '#cbd5e1');
    R(17, 10, 8, 6, o.cloth);
  };

  const eyeBoss = () => {
    E(16, 15, 13, 10, '#fde68a');
    E(16, 15, 7, 7, '#7e22ce');
    R(15, 11, 3, 8, '#111');
    g.strokeStyle = '#7e22ce';
    g.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(6 + i * 5, 24);
      g.lineTo(4 + i * 6, 30);
      g.stroke();
    }
  };

  const rules: [RegExp, () => void][] = [
    // Zone bosses
    [/hogger/, () => man({ skin: '#b45309', body: '#7c2d12', ears: 1, wep: 'club', s: 3, eye: '#fde047' })],
    [/vancleef/, () => man({ head: 'bandana', body: '#7f1d1d', wep: 'dagger' })],
    [/mor.?ladim/, () => man({ skin: '#e5e7eb', body: '#581c87', head: 'hood', wep: 'sword', eye: '#a855f7', s: 2 })],
    [/hakkar/, () => dragon({ body: '#15803d', wing: '#7f1d1d', accent: '#fbbf24', belly: '#bef264', eye: '#ef4444' })],
    [/ragnaros/, () => {
      golem({ body: '#ea580c', dark: '#7c2d12', glow: '#fde047', crack: 1 });
      P([[10, 9], [12, 0], [14, 8], [16, -2], [18, 8], [21, 0], [22, 9]], '#fb923c');
    }],
    [/gazlowe/, () => man({ skin: '#65a30d', body: '#a16207', head: 'mohawk', hair: '#f97316', wep: 'pick', ears: 1 })],
    [/mankrik/, () => man({ skin: '#4d7c0f', body: '#78350f', head: 'mohawk', hair: '#111', tusks: 1, wep: 'axe', s: 3 })],
    [/grommash/, () => man({ skin: '#9a3412', body: '#1f2937', head: 'horns', tusks: 1, wep: 'axe', s: 3, eye: '#ef4444' })],
    [/pharaoh|sandfury/, () => man({ skin: '#2dd4bf', body: '#fde68a', head: 'crown', tusks: 1, wep: 'staff', orb: '#38bdf8' })],
    [/c.?thun/, eyeBoss],
    [/magtheridon/, () => man({ skin: '#c2410c', body: '#451a03', head: 'horns', s: 4, eye: '#fde047' })],
    [/vashj/, () => fish({ body: '#0e7490', belly: '#67e8f9', fin: '#a5f3fc', trident: 1 })],
    [/kilrogg/, () => man({ skin: '#b91c1c', body: '#292524', tusks: 1, wep: 'axe', s: 3, eye: '#fde047' })],
    [/malygos/, () => dragon({ body: '#2563eb', wing: '#1d4ed8', accent: '#e0f2fe', belly: '#93c5fd' })],
    [/raszageth/, () => dragon({ body: '#4f46e5', wing: '#1e3a8a', accent: '#fde047', belly: '#a5b4fc' })],
    [/lich king/, () => man({ skin: '#bae6fd', body: '#1e293b', metal: '#64748b', head: 'helm', wep: 'sword', eye: '#38bdf8', s: 2, trim: '#38bdf8' })],
    [/therazane/, () => golem({ body: '#7c3aed', dark: '#475569', glow: '#c084fc', crack: 1 })],
    [/sha of doubt/, () => wisp({ a: '#6d28d9' })],
    [/nalak/, () => golem({ body: '#3b82f6', dark: '#1e3a8a', glow: '#fde047', crack: 1 })],
    [/blackhand/, () => man({ skin: '#44403c', body: '#0f172a', metal: '#1c1917', head: 'helm', wep: 'axe', s: 4, eye: '#f97316', trim: '#f97316' })],
    [/gul.?dan/, () => man({ skin: '#16a34a', body: '#3b0764', head: 'hood', wep: 'staff', orb: '#4ade80', tusks: 1, eye: '#4ade80' })],
    [/rastakhan/, () => man({ skin: '#0f766e', body: '#7f1d1d', head: 'crown', wep: 'staff', orb: '#fbbf24', tusks: 1, ears: 1, s: 2 })],
    [/ashvane/, () => fish({ body: '#4338ca', belly: '#a5b4fc', fin: '#c7d2fe', trident: 1 })],
    [/ansurek/, () => bug({ body: '#4c1d95', leg: '#2e1065', eye: '#f0abfc', fangs: 1 })],
    // Regular NPCs
    [/vrykul/, () => man({ skin: '#fcd9b6', body: '#334155', head: 'helm', wep: 'axe', s: 3 })],
    [/corsair|marine|irontide/, () => man({ head: 'tricorn', body: /marine/.test(L) ? '#1e40af' : '#991b1b', wep: 'sword' })],
    [/kolkar|nokhud|centaur/, () => centaur({ horse: /hunter/.test(L) ? '#a16207' : '#7c2d12', skin: '#d6a77a', hair: '#1c1917', cloth: /nokhud/.test(L) ? '#0ea5e9' : '#b91c1c' })],
    [/murloc/, () => fish({ body: '#0284c7', belly: '#7dd3fc', fin: '#fde047' })],
    [/jinyu/, () => fish({ body: '#38bdf8', belly: '#e0f2fe', fin: '#f0abfc' })],
    [/naga|coilfang/, () => fish({ body: '#0e7490', belly: '#67e8f9', fin: '#a5f3fc', trident: 1 })],
    [/dredge|lurker/, () => fish({ body: '#44403c', belly: '#78716c', fin: '#57534e' })],
    [/sethrak|viper/, () => fish({ body: '#4d7c0f', belly: '#d9f99d', fin: '#a16207' })],
    [/kobold/, () => {
      man({ skin: '#a16207', body: '#78350f', wep: 'pick', eye: '#fde047' });
      R(15, 1, 2, 5, '#fef3c7');
      R(15, 0, 2, 2, '#fb923c');
    }],
    [/crab/, () => {
      E(16, 20, 10, 6, '#dc2626');
      R(2, 13, 6, 6, '#ef4444');
      R(24, 13, 6, 6, '#ef4444');
      eyes(12, 13, '#111', 6);
      R(6, 24, 3, 4, '#b91c1c');
      R(23, 24, 3, 4, '#b91c1c');
    }],
    [/\brat\b/, () => quad({ body: '#78716c', tail: '#fda4af', snout: '#fda4af', eye: '#ef4444' })],
    [/skelet|lich|ghoul|geist|plague/, () =>
      /ghoul|geist/.test(L)
        ? man({ skin: '#84cc16', body: '#3f3f46', eye: '#ef4444' })
        : /plague/.test(L)
          ? man({ skin: '#a3e635', body: '#365314', eye: '#facc15' })
          : man({ skin: '#e5e7eb', body: '#cbd5e1', head: 'none', wep: 'sword', eye: '#7f1d1d' }),
    ],
    [/spider|nerubian|skitter|brood|weaver/, () =>
      bug({
        body: /nerubian/.test(L) ? '#1e3a8a' : '#1e293b',
        leg: '#0f172a',
        eye: /nerubian/.test(L) ? '#38bdf8' : '#f43f5e',
        fangs: 1,
      }),
    ],
    [/scorpid|scorpion/, () => bug({ body: '#a16207', leg: '#78350f', sting: '#ef4444', eye: '#111' })],
    [/wasp/, () => bug({ body: '#eab308', leg: '#422006', head: '#a16207', wings: 1, sting: '#422006', eye: '#111' })],
    [/silithid|hive|qiraji|drone|swarm|colossus/, () => bug({ body: '#6b21a8', leg: '#3b0764', head: '#a21caf', eye: '#fde047' })],
    [/golem|construct|elemental|shard|slag|infernal|mogu|warden|dust devil/, () => {
      const pal = /magma|slag|forge/.test(L)
        ? { body: '#c2410c', dark: '#450a0a', glow: '#fde047', crack: 1 }
        : /infernal/.test(L)
          ? { body: '#44403c', dark: '#1c1917', glow: '#4ade80', crack: 1 }
          : /quartz|crystal/.test(L)
            ? { body: '#a855f7', dark: '#581c87', glow: '#f5d0fe' }
            : /sand|dust/.test(L)
              ? { body: '#d6b267', dark: '#a16207', glow: '#fef3c7' }
              : /storm/.test(L)
                ? { body: '#38bdf8', dark: '#1e3a8a', glow: '#fde047', crack: 1 }
                : /arcane/.test(L)
                  ? { body: '#a21caf', dark: '#4a044e', glow: '#67e8f9' }
                  : /void/.test(L)
                    ? { body: '#4c1d95', dark: '#1e1b4b', glow: '#e879f9' }
                    : /bone/.test(L)
                      ? { body: '#e5e7eb', dark: '#9ca3af', glow: '#38bdf8' }
                      : /harvest/.test(L)
                        ? { body: '#ca8a04', dark: '#713f12', glow: '#fde047' }
                        : /warden/.test(L)
                          ? { body: '#94a3b8', dark: '#475569', glow: '#38bdf8' }
                          : { body: '#a8a29e', dark: '#57534e', glow: '#fbbf24' };
      golem(pal);
    }],
    [/treant|ancient|barkskin|bog lord/, () => tree({ leaf: /darkened/.test(L) ? '#14532d' : /bog/.test(L) ? '#4d7c0f' : '#15803d' })],
    [/sporeling|fungal/, () => shroom({ cap: /fungal/.test(L) ? '#7c3aed' : '#38bdf8' })],
    [/nightborne|duskwatch/, () => man({ skin: '#7c3aed', body: '#312e81', ears: 1, wep: 'sword', eye: '#e879f9', trim: '#e879f9', hair: '#e879f9', head: 'mohawk' })],
    [/\bloa\b|wisp|spirit|void ?stalker|voidspawn|wraith|sprite/, () =>
      wisp({
        a: /void/.test(L) ? '#7c3aed' : /shadow/.test(L) ? '#a855f7' : /sprite/.test(L) ? '#4ade80' : /loa/.test(L) ? '#fbbf24' : '#67e8f9',
      }),
    ],
    [/magma hound/, () => quad({ body: '#7c2d12', mane: '#f97316', eye: '#fde047', tail: '#7c2d12' })],
    [/felhound/, () => quad({ body: '#4c1d95', mane: '#22c55e', eye: '#4ade80', tail: '#4c1d95' })],
    [/wolf/, () => quad({ body: /nightbane/.test(L) ? '#3f3f46' : /thunderlord/.test(L) ? '#64748b' : '#71717a', snout: '#52525b', tail: '#71717a', eye: /nightbane/.test(L) ? '#ef4444' : '#fde047' })],
    [/boar|bristleback|hellboar/, () => quad({ body: /hell/.test(L) ? '#7f1d1d' : '#92400e', tusk: 1, snout: '#d6a77a', tail: '#92400e' })],
    [/lion/, () => quad({ body: '#ca8a04', mane: '#92400e', tail: '#ca8a04', eye: '#111' })],
    [/panther|fleshripper/, () => quad({ body: /flesh/.test(L) ? '#7f1d1d' : '#111827', eye: '#4ade80', tail: '#111827' })],
    [/clefthoof/, () => quad({ body: '#78716c', horn: 1, tusk: 1, snout: '#a8a29e' })],
    [/mammoth/, () => quad({ body: '#78350f', tusk: 1, snout: '#92400e', mane: '#451a03' })],
    [/yeti/, () => quad({ body: '#e5e7eb', mane: '#f8fafc', snout: '#94a3b8', eye: '#38bdf8' })],
    [/direhorn/, () => quad({ body: '#65a30d', horn: 1, belly: '#d9f99d', tail: '#65a30d' })],
    [/raptor|lizard|croc|saurok/, () =>
      quad({
        body: /thunder/.test(L) ? '#475569' : /saurok/.test(L) ? '#0f766e' : /croc/.test(L) ? '#3f6212' : '#15803d',
        belly: '#bef264',
        tail: '#15803d',
        stripe: /raptor/.test(L) ? '#7f1d1d' : null,
        spots: /croc/.test(L) ? '#a3e635' : null,
        horn: /thunder/.test(L) ? 1 : 0,
        snout: '#a3a323',
      }),
    ],
    [/\broc\b|windroc|harpy/, () => bird({ body: /harpy/.test(L) ? '#a21caf' : /windroc/.test(L) ? '#0ea5e9' : '#92400e', wing: /harpy/.test(L) ? '#701a75' : null })],
    [/drake|dragon|wyrm|proto|whelp/, () =>
      dragon(
        /cinder/.test(L)
          ? { body: '#b91c1c', wing: '#7c2d12', accent: '#fbbf24', fire: 1 }
          : /deep/.test(L)
            ? { body: '#6d28d9', wing: '#312e81', accent: '#e879f9' }
            : /thunder|proto/.test(L)
              ? { body: '#0ea5e9', wing: '#1e40af', accent: '#fde047' }
              : /blue/.test(L)
                ? { body: '#2563eb', wing: '#1d4ed8', accent: '#e0f2fe' }
                : /frost/.test(L)
                  ? { body: '#7dd3fc', wing: '#38bdf8', accent: '#f8fafc' }
                  : { body: '#a855f7', wing: '#7e22ce', accent: '#f0abfc' }
      ),
    ],
    [/fel orc|orc|grunt|warsong|bonechewer|\biron\b|siege|felborne/, () =>
      man({
        skin: /fel|felborne/.test(L) ? '#16a34a' : '#4d7c0f',
        body: /warsong/.test(L) ? '#b91c1c' : '#1f2937',
        head: /felborne/.test(L) ? 'horns' : /iron|grunt/.test(L) ? 'helm' : 'mohawk',
        hair: '#111',
        tusks: 1,
        wep: 'axe',
        s: /siege|bonechewer|felborne/.test(L) ? 3 : 2,
        eye: /fel/.test(L) ? '#ef4444' : '#111827',
      }),
    ],
    [/ogre|giant|magnataur|boulderfist|gronnling|dunemaul/, () =>
      man({
        skin: /magnataur/.test(L) ? '#bae6fd' : /boulderfist|gronnling/.test(L) ? '#a8a29e' : /murkblood/.test(L) ? '#65a30d' : '#a16207',
        body: '#78350f',
        head: /magnataur/.test(L) ? 'horns' : 'none',
        tusks: 1,
        wep: 'club',
        s: 5,
      }),
    ],
    [/troll|zandalari/, () =>
      man({
        skin: /zandalari/.test(L) ? '#0f766e' : /blood/.test(L) ? '#9f1239' : '#2563eb',
        body: /zandalari/.test(L) ? '#7f1d1d' : '#78350f',
        head: 'mohawk',
        hair: '#ef4444',
        tusks: 1,
        ears: 1,
        wep: /scout/.test(L) ? 'dagger' : 'axe',
        s: /brute/.test(L) ? 3 : 0,
        trim: /zandalari/.test(L) ? '#fbbf24' : '#fef08a',
      }),
    ],
    [/quilboar|razormane/, () => man({ skin: '#a16207', body: '#7c2d12', head: 'mohawk', hair: '#451a03', tusks: 1, ears: 1, wep: 'dagger' })],
    [/gnoll/, () => man({ skin: '#b45309', body: '#a16207', ears: 1, wep: 'club', s: 2 })],
    [/furbolg/, () => man({ skin: '#78350f', body: '#92400e', s: 4, wep: 'staff', orb: '#4ade80', ears: 1 })],
    [/satyr/, () => man({ skin: '#be123c', body: '#581c87', head: 'horns', ears: 1, wep: 'dagger', legs: '#7f1d1d' })],
    [/hozen/, () => man({ skin: '#92400e', body: '#b45309', ears: 1, wep: 'club' })],
    [/yaungol/, () => man({ skin: '#92400e', body: '#451a03', head: 'horns', s: 3, wep: 'axe' })],
    [/grummle/, () => man({ skin: '#a8a29e', body: '#44403c', tusks: 1, wep: 'pick' })],
    [/trogg/, () => man({ skin: '#78716c', body: '#57534e', wep: 'club', s: 1, eye: '#ef4444' })],
    [/defias|thug|pillager|bandit|kurzen|merc|wastewander/, () => man({ head: 'bandana', body: /kurzen/.test(L) ? '#14532d' : /wastewander/.test(L) ? '#a16207' : '#7f1d1d', wep: /pillager/.test(L) ? 'axe' : 'dagger' })],
    [/enforcer/, () => man({ head: 'helm', body: '#0e7490', metal: '#0891b2', wep: 'sword', s: 2 })],
    [/cultist|zealot|twilight|geomancer|sanctum/, () =>
      man({
        head: 'hood',
        body: /sanctum/.test(L) ? '#1e293b' : /geomancer/.test(L) ? '#44403c' : '#581c87',
        wep: 'staff',
        orb: /sanctum/.test(L) ? '#38bdf8' : /geomancer/.test(L) ? '#fb923c' : '#c084fc',
        eye: '#f0abfc',
      }),
    ],
  ];

  const hit = rules.find((r) => r[0].test(L));
  if (hit) hit[1]();
  else man({ body: '#475569', wep: 'club' });

  npcSpriteCache.set(key, c);
  return c;
}

export function getUpgradeIconDataUrl(icon: string, color: string, isNewSkill: boolean): string {
  const key = `${icon}__${color}__${isNewSkill ? '1' : '0'}`;
  const cached = upgradeIconCache.get(key);
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = 48;
  c.height = 48;
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 48, 48);
  grad.addColorStop(0, isNewSkill ? '#0d3f3c' : '#182132');
  grad.addColorStop(1, '#0b0f18');
  g.fillStyle = grad;
  g.fillRect(0, 0, 48, 48);
  g.strokeStyle = isNewSkill ? '#34d399' : color;
  g.lineWidth = 2.5;
  g.strokeRect(2, 2, 44, 44);
  g.font = '24px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(icon, 24, 25);
  const url = c.toDataURL();
  upgradeIconCache.set(key, url);
  return url;
}
