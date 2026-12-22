import {
  buildHeroArmorFit,
  drawClassArmorLayers,
  EquippedArmorSlots,
  getArmorSlotsKey,
  getEquippedArmorSlots,
  SlotTier,
} from './armor';
import { getClassById, getRaceById } from './rules';
import { CardinalDir, RaceDef, SpriteAnimFrame } from './types';

export const SPRITE_SIZE = 40;

const heroSpriteCache = new Map<string, HTMLCanvasElement>();
const npcSpriteCache = new Map<string, HTMLCanvasElement>();
const upgradeIconCache = new Map<string, string>();

function makeCanvas(size = SPRITE_SIZE): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  return [c, g];
}

function mirrorCanvasX(src: HTMLCanvasElement): HTMLCanvasElement {
  const [c, g] = makeCanvas(src.width);
  g.translate(src.width, 0);
  g.scale(-1, 1);
  g.drawImage(src, 0, 0);
  return c;
}

function drawRaceWings(
  g: CanvasRenderingContext2D,
  view: 'down' | 'up' | 'side',
  frame: SpriteAnimFrame,
  primary: string,
  accent: string,
  torsoY: number,
  wide: number,
  style?: 'feathered'
): void {
  const flap = frame === 1 ? -2 : frame === 3 ? 2 : 0;
  if (style === 'feathered') {
    if (view === 'side') {
      // Swept-back layered feathered wing in side profile
      g.fillStyle = '#0f172a';
      g.fillRect(2, torsoY - 3 + flap, 12, 6);
      g.fillRect(1, torsoY + 2 + flap, 11, 5);
      g.fillRect(4, torsoY + 6 + Math.round(flap * 0.5), 8, 4);

      g.fillStyle = primary;
      g.fillRect(3, torsoY - 2 + flap, 10, 5);
      g.fillRect(2, torsoY + 3 + flap, 9, 3);
      g.fillRect(5, torsoY + 6 + Math.round(flap * 0.5), 6, 3);

      g.fillStyle = accent;
      g.fillRect(4, torsoY - 1 + flap, 8, 2);
      g.fillRect(3, torsoY + 3 + flap, 4, 2);
      return;
    }

    // Spread layered feathered wings (wider & taller on back view, clamped inside canvas)
    const spread = view === 'up' ? 2 : 0;
    const wy = torsoY - 3 + flap;
    const w = 10 + spread;
    const lx = Math.max(0, 1 - spread - wide);
    const rx = Math.min(SPRITE_SIZE - w, 29 + wide);

    // Dark outline stepped feather silhouette
    g.fillStyle = '#0f172a';
    g.fillRect(lx, wy, w, 6);
    g.fillRect(lx + 1, wy + 5, w - 1, 5);
    g.fillRect(lx + 3, wy + 9, w - 3, 4);
    g.fillRect(rx, wy, w, 6);
    g.fillRect(rx, wy + 5, w - 1, 5);
    g.fillRect(rx, wy + 9, w - 3, 4);

    // Ivory/cloud main feathers
    g.fillStyle = primary;
    g.fillRect(lx + 1, wy + 1, w - 2, 5);
    g.fillRect(lx + 2, wy + 5, w - 3, 4);
    g.fillRect(lx + 4, wy + 8, w - 5, 4);
    g.fillRect(rx + 1, wy + 1, w - 2, 5);
    g.fillRect(rx + 1, wy + 5, w - 3, 4);
    g.fillRect(rx + 1, wy + 8, w - 5, 4);

    // Sky-blue feather accents & notched golden/azure tips
    g.fillStyle = accent;
    g.fillRect(lx + 1, wy + 1, w - 3, 2);
    g.fillRect(lx + 3, wy + 6, Math.max(2, w - 5), 2);
    g.fillRect(rx + 2, wy + 1, w - 3, 2);
    g.fillRect(rx + 2, wy + 6, Math.max(2, w - 5), 2);
    return;
  }

  if (view === 'side') {
    // Swept-back layered dragon wings in side profile
    g.fillStyle = '#0f172a';
    g.beginPath();
    g.moveTo(15, torsoY + 1);
    g.lineTo(2, torsoY - 5 + flap);
    g.lineTo(4, torsoY + 9 + Math.round(flap * 0.5));
    g.lineTo(14, torsoY + 8);
    g.closePath();
    g.fill();

    g.fillStyle = primary;
    g.beginPath();
    g.moveTo(14, torsoY + 2);
    g.lineTo(4, torsoY - 3 + flap);
    g.lineTo(5, torsoY + 8 + Math.round(flap * 0.5));
    g.lineTo(13, torsoY + 7);
    g.closePath();
    g.fill();

    g.fillStyle = accent;
    g.fillRect(6, torsoY + Math.round(flap * 0.5), 4, 5);
    return;
  }

  // Spread wings on back ('up') or tucked slightly behind shoulders ('down')
  const spread = view === 'up' ? 2 : 0;
  const wy = torsoY - 2 + flap;
  g.fillStyle = '#0f172a';
  g.fillRect(1 - spread - wide, wy, 10 + spread, 13);
  g.fillRect(29 + wide, wy, 10 + spread, 13);
  g.fillStyle = primary;
  g.fillRect(2 - spread - wide, wy + 1, 8 + spread, 11);
  g.fillRect(30 + wide, wy + 1, 8 + spread, 11);
  g.fillStyle = accent;
  g.fillRect(4 - spread - wide, wy + 3, 4 + Math.min(2, spread), 6);
  g.fillRect(32 + wide, wy + 3, 4 + Math.min(2, spread), 6);
}

function drawRaceTail(
  g: CanvasRenderingContext2D,
  race: RaceDef,
  view: 'down' | 'up' | 'side',
  frame: SpriteAnimFrame,
  torsoY: number
): void {
  const wag = frame === 1 ? -2 : frame === 3 ? 2 : 0;
  if (view === 'side') {
    g.fillStyle = '#0f172a';
    g.fillRect(4, torsoY + 7 + Math.round(wag * 0.5), 11, 4);
    g.fillStyle = race.skin;
    g.fillRect(5, torsoY + 8 + Math.round(wag * 0.5), 9, 2);
    g.fillStyle = race.hair;
    g.fillRect(3, torsoY + 7 + Math.round(wag * 0.5), 3, 4);
  } else if (view === 'up') {
    g.fillStyle = '#0f172a';
    g.fillRect(18 + wag, torsoY + 8, 4, 8);
    g.fillStyle = race.skin;
    g.fillRect(19 + wag, torsoY + 8, 2, 6);
    g.fillStyle = race.hair;
    g.fillRect(18 + wag, torsoY + 13, 4, 3);
  } else {
    g.fillStyle = race.skin;
    g.fillRect(5, torsoY + 8 + Math.round(wag * 0.4), 6, 3);
    g.fillStyle = race.hair;
    g.fillRect(4, torsoY + 7 + Math.round(wag * 0.4), 3, 3);
  }
}

function drawRaceHeadDetails(
  g: CanvasRenderingContext2D,
  race: RaceDef,
  clsId: string,
  view: 'down' | 'up' | 'side',
  hx: number,
  hy: number,
  hw: number,
  hh: number
): void {
  const isBack = view === 'up';
  const isSide = view === 'side';

  // Head silhouette with dark outline
  g.fillStyle = '#0f172a';
  g.fillRect(hx - 1, hy - 1, hw + 2, hh + 2);
  g.fillStyle = race.skin;
  g.fillRect(hx, hy, hw, hh);
  g.fillStyle = 'rgba(255,255,255,0.14)';
  g.fillRect(hx + 1, hy, hw - 2, 2);

  // Subtle snout / muzzle for beastkin races
  if (race.snout) {
    if (isSide) {
      g.fillStyle = '#0f172a';
      g.fillRect(hx + hw - 1, hy + 5, 4, 5);
      g.fillStyle = race.skin;
      g.fillRect(hx + hw - 1, hy + 6, 3, 3);
      g.fillStyle = '#1f2937';
      g.fillRect(hx + hw + 1, hy + 6, 2, 2);
    } else if (!isBack) {
      g.fillStyle = 'rgba(0,0,0,0.22)';
      g.fillRect(hx + 3, hy + 6, 6, 4);
      g.fillStyle = '#1f2937';
      g.fillRect(hx + 5, hy + 7, 2, 2);
    }
  }

  // Hair / Back of head hair
  g.fillStyle = race.hair;
  if (isBack) {
    g.fillRect(hx, hy, hw, hh - 2);
    g.fillStyle = 'rgba(0,0,0,0.2)';
    g.fillRect(hx + 2, hy + hh - 4, hw - 4, 2);
  } else if (isSide) {
    g.fillRect(hx, hy, hw - 1, 3);
    g.fillRect(hx, hy + 2, 4, hh - 3);
  } else {
    g.fillRect(hx, hy, hw, 3);
  }

  // Long ears (Elves, Goblins, Vulpera, Zandalari)
  if (race.ears === 'long') {
    g.fillStyle = race.skin;
    if (isSide) {
      g.fillRect(hx - 4, hy + 4, 5, 2);
      g.fillRect(hx - 5, hy + 3, 2, 2);
    } else {
      g.fillRect(hx - 4, hy + 4, 4, 2);
      g.fillRect(hx - 5, hy + 3, 2, 2);
      g.fillRect(hx + hw, hy + 4, 4, 2);
      g.fillRect(hx + hw + 3, hy + 3, 2, 2);
    }
  }

  // Horns (Draenei, Lightforged, Tauren, Highmountain, Dracthyr)
  if (race.horns) {
    if (isSide) {
      g.fillStyle = '#cbd5e1';
      g.fillRect(hx + 2, hy - 4, 3, 5);
      g.fillRect(hx - 1, hy - 5, 4, 2);
      g.fillStyle = '#f8fafc';
      g.fillRect(hx - 1, hy - 5, 2, 1);
    } else {
      g.fillStyle = '#cbd5e1';
      g.fillRect(hx - 2, hy - 4, 3, 6);
      g.fillRect(hx + hw - 1, hy - 4, 3, 6);
      g.fillStyle = '#f8fafc';
      g.fillRect(hx - 2, hy - 4, 2, 2);
      g.fillRect(hx + hw, hy - 4, 2, 2);
    }
  }

  // Antlers (Highmountain Tauren)
  if (race.antlers) {
    g.fillStyle = '#d6d3d1';
    if (isSide) {
      g.fillRect(hx + 2, hy - 5, 3, 6);
      g.fillRect(hx - 2, hy - 4, 4, 2);
      g.fillRect(hx - 1, hy - 6, 2, 2);
    } else {
      g.fillRect(hx - 2, hy - 5, 3, 7);
      g.fillRect(hx + hw - 1, hy - 5, 3, 7);
      g.fillRect(hx - 5, hy - 4, 3, 2);
      g.fillRect(hx + hw + 2, hy - 4, 3, 2);
      g.fillRect(hx - 4, hy - 6, 2, 2);
      g.fillRect(hx + hw + 2, hy - 6, 2, 2);
    }
  }

  // Quills (Harronir / quill races)
  if (race.quills) {
    g.fillStyle = '#ec4899';
    if (isSide) {
      g.fillRect(hx - 3, hy + 1, 4, 6);
      g.fillRect(hx - 4, hy + 3, 2, 4);
    } else {
      g.fillRect(hx - 3, hy + 1, 3, 7);
      g.fillRect(hx + hw, hy + 1, 3, 7);
    }
  }

  // Front & side-only facial features (hidden on back 'up' view)
  if (!isBack) {
    if (race.tusks) {
      g.fillStyle = '#fef3c7';
      if (isSide) {
        g.fillRect(hx + hw - 2, hy + 8, 3, 3);
      } else {
        g.fillRect(hx + 1, hy + 8, 2, 4);
        g.fillRect(hx + hw - 3, hy + 8, 2, 4);
      }
    }
    if (race.beard) {
      g.fillStyle = race.hair;
      if (isSide) {
        g.fillRect(hx + 4, hy + 7, hw - 3, 6);
        g.fillStyle = 'rgba(255,255,255,0.12)';
        g.fillRect(hx + 5, hy + 8, hw - 5, 2);
      } else {
        g.fillRect(hx, hy + 7, hw, 6);
        g.fillStyle = 'rgba(255,255,255,0.12)';
        g.fillRect(hx + 1, hy + 8, hw - 2, 2);
      }
    }
    if (race.bone) {
      g.fillStyle = '#e2e8f0';
      if (isSide) {
        g.fillRect(hx + 5, hy + 8, hw - 5, 2);
      } else {
        g.fillRect(hx + 2, hy + 8, hw - 4, 2);
      }
    }

    // Expressive eyes
    const eyeCol =
      clsId === 'demonhunter' ? '#4ade80' : clsId === 'deathknight' ? '#38bdf8' : '#0f172a';
    g.fillStyle = eyeCol;
    if (isSide) {
      g.fillRect(hx + hw - 4, hy + 4, 2, 2);
    } else {
      g.fillRect(hx + 2, hy + 4, 2, 2);
      g.fillRect(hx + hw - 4, hy + 4, 2, 2);
    }
  } else if (race.bone) {
    // Undead exposed spine hint at nape
    g.fillStyle = '#cbd5e1';
    g.fillRect(19, hy + hh - 1, 2, 2);
  }
}

export function getHeroSprite(
  raceId: string,
  classId: string,
  ownedPieces?: Record<string, number[]>,
  overrideSlots?: EquippedArmorSlots,
  equippedPieces?: Record<string, Record<number, SlotTier>>,
  dir: CardinalDir = 'down',
  frame: SpriteAnimFrame = 0,
  attackPose: 0 | 1 | 2 = 0
): HTMLCanvasElement {
  const slots = overrideSlots || getEquippedArmorSlots(ownedPieces, classId, equippedPieces);
  const key = `${raceId}__${classId}__${getArmorSlotsKey(slots)}__${dir}__${frame}__${attackPose}`;
  const cached = heroSpriteCache.get(key);
  if (cached) return cached;

  // Bake left-facing sprite cleanly from right-facing side profile
  if (dir === 'left') {
    const rightCanvas = getHeroSprite(
      raceId,
      classId,
      ownedPieces,
      slots,
      equippedPieces,
      'right',
      frame,
      attackPose
    );
    const leftCanvas = mirrorCanvasX(rightCanvas);
    heroSpriteCache.set(key, leftCanvas);
    return leftCanvas;
  }

  const race = getRaceById(raceId);
  const cls = getClassById(classId);
  const view: 'down' | 'up' | 'side' = dir === 'right' ? 'side' : dir;
  const wide = race.wide ? 2 : 0;
  const f = buildHeroArmorFit(view, frame, attackPose, wide, race);
  const [c, g] = makeCanvas(SPRITE_SIZE);

  const trim = '#fef08a';
  const darkArmor = 'rgba(15, 23, 42, 0.36)';
  const isBack = view === 'up';
  const isSide = view === 'side';

  // Grounded oval shadow
  g.fillStyle = 'rgba(0,0,0,0.44)';
  const shW = isSide ? 16 + wide : 20 + wide * 2;
  g.fillRect(20 - Math.floor(shW / 2), 34, shW, 4);

  // Back-mounted wings & tail (visible behind body in down/side, tail centered in up)
  if (!isBack && race.wings) {
    const isFeathered = race.wingStyle === 'feathered';
    drawRaceWings(
      g,
      view,
      frame,
      isFeathered ? '#f8fafc' : '#0f766e',
      isFeathered ? '#38bdf8' : '#2dd4bf',
      f.torsoY,
      wide,
      race.wingStyle
    );
  }
  if (!isBack && classId === 'demonhunter') {
    drawRaceWings(g, view, frame, '#312e81', '#a855f7', f.torsoY - 1, wide);
  }
  if (!isBack && race.tail) {
    drawRaceTail(g, race, view, frame, f.torsoY);
  }

  // Cape/cloak behind torso in down & side (drawn over back torso later on 'up')
  if (!isBack) {
    drawClassArmorLayers(g, cls.id, wide, slots, 'back', f);
  }

  // Back arm / far leg (side view depth sorting)
  const drawBoot = (x: number, y: number, shade: boolean) => {
    g.fillStyle = '#0f172a';
    g.fillRect(x - 1, y, f.legW + 2, f.legH + 1);
    g.fillStyle = shade ? '#1e293b' : cls.color;
    g.fillRect(x, y, f.legW, f.legH - 2);
    g.fillStyle = race.cyber ? '#f59e0b' : shade ? '#64748b' : trim;
    g.fillRect(x, y + f.legH - 3, f.legW, 2);
    g.fillStyle = '#0f172a';
    g.fillRect(x, y + f.legH - 1, f.legW, 1);
  };

  if (isSide) {
    drawBoot(f.legLX, f.legLY, true);
    drawBoot(f.legRX, f.legRY, false);
  } else {
    drawBoot(f.legLX, f.legLY, false);
    drawBoot(f.legRX, f.legRY, false);
  }

  // Caster base robe (if no tier leg armor overrides it)
  if (slots[3] === 0 && ['mage', 'priest', 'warlock'].includes(cls.id)) {
    const rw = f.torsoW + 2;
    const rx = f.torsoX - 1 + Math.round(f.robeSway * 0.5);
    g.fillStyle = '#0f172a';
    g.fillRect(rx - 1, f.torsoY + 9, rw + 2, 9);
    g.fillStyle = cls.color;
    g.fillRect(rx, f.torsoY + 9, rw, 8);
    g.fillStyle = darkArmor;
    g.fillRect(rx, f.torsoY + 14, rw, 3);
    g.fillStyle = trim;
    g.fillRect(rx, f.torsoY + 9, rw, 1);
    g.fillRect(rx, f.torsoY + 15, rw, 1);
  }

  // Equipped Tier 1–5 legs / robes
  drawClassArmorLayers(g, cls.id, wide, slots, 'legs', f);

  // Equipped Tier 1–5 feet / sabatons (over lower legs & boots)
  drawClassArmorLayers(g, cls.id, wide, slots, 'feet', f);

  // Far arm (behind body in side view)
  if (isSide) {
    g.fillStyle = '#0f172a';
    g.fillRect(f.armRX, f.armRY, 4, 8);
    g.fillStyle = race.skin;
    g.fillRect(f.armRX + 1, f.armRY + 4, 2, 3);
  } else {
    g.fillStyle = '#0f172a';
    g.fillRect(f.armLX - 1, f.armLY, 5, 8);
    g.fillStyle = cls.color;
    g.fillRect(f.armLX, f.armLY, 3, 5);
    g.fillStyle = race.cyber ? '#f59e0b' : race.skin;
    g.fillRect(f.armLX, f.armLY + 5, 3, 3);

    g.fillStyle = '#0f172a';
    g.fillRect(f.armRX - 1, f.armRY, 5, 8);
    g.fillStyle = cls.color;
    g.fillRect(f.armRX, f.armRY, 3, 5);
    g.fillStyle = race.cyber ? '#f59e0b' : race.skin;
    g.fillRect(f.armRX, f.armRY + 5, 3, 3);
  }

  // Torso base silhouette
  g.fillStyle = '#0f172a';
  g.fillRect(f.torsoX - 1, f.torsoY - 1, f.torsoW + 2, f.torsoH + 2);
  g.fillStyle = cls.color;
  g.fillRect(f.torsoX, f.torsoY, f.torsoW, f.torsoH);
  g.fillStyle = 'rgba(255,255,255,0.2)';
  g.fillRect(f.torsoX + 1, f.torsoY, f.torsoW - 2, 2);
  g.fillStyle = darkArmor;
  g.fillRect(f.torsoX, f.torsoY + 7, f.torsoW, 3);
  g.fillStyle = '#fbbf24';
  if (isSide) {
    g.fillRect(f.torsoX + f.torsoW - 4, f.torsoY + 7, 4, 2);
  } else {
    g.fillRect(18, f.torsoY + 7, 4, 2);
  }

  // Equipped Tier 1–5 chestplate
  drawClassArmorLayers(g, cls.id, wide, slots, 'body', f);

  // Equipped Tier 1–5 belt / girdle (over waist)
  drawClassArmorLayers(g, cls.id, wide, slots, 'belt', f);

  // Equipped Tier 1–5 neck clasp on back view (front/side drawn after head/beard)
  if (isBack) {
    drawClassArmorLayers(g, cls.id, wide, slots, 'neck', f);
  }

  // Foreground arm (side view)
  if (isSide) {
    g.fillStyle = '#0f172a';
    g.fillRect(f.armLX - 1, f.armLY, 5, 8);
    g.fillStyle = cls.color;
    g.fillRect(f.armLX, f.armLY, 3, 5);
    g.fillStyle = race.cyber ? '#f59e0b' : race.skin;
    g.fillRect(f.armLX, f.armLY + 5, 3, 3);
  }

  // Equipped Tier 1–5 wrist bracers & hands gauntlets
  drawClassArmorLayers(g, cls.id, wide, slots, 'wrist', f);
  drawClassArmorLayers(g, cls.id, wide, slots, 'hands', f);

  // Base class torso accents & shields (only when chest/shoulders aren't overridden)
  const id = cls.id;
  if (slots[2] === 0 && !isBack) {
    if (id === 'deathknight') {
      g.fillStyle = '#38bdf8';
      g.fillRect(isSide ? f.torsoX + f.torsoW - 4 : 18, f.torsoY + 2, 4, 3);
    } else if (id === 'paladin') {
      g.fillStyle = '#f8fafc';
      const cx = isSide ? f.torsoX + f.torsoW - 3 : 19;
      g.fillRect(cx, f.torsoY + 1, 2, 6);
      g.fillRect(cx - 2, f.torsoY + 3, 6, 2);
    } else if (id === 'monk') {
      g.fillStyle = '#f59e0b';
      g.fillRect(f.torsoX, f.torsoY + 6, f.torsoW, 2);
    }
  }
  if (id === 'warrior' && !isSide) {
    // Iconic kite shield on left arm
    const sx = isBack ? f.armLX - 3 : f.armLX - 4;
    const sy = f.armLY + 1;
    g.fillStyle = '#0f172a';
    g.fillRect(sx - 1, sy - 1, 8, 11);
    g.fillStyle = '#64748b';
    g.fillRect(sx, sy, 6, 9);
    g.fillStyle = '#b91c1c';
    g.fillRect(sx + 1, sy + 2, 4, 5);
  }

  // Base sculpted pauldrons (when slot 1 is empty)
  if (slots[1] === 0) {
    const drawBaseSh = (x: number, y: number, w: number) => {
      g.fillStyle = '#0f172a';
      g.fillRect(x - 1, y - 1, w + 2, 7);
      g.fillStyle = cls.color;
      g.fillRect(x, y, w, 5);
      g.fillStyle = '#fde68a';
      g.fillRect(x, y, w, 2);
    };
    if (isSide) {
      drawBaseSh(f.shRX, f.shRY, 5);
      drawBaseSh(f.shLX, f.shLY, 6);
    } else {
      drawBaseSh(f.shLX, f.shLY, 6);
      drawBaseSh(f.shRX, f.shRY, 6);
    }
  }

  // Back view cloak/wings/tail layer OVER back torso so back silhouette reads crisply
  if (isBack) {
    drawClassArmorLayers(g, cls.id, wide, slots, 'back', f);
    if (race.wings) {
      const isFeathered = race.wingStyle === 'feathered';
      drawRaceWings(
        g,
        view,
        frame,
        isFeathered ? '#f8fafc' : '#0f766e',
        isFeathered ? '#38bdf8' : '#2dd4bf',
        f.torsoY,
        wide,
        race.wingStyle
      );
    }
    if (classId === 'demonhunter') drawRaceWings(g, view, frame, '#312e81', '#a855f7', f.torsoY - 1, wide);
    if (race.tail) drawRaceTail(g, race, view, frame, f.torsoY);
  }

  // Head + race anatomy (horns/antlers/ears/beard/tusks/snout/bone/quills)
  drawRaceHeadDetails(g, race, cls.id, view, f.headX, f.headY, f.headW, f.headH);

  // Equipped Tier 1–5 neck / pendant & gorget clasp (drawn above beards on front/side)
  if (!isBack) {
    drawClassArmorLayers(g, cls.id, wide, slots, 'neck', f);
  }

  // Base class headwear (when slot 0 helm is empty)
  if (slots[0] === 0) {
    const hx = f.headX;
    const hy = f.headY;
    const hw = f.headW;
    const metal = id === 'paladin' ? '#fde68a' : id === 'deathknight' ? '#334155' : '#94a3b8';
    const notch = f.raceHasHorns || f.raceHasAntlers;

    if (['warrior', 'paladin', 'deathknight'].includes(id)) {
      g.fillStyle = metal;
      g.fillRect(hx - 1, hy - 1, hw + 2, isBack ? 9 : 5);
      if (!isBack && !isSide) {
        g.fillRect(hx - 1, hy + 4, 3, 6);
        g.fillRect(hx + hw - 2, hy + 4, 3, 6);
      } else if (isSide) {
        g.fillRect(hx - 1, hy + 3, 4, 7);
      }
      g.fillStyle = cls.color;
      g.fillRect(isSide ? hx + 3 : 19, hy - 3, 2, 3);
      if (id === 'deathknight' && !notch) {
        g.fillStyle = '#e2e8f0';
        if (isSide) g.fillRect(hx + 2, hy - 5, 2, 4);
        else {
          g.fillRect(hx - 2, hy - 4, 2, 5);
          g.fillRect(hx + hw, hy - 4, 2, 5);
        }
      }
    } else if (id === 'mage') {
      g.fillStyle = '#1d4ed8';
      g.fillRect(hx - 3, hy + 1, hw + 6, 3);
      g.fillRect(hx + 1, hy - 2, hw - 2, 3);
      g.fillRect(hx + 3, hy - 4, hw - 6, 2);
    } else if (id === 'priest' || id === 'warlock' || id === 'rogue') {
      const hoodCol = id === 'warlock' ? '#312e81' : id === 'priest' ? '#f8fafc' : '#1f2937';
      g.fillStyle = hoodCol;
      g.fillRect(hx - 1, hy - 1, hw + 2, isBack ? 10 : 4);
      if (!isBack) {
        if (isSide) g.fillRect(hx - 1, hy + 2, 4, 8);
        else {
          g.fillRect(hx - 1, hy + 2, 3, 8);
          g.fillRect(hx + hw - 2, hy + 2, 3, 8);
        }
        if (id === 'rogue') {
          g.fillStyle = '#1f2937';
          g.fillRect(isSide ? hx + 4 : hx + 1, hy + 7, isSide ? hw - 4 : hw - 2, 4);
        }
      }
      if (id === 'warlock' && !notch) {
        g.fillStyle = '#4ade80';
        if (isSide) g.fillRect(hx + 2, hy - 4, 2, 4);
        else {
          g.fillRect(hx - 2, hy - 4, 2, 4);
          g.fillRect(hx + hw, hy - 4, 2, 4);
        }
      } else if (id === 'priest') {
        g.fillStyle = '#fde047';
        g.fillRect(isSide ? hx + 5 : 18, hy - 1, 4, 1);
      }
    } else if (id === 'hunter') {
      g.fillStyle = '#3f6212';
      g.fillRect(hx, hy - 1, hw, 3);
      g.fillStyle = '#fb923c';
      g.fillRect(isSide ? hx + 1 : hx + hw - 3, hy - 4, 2, 4);
    } else if (id === 'druid' && !notch) {
      g.fillStyle = '#a16207';
      if (isSide) g.fillRect(hx + 2, hy - 4, 2, 4);
      else {
        g.fillRect(hx - 1, hy - 4, 2, 4);
        g.fillRect(hx + hw - 1, hy - 4, 2, 4);
      }
    } else if (id === 'monk') {
      g.fillStyle = '#f59e0b';
      g.fillRect(hx, hy + 1, hw, 2);
    } else if (id === 'demonhunter') {
      g.fillStyle = '#1f2937';
      g.fillRect(hx, hy + 3, hw, 3);
      if (!isBack) {
        g.fillStyle = '#4ade80';
        if (isSide) g.fillRect(hx + hw - 4, hy + 4, 3, 2);
        else {
          g.fillRect(hx + 2, hy + 4, 2, 2);
          g.fillRect(hx + hw - 4, hy + 4, 2, 2);
        }
      }
    } else if (id === 'evoker') {
      g.fillStyle = '#2dd4bf';
      g.fillRect(isSide ? hx + 4 : 19, hy - 4, 2, 4);
    }
  }

  // Equipped Tier 1–5 pauldrons & helm (overrides base silhouettes cleanly)
  drawClassArmorLayers(g, cls.id, wide, slots, 'head', f);

  // Weapon (base or Tier 1–5) integrated with running swing & attack pose
  drawClassArmorLayers(g, cls.id, wide, slots, 'weapon', f);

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
  cape?: string;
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

export function getNpcSprite(
  rawName: string,
  isBoss: boolean,
  dir: CardinalDir = 'down',
  frame: SpriteAnimFrame = 0
): HTMLCanvasElement {
  const name = rawName.trim();
  const key = `${name}__${isBoss ? 'B' : 'M'}__${dir}__${frame}`;
  const cached = npcSpriteCache.get(key);
  if (cached) return cached;

  if (dir === 'left') {
    const rightCanvas = getNpcSprite(name, isBoss, 'right', frame);
    const leftCanvas = mirrorCanvasX(rightCanvas);
    npcSpriteCache.set(key, leftCanvas);
    return leftCanvas;
  }

  const view: 'down' | 'up' | 'side' = dir === 'right' ? 'side' : dir;
  const isBack = view === 'up';
  const isSide = view === 'side';
  const bob = frame === 1 || frame === 3 ? -1 : 0;
  const stride = frame === 1 ? 1 : frame === 3 ? -1 : 0;
  const legL = frame === 1 ? -2 : frame === 3 ? 1 : 0;
  const legR = frame === 3 ? -2 : frame === 1 ? 1 : 0;
  const frontDx = frame === 0 ? 1 : frame === 1 ? 4 : frame === 2 ? 0 : -3;
  const backDx = frame === 0 ? -1 : frame === 1 ? -4 : frame === 2 ? 0 : 3;
  const wingFlap = frame === 1 ? -4 : frame === 3 ? 4 : frame === 2 ? -1 : 0;
  const wag = frame === 1 ? -2 : frame === 3 ? 2 : 0;

  const [c, g] = makeCanvas(SPRITE_SIZE);

  const R = (x: number, y: number, w: number, h: number, col: string) => {
    g.fillStyle = col;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const E = (x: number, y: number, rx: number, ry: number, col: string) => {
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
  };
  const P = (pts: [number, number][], col: string) => {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
    g.fill();
  };
  const eyes = (x: number, y: number, col: string, gap: number) => {
    if (isBack) return;
    R(x, y, 2, 2, col);
    if (!isSide) R(x + gap, y, 2, 2, col);
  };

  // Ground shadow
  R(isSide ? 11 : 8, 34, isSide ? 18 : 24, 4, 'rgba(0,0,0,0.44)');

  const man = (o: ManOpts) => {
    const s = Math.min(4, o.s || 0);
    const sk = o.skin || '#e8b894';
    const bd = o.body || '#475569';
    const t = o.trim || '#fbbf24';
    const lg = o.legs || '#1f2937';
    const tw = (isSide ? 11 : 14) + s * (isSide ? 1 : 2);
    const tx = 20 - Math.floor(tw / 2);
    const ty = 17 + bob;

    // Legs
    if (isSide) {
      R(17 + backDx, 27 + bob, 5, 8, '#0f172a');
      R(18 + frontDx, 27 + bob + (frame === 1 ? -1 : 0), 5, 8, lg);
      R(18 + frontDx, 32 + bob + (frame === 1 ? -1 : 0), 5, 2, t);
    } else {
      R(tx + 1, 27 + bob + legL, 5, 8, lg);
      R(tx + tw - 6, 27 + bob + legR, 5, 8, lg);
    }

    // Boss cape behind body (front/side)
    if (!isBack && (isBoss || o.cape)) {
      const cp = o.cape || bd;
      if (isSide) R(tx - 4 - Math.abs(stride), ty + 1, 6, 15, cp);
    }

    // Torso
    R(tx - 1, ty - 1, tw + 2, 12, '#0f172a');
    R(tx, ty, tw, 10, bd);
    R(tx + 1, ty, tw - 2, 2, 'rgba(255,255,255,0.18)');
    R(tx, ty + 7, tw, 2, t);

    // Arms
    if (isSide) {
      R(tx + tw - 3 + Math.round(backDx * 0.4), ty + 1, 4, 8, sk);
    } else {
      R(tx - 3, ty + 1 + stride * 2, 3, 8, sk);
      R(tx + tw, ty + 1 - stride * 2, 3, 8, sk);
    }

    // Back cape over back torso on 'up'
    if (isBack && (isBoss || o.cape)) {
      const cp = o.cape || bd;
      R(tx - 1, ty, tw + 2, 14, cp);
      R(tx - 1 + wag * 0.4, ty + 12, tw + 2, 2, t);
    }

    // Head
    const hx = isSide ? 15 : 14;
    const hw = isSide ? 11 : 12;
    const hy = 6 + bob;
    R(hx - 1, hy - 1, hw + 2, 12, '#0f172a');
    R(hx, hy, hw, 10, sk);
    if (isBack) R(hx, hy, hw, 8, o.hair || '#334155');

    const h = o.head;
    const mt = o.metal || '#94a3b8';
    if (h === 'bandana') {
      R(hx - 1, hy - 1, hw + 2, 4, '#b91c1c');
      R(hx + (isSide ? -2 : hw), hy + 1, 4, 3, '#b91c1c');
      if (!isBack) R(hx + 1, hy + 7, hw - 2, 3, '#b91c1c');
    } else if (h === 'hood') {
      R(hx - 1, hy - 2, hw + 2, isBack ? 12 : 5, bd);
      if (!isBack) {
        R(hx - 1, hy + 2, 3, 9, bd);
        if (!isSide) R(hx + hw - 2, hy + 2, 3, 9, bd);
      }
    } else if (h === 'helm') {
      R(hx - 1, hy - 2, hw + 2, isBack ? 11 : 5, mt);
      if (!isBack) {
        R(isSide ? hx + 4 : 18, hy - 1, 4, 9, mt);
      } else {
        R(19, hy - 2, 2, 10, t);
      }
    } else if (h === 'tricorn') {
      R(hx - 3, hy + 1, hw + 6, 3, '#1e3a8a');
      R(hx + 1, hy - 2, hw - 2, 4, '#1e3a8a');
      R(hx + 1, hy - 2, hw - 2, 1, t);
    } else if (h === 'mohawk') {
      R(isSide ? hx + 2 : 18, hy - 4, isSide ? 6 : 4, 6, o.hair || '#ef4444');
    } else if (h === 'horns') {
      if (isSide) {
        R(hx + 2, hy - 5, 3, 6, '#e5e7eb');
      } else {
        R(hx - 2, hy - 5, 3, 7, '#e5e7eb');
        R(hx + hw - 1, hy - 5, 3, 7, '#e5e7eb');
      }
    } else if (h === 'crown') {
      R(hx, hy - 2, hw, 3, '#fbbf24');
      R(hx + 1, hy - 5, 2, 3, '#fbbf24');
      R(hx + Math.floor(hw / 2) - 1, hy - 6, 2, 4, '#fbbf24');
      R(hx + hw - 3, hy - 5, 2, 3, '#fbbf24');
    }

    if (o.tusks && !isBack) {
      if (isSide) R(hx + hw - 2, hy + 8, 2, 3, '#fef3c7');
      else {
        R(hx + 2, hy + 8, 2, 3, '#fef3c7');
        R(hx + hw - 4, hy + 8, 2, 3, '#fef3c7');
      }
    }
    if (o.ears) {
      if (isSide) R(hx - 4, hy + 3, 4, 2, sk);
      else {
        R(hx - 4, hy + 3, 4, 2, sk);
        R(hx + hw, hy + 3, 4, 2, sk);
      }
    }
    eyes(isSide ? hx + hw - 4 : hx + 2, hy + 4, o.eye || '#111827', hw - 6);

    // Animated held weapon
    const wx = isSide ? tx + tw + 1 + Math.round(backDx * 0.4) : tx + tw + 2;
    const wy = ty + 4 - stride * 2;
    const w = o.wep;
    if (w === 'axe') {
      R(wx, wy - 7, 2, 18, '#78350f');
      R(wx - 1, wy - 10, 6, 7, '#cbd5e1');
    } else if (w === 'dagger') {
      R(wx, wy - 2, 2, 9, '#e2e8f0');
      R(wx - 1, wy + 6, 4, 2, '#92400e');
    } else if (w === 'staff') {
      R(wx, wy - 11, 2, 23, '#78350f');
      E(wx + 1, wy - 11, 3.2, 3.2, o.orb || '#a855f7');
    } else if (w === 'sword') {
      R(wx, wy - 10, 2, 18, isBoss ? '#7dd3fc' : '#e2e8f0');
      R(wx - 2, wy + 7, 6, 2, '#92400e');
    } else if (w === 'club') {
      R(wx, wy - 7, 3, 18, '#78350f');
      R(wx - 1, wy - 11, 5, 7, '#a16207');
    } else if (w === 'pick') {
      R(wx, wy - 8, 2, 20, '#78350f');
      R(wx - 3, wy - 9, 8, 3, '#94a3b8');
    }
  };

  const quad = (o: QuadOpts) => {
    const bd = o.body;
    const d = 'rgba(0,0,0,0.38)';
    if (isSide) {
      // Side profile with diagonal trotting legs
      const f1 = frame === 1 ? 3 : frame === 3 ? -3 : 0;
      const f2 = frame === 1 ? -3 : frame === 3 ? 3 : 0;
      R(9 + f2, 25 + bob, 3, 9, d);
      R(13 + f1, 26 + bob, 3, 8, bd);
      R(21 + f2, 25 + bob, 3, 9, d);
      R(25 + f1, 26 + bob, 3, 8, bd);
      if (o.tail) R(2, 18 + bob + Math.round(wag * 0.5), 7, 3, o.tail);
      R(7, 17 + bob, 20, 10, bd);
      R(7, 23 + bob, 20, 4, d);
      if (o.belly) R(10, 23 + bob, 14, 3, o.belly);
      if (o.mane) R(20, 12 + bob, 7, 12, o.mane);
      R(24, 12 + bob, 9, 9, bd);
      R(25, 10 + bob, 2, 3, bd);
      R(29, 10 + bob, 2, 3, bd);
      R(31, 16 + bob, 4, 4, o.snout || bd);
      if (o.tusk) R(31, 19 + bob, 2, 4, '#fef3c7');
      if (o.horn) {
        R(26, 7 + bob, 2, 5, '#e5e7eb');
        R(30, 7 + bob, 2, 5, '#e5e7eb');
      }
      R(28, 14 + bob, 2, 2, o.eye || '#fef08a');
      if (o.spots) {
        for (let i = 0; i < 4; i++) R(9 + i * 4, 18 + bob + (i % 2) * 3, 2, 2, o.spots);
      }
      if (o.stripe) {
        for (let i = 0; i < 4; i++) R(9 + i * 4, 17 + bob, 2, 7, o.stripe);
      }
    } else {
      // Front ('down') or Back ('up') quadruped
      R(12, 26 + bob + legL, 4, 8, d);
      R(24, 26 + bob + legR, 4, 8, d);
      R(11, 16 + bob, 18, 12, bd);
      if (o.belly && !isBack) R(14, 22 + bob, 12, 5, o.belly);
      if (o.mane) R(12, 11 + bob, 16, 8, o.mane);
      if (isBack) {
        if (o.tail) R(18 + wag, 20 + bob, 4, 8, o.tail);
        R(14, 12 + bob, 12, 7, bd);
      } else {
        R(13, 11 + bob, 14, 11, bd);
        R(14, 9 + bob, 3, 3, bd);
        R(23, 9 + bob, 3, 3, bd);
        R(16, 17 + bob, 8, 5, o.snout || bd);
        if (o.tusk) {
          R(14, 19 + bob, 2, 4, '#fef3c7');
          R(24, 19 + bob, 2, 4, '#fef3c7');
        }
        if (o.horn) {
          R(11, 6 + bob, 2, 6, '#e5e7eb');
          R(27, 6 + bob, 2, 6, '#e5e7eb');
        }
        eyes(15, 14 + bob, o.eye || '#fef08a', 8);
      }
    }
  };

  const bug = (o: {
    body: string;
    leg: string;
    head?: string;
    eye?: string;
    sting?: string;
    wings?: number;
    fangs?: number;
  }) => {
    g.strokeStyle = o.leg;
    g.lineWidth = 2;
    const step = frame === 1 ? 2 : frame === 3 ? -2 : 0;
    for (let i = 0; i < 4; i++) {
      const s = i % 2 === 0 ? step : -step;
      if (isSide) {
        const lx = 11 + i * 5;
        g.beginPath();
        g.moveTo(lx, 24 + bob);
        g.lineTo(lx - 2 + s, 34);
        g.stroke();
      } else {
        const ly = 18 + i * 3 + bob;
        g.beginPath();
        g.moveTo(11, ly);
        g.lineTo(4, ly + 5 + s);
        g.moveTo(29, ly);
        g.lineTo(36, ly + 5 - s);
        g.stroke();
      }
    }
    if (isSide) {
      E(13, 21 + bob, 9, 6, o.body);
      E(25, 21 + bob, 6, 5, o.head || o.body);
      eyes(27, 19 + bob, o.eye || '#ef4444', 0);
      if (o.sting) {
        R(4, 11 + bob + wag * 0.5, 4, 11, o.body);
        R(3, 8 + bob + wag * 0.5, 4, 4, o.sting);
      }
      if (o.wings) {
        E(14, 13 + bob + wingFlap * 0.6, 8, 4, 'rgba(186,230,253,0.75)');
      }
      if (o.fangs) R(30, 23 + bob, 2, 4, '#f8fafc');
    } else {
      E(20, 21 + bob, 9, 8, o.body);
      if (!isBack) {
        E(20, 14 + bob, 7, 5, o.head || o.body);
        eyes(16, 13 + bob, o.eye || '#ef4444', 6);
        if (o.fangs) {
          R(16, 18 + bob, 2, 4, '#f8fafc');
          R(22, 18 + bob, 2, 4, '#f8fafc');
        }
      } else if (o.sting) {
        R(18, 8 + bob + wag * 0.4, 4, 10, o.body);
        R(18, 6 + bob + wag * 0.4, 4, 3, o.sting);
      }
      if (o.wings) {
        E(11, 16 + bob + wingFlap * 0.5, 8, 4, 'rgba(186,230,253,0.7)');
        E(29, 16 + bob + wingFlap * 0.5, 8, 4, 'rgba(186,230,253,0.7)');
      }
    }
  };

  const dragon = (o: {
    body: string;
    wing: string;
    accent: string;
    belly?: string;
    eye?: string;
    fire?: number;
  }) => {
    if (isSide) {
      P([[16, 18 + bob], [5, 6 + wingFlap], [9, 18 + Math.round(wingFlap * 0.3)]], o.wing);
      R(3, 25 + bob + Math.round(wag * 0.5), 11, 4, o.body);
      R(2, 23 + bob + Math.round(wag * 0.5), 4, 3, o.accent);
      E(18, 22 + bob, 9, 6, o.body);
      E(19, 25 + bob, 6, 3, o.belly || o.accent);
      R(23, 10 + bob, 6, 9, o.body);
      R(27, 12 + bob, 9, 5, o.body);
      R(25, 6 + bob, 2, 5, o.accent);
      R(28, 6 + bob, 2, 5, o.accent);
      R(27, 13 + bob, 2, 2, o.eye || '#fef08a');
      if (o.fire) R(35, 13 + bob, 3, 3, '#fb923c');
    } else {
      P([[18, 17 + bob], [2, 6 + wingFlap], [5, 20], [14, 24]], o.wing);
      P([[22, 17 + bob], [38, 6 + wingFlap], [35, 20], [26, 24]], o.wing);
      if (isBack) {
        R(18 + wag, 26 + bob, 4, 8, o.body);
        R(18 + wag, 31 + bob, 4, 3, o.accent);
      }
      E(20, 22 + bob, 8, 7, o.body);
      if (!isBack) E(20, 24 + bob, 5, 4, o.belly || o.accent);
      R(16, 9 + bob, 8, 9, o.body);
      R(14, 5 + bob, 2, 5, o.accent);
      R(24, 5 + bob, 2, 5, o.accent);
      if (!isBack) {
        eyes(17, 12 + bob, o.eye || '#fef08a', 4);
        if (o.fire) R(18, 16 + bob, 4, 3, '#fb923c');
      } else {
        R(19, 10 + bob, 2, 14, o.accent);
      }
    }
  };

  const golem = (o: { body: string; dark: string; glow: string; crack?: number }) => {
    const bw = isSide ? 16 : 22;
    const bx = 20 - Math.floor(bw / 2);
    const by = 11 + bob;
    R(bx - 1, by - 1, bw + 2, 21, o.dark);
    R(bx + 1, by, bw - 2, 19, o.body);
    R(bx + 2, by + 1, bw - 4, 3, 'rgba(255,255,255,0.2)');
    if (isSide) {
      R(14 + backDx, 29 + bob, 6, 6, o.dark);
      R(19 + frontDx, 29 + bob, 6, 6, o.dark);
      R(22, by + 4 + stride * 2, 6, 13, o.dark);
      R(23, by + 5 + stride * 2, 4, 10, o.body);
      R(bx + bw - 5, by + 5, 3, 3, o.glow);
    } else {
      R(bx - 5, by + 3 + stride * 2, 5, 14, o.dark);
      R(bx + bw, by + 3 - stride * 2, 5, 14, o.dark);
      R(bx - 4, by + 4 + stride * 2, 3, 11, o.body);
      R(bx + bw + 1, by + 4 - stride * 2, 3, 11, o.body);
      R(12, 29 + bob + legL, 6, 6, o.dark);
      R(22, 29 + bob + legR, 6, 6, o.dark);
      if (!isBack) {
        R(14, by + 5, 3, 3, o.glow);
        R(23, by + 5, 3, 3, o.glow);
        R(18, by + 11, 4, 6, o.glow);
      } else {
        R(18, by + 7, 4, 8, o.glow);
      }
    }
    if (o.crack) {
      for (let i = 0; i < 4; i++) R(bx + 2 + i * 4, by + 8 + (i % 2) * 4, 1, 5, o.glow);
    }
  };

  const fish = (o: { body: string; belly: string; fin: string; trident?: number }) => {
    const fw = isSide ? 12 : 14;
    const fx = 20 - Math.floor(fw / 2);
    const fy = 14 + bob;
    if (isSide) {
      R(16 + backDx, 29 + bob, 5, 5, o.fin);
      R(20 + frontDx, 29 + bob, 5, 5, o.fin);
      R(fx - 3, fy - 4, 5, 12, o.fin);
    } else {
      R(13, 29 + bob + legL, 5, 5, o.fin);
      R(22, 29 + bob + legR, 5, 5, o.fin);
      R(17, 5 + bob, 6, 8, o.fin);
      if (isBack) R(18, fy + 2, 4, 11, o.fin);
    }
    R(fx - 1, fy - 1, fw + 2, 17, '#0f172a');
    R(fx, fy, fw, 15, o.body);
    if (!isBack) {
      R(fx + 2, fy + 2, fw - 4, 9, o.belly);
      if (isSide) {
        E(fx + fw - 3, fy + 1, 3.2, 3.2, '#fef9c3');
        R(fx + fw - 2, fy, 2, 2, '#111');
      } else {
        E(16, fy + 1, 3, 3, '#fef9c3');
        E(24, fy + 1, 3, 3, '#fef9c3');
        R(15, fy, 2, 2, '#111');
        R(23, fy, 2, 2, '#111');
        R(17, fy + 6, 6, 2, '#111');
      }
    }
    if (o.trident) {
      const tx = fx + fw + 3;
      R(tx, 6 + bob - stride, 2, 27, '#9ca3af');
      R(tx - 2, 5 + bob - stride, 6, 2, '#9ca3af');
      R(tx - 2, 5 + bob - stride, 1, 4, '#9ca3af');
      R(tx + 3, 5 + bob - stride, 1, 4, '#9ca3af');
    }
  };

  const wisp = (o: { a: string }) => {
    const wy = 19 + bob * 2;
    const wx = 20 + (isSide ? Math.sin(frame * 1.5) * 1.5 : 0);
    E(wx, wy, 13, 13, o.a + '44');
    E(wx, wy, 9.5, 9.5, o.a + '88');
    E(wx, wy, 6.5, 6.5, o.a);
    E(wx, wy, 3.5, 3.5, '#ffffff');
    if (isSide) R(wx - 12, wy + 2 + wag * 0.5, 6, 3, o.a + '99');
    if (!isBack) eyes(isSide ? wx + 2 : wx - 4, wy - 2, '#111', 6);
  };

  const tree = (o: { leaf: string }) => {
    const by = 14 + bob;
    if (isSide) {
      R(15 + backDx, 28 + bob, 4, 7, '#5c2d0e');
      R(20 + frontDx, 28 + bob, 4, 7, '#78350f');
    } else {
      R(14, 28 + bob + legL, 5, 7, '#78350f');
      R(21, 28 + bob + legR, 5, 7, '#78350f');
    }
    R(14, by, 12, 16, '#78350f');
    E(20, by - 2, 11, 8, o.leaf);
    E(12, by + 2, 7, 6, o.leaf);
    E(28, by + 2, 7, 6, o.leaf);
    if (!isBack) {
      eyes(isSide ? 22 : 16, by + 6, '#fde047', 6);
      if (!isSide) R(18, by + 11, 4, 2, '#111');
    }
  };

  const shroom = (o: { cap: string }) => {
    const sy = 18 + bob;
    if (isSide) {
      R(16 + backDx, 29 + bob, 4, 6, '#d6d3d1');
      R(20 + frontDx, 29 + bob, 4, 6, '#e7e5e4');
    } else {
      R(15, 29 + bob + legL, 4, 6, '#e7e5e4');
      R(21, 29 + bob + legR, 4, 6, '#e7e5e4');
    }
    R(15, sy, 10, 12, '#e7e5e4');
    g.fillStyle = o.cap;
    g.beginPath();
    g.arc(20, sy + 2, 13, Math.PI, 0);
    g.fill();
    R(12, sy - 6, 3, 3, '#f8fafc');
    R(22, sy - 8, 4, 4, '#f8fafc');
    R(17, sy - 3, 2, 2, '#f8fafc');
    if (!isBack) eyes(isSide ? 22 : 16, sy + 4, '#111', 6);
  };

  const bird = (o: { body: string; wing?: string | null }) => {
    const wc = o.wing || o.body;
    if (isSide) {
      P([[16, 17 + bob], [5, 7 + wingFlap], [9, 21]], wc);
      R(6, 20 + bob, 7, 4, wc);
      R(12, 15 + bob, 13, 10, o.body);
      R(23, 10 + bob, 7, 7, o.body);
      R(29, 13 + bob, 6, 3, '#f59e0b');
      R(26, 12 + bob, 2, 2, '#111');
      R(15 + backDx, 25 + bob, 2, 7, '#f59e0b');
      R(20 + frontDx, 25 + bob, 2, 7, '#f59e0b');
    } else {
      P([[14, 17 + bob], [2, 8 + wingFlap], [6, 22]], wc);
      P([[26, 17 + bob], [38, 8 + wingFlap], [34, 22]], wc);
      R(14, 15 + bob, 12, 11, o.body);
      R(16, 9 + bob, 8, 7, o.body);
      if (!isBack) {
        R(18, 14 + bob, 4, 4, '#f59e0b');
        eyes(17, 11 + bob, '#111', 4);
      } else {
        R(16, 24 + bob, 8, 5, wc);
      }
      R(15, 26 + bob + legL, 2, 6, '#f59e0b');
      R(23, 26 + bob + legR, 2, 6, '#f59e0b');
    }
  };

  const centaur = (o: { horse: string; skin: string; hair: string; cloth: string }) => {
    if (isSide) {
      const f1 = frame === 1 ? 3 : frame === 3 ? -3 : 0;
      const f2 = -f1;
      R(6 + f2, 26 + bob, 3, 8, 'rgba(0,0,0,0.35)');
      R(11 + f1, 27 + bob, 3, 7, o.horse);
      R(18 + f2, 26 + bob, 3, 8, 'rgba(0,0,0,0.35)');
      R(22 + f1, 27 + bob, 3, 7, o.horse);
      R(5, 19 + bob, 20, 8, o.horse);
      R(2, 20 + bob + wag * 0.5, 4, 4, o.hair);
      R(19, 10 + bob, 9, 10, o.skin);
      R(19, 12 + bob, 9, 6, o.cloth);
      R(20, 3 + bob, 7, 7, o.skin);
      R(19, 2 + bob, 8, 3, o.hair);
      R(24, 6 + bob, 2, 2, '#111');
      R(29, 9 + bob, 2, 18, '#78350f');
      R(28, 7 + bob, 4, 3, '#cbd5e1');
    } else {
      R(12, 26 + bob + legL, 4, 8, 'rgba(0,0,0,0.35)');
      R(24, 26 + bob + legR, 4, 8, 'rgba(0,0,0,0.35)');
      R(11, 19 + bob, 18, 9, o.horse);
      if (isBack) R(18 + wag, 22 + bob, 4, 7, o.hair);
      R(14, 10 + bob, 12, 10, o.skin);
      R(14, 12 + bob, 12, 6, o.cloth);
      R(15, 3 + bob, 10, 7, o.skin);
      R(14, 2 + bob, 12, isBack ? 6 : 3, o.hair);
      if (!isBack) eyes(17, 6 + bob, '#111', 4);
      R(28, 8 + bob, 2, 19, '#78350f');
      R(27, 6 + bob, 4, 3, '#cbd5e1');
    }
  };

  const eyeBoss = () => {
    const wy = 19 + bob;
    E(20, wy, 14, 11, '#fde68a');
    if (isBack) {
      // Thick armored carapace back of C'Thun
      E(20, wy, 12, 9, '#92400e');
      R(16, wy - 5, 8, 10, '#78350f');
    } else {
      const ix = isSide ? 25 : 20;
      E(ix, wy, isSide ? 6 : 8, 8, '#7e22ce');
      R(ix - 1, wy - 5, 3, 10, '#111');
      R(ix - 3, wy - 3, 2, 2, '#f0abfc');
    }
    g.strokeStyle = '#7e22ce';
    g.lineWidth = 2.5;
    for (let i = 0; i < 5; i++) {
      const sway = (i % 2 === 0 ? wag : -wag) * 1.2;
      g.beginPath();
      g.moveTo(9 + i * 5.5, wy + 8);
      g.lineTo(8 + i * 5.5 + sway, 36);
      g.stroke();
    }
  };

  const L = name.toLowerCase();
  const rules: [RegExp, () => void][] = [
    // Zone bosses
    [/hogger/, () => man({ skin: '#b45309', body: '#7c2d12', ears: 1, wep: 'club', s: 3, eye: '#fde047', cape: '#7f1d1d' })],
    [/vancleef/, () => man({ head: 'bandana', body: '#7f1d1d', wep: 'dagger', cape: '#450a0a' })],
    [/mor.?ladim/, () => man({ skin: '#e5e7eb', body: '#581c87', head: 'hood', wep: 'sword', eye: '#a855f7', s: 2, cape: '#312e81' })],
    [/hakkar/, () => dragon({ body: '#15803d', wing: '#7f1d1d', accent: '#fbbf24', belly: '#bef264', eye: '#ef4444' })],
    [/ragnaros/, () => {
      golem({ body: '#ea580c', dark: '#7c2d12', glow: '#fde047', crack: 1 });
      P([[12, 10 + bob], [14, 1 + bob], [17, 9 + bob], [20, 0 + bob], [23, 9 + bob], [26, 1 + bob], [28, 10 + bob]], '#fb923c');
    }],
    [/gazlowe/, () => man({ skin: '#65a30d', body: '#a16207', head: 'mohawk', hair: '#f97316', wep: 'pick', ears: 1 })],
    [/mankrik/, () => man({ skin: '#4d7c0f', body: '#78350f', head: 'mohawk', hair: '#111', tusks: 1, wep: 'axe', s: 3 })],
    [/grommash/, () => man({ skin: '#9a3412', body: '#1f2937', head: 'horns', tusks: 1, wep: 'axe', s: 3, eye: '#ef4444', cape: '#7f1d1d' })],
    [/pharaoh|sandfury/, () => man({ skin: '#2dd4bf', body: '#fde68a', head: 'crown', tusks: 1, wep: 'staff', orb: '#38bdf8', cape: '#0e7490' })],
    [/c.?thun/, eyeBoss],
    [/magtheridon/, () => man({ skin: '#c2410c', body: '#451a03', head: 'horns', s: 4, eye: '#fde047', cape: '#7c2d12' })],
    [/vashj/, () => fish({ body: '#0e7490', belly: '#67e8f9', fin: '#a5f3fc', trident: 1 })],
    [/kilrogg/, () => man({ skin: '#b91c1c', body: '#292524', tusks: 1, wep: 'axe', s: 3, eye: '#fde047', cape: '#7f1d1d' })],
    [/malygos/, () => dragon({ body: '#2563eb', wing: '#1d4ed8', accent: '#e0f2fe', belly: '#93c5fd' })],
    [/raszageth/, () => dragon({ body: '#4f46e5', wing: '#1e3a8a', accent: '#fde047', belly: '#a5b4fc' })],
    [/lich king/, () => man({ skin: '#bae6fd', body: '#1e293b', metal: '#64748b', head: 'helm', wep: 'sword', eye: '#38bdf8', s: 2, trim: '#38bdf8', cape: '#0f172a' })],
    [/therazane/, () => golem({ body: '#7c3aed', dark: '#475569', glow: '#c084fc', crack: 1 })],
    [/sha of doubt/, () => wisp({ a: '#6d28d9' })],
    [/nalak/, () => golem({ body: '#3b82f6', dark: '#1e3a8a', glow: '#fde047', crack: 1 })],
    [/blackhand/, () => man({ skin: '#44403c', body: '#0f172a', metal: '#1c1917', head: 'helm', wep: 'axe', s: 4, eye: '#f97316', trim: '#f97316', cape: '#7c2d12' })],
    [/gul.?dan/, () => man({ skin: '#16a34a', body: '#3b0764', head: 'hood', wep: 'staff', orb: '#4ade80', tusks: 1, eye: '#4ade80', cape: '#1e1b4b' })],
    [/rastakhan/, () => man({ skin: '#0f766e', body: '#7f1d1d', head: 'crown', wep: 'staff', orb: '#fbbf24', tusks: 1, ears: 1, s: 2, cape: '#fbbf24' })],
    [/ashvane/, () => fish({ body: '#4338ca', belly: '#a5b4fc', fin: '#c7d2fe', trident: 1 })],
    [/ansurek/, () => bug({ body: '#4c1d95', leg: '#2e1065', eye: '#f0abfc', fangs: 1 })],
    // Shadowlands Zone bosses
    [/arbiter/, () => {
      man({ skin: '#cbd5e1', body: '#1e293b', metal: '#fbbf24', head: 'crown', wep: 'staff', orb: '#38bdf8', eye: '#38bdf8', s: 3, trim: '#fbbf24', cape: '#0f172a' });
    }],
    [/devos/, () => {
      dragon({ body: '#1e293b', wing: '#4f46e5', accent: '#38bdf8', belly: '#94a3b8', eye: '#c084fc' });
    }],
    [/krexus/, () => man({ skin: '#4d7c0f', body: '#1f2937', metal: '#475569', head: 'helm', wep: 'axe', eye: '#84cc16', s: 4, trim: '#84cc16', cape: '#14532d' })],
    [/mueh.?zala/, () => man({ skin: '#38bdf8', body: '#1e1b4b', head: 'hood', tusks: 1, wep: 'staff', orb: '#818cf8', eye: '#f43f5e', s: 3, trim: '#c084fc', cape: '#0f172a' })],
    [/denathrius/, () => man({ skin: '#e2e8f0', body: '#450a0a', head: 'horns', wep: 'sword', eye: '#ef4444', s: 3, trim: '#fbbf24', cape: '#7f1d1d' })],
    [/jailer/, () => man({ skin: '#94a3b8', body: '#0f172a', metal: '#475569', head: 'helm', wep: 'axe', eye: '#2dd4bf', s: 4, trim: '#2dd4bf', cape: '#1e293b' })],
    // Dungeon bosses (all 23)
    [/goldtooth/, () => {
      man({ skin: '#a16207', body: '#78350f', wep: 'pick', eye: '#fde047', s: 2, trim: '#fbbf24' });
      R(isSide ? 19 : 19, 1 + bob, 2, 5, '#fef3c7');
      R(19, bob, 2, 2, '#fb923c');
    }],
    [/mr\.?\s*smite/, () => man({ skin: '#a16207', body: '#7f1d1d', head: 'bandana', wep: 'axe', s: 4, tusks: 1, cape: '#450a0a' })],
    [/emeriss/, () => dragon({ body: '#15803d', wing: '#14532d', accent: '#86efac', belly: '#bef264', eye: '#4ade80' })],
    [/venoxis/, () => fish({ body: '#15803d', belly: '#bef264', fin: '#fbbf24', trident: 1 })],
    [/thaurissan/, () => man({ skin: '#94a3b8', body: '#450a0a', head: 'crown', wep: 'axe', s: 2, eye: '#fb923c', trim: '#fbbf24', cape: '#7c2d12' })],
    [/taragaman/, () => man({ skin: '#b91c1c', body: '#450a0a', head: 'horns', wep: 'sword', s: 4, eye: '#fde047', cape: '#7c2d12' })],
    [/mutanus/, () => fish({ body: '#0284c7', belly: '#7dd3fc', fin: '#facc15', trident: 1 })],
    [/aku.?mai/, () => dragon({ body: '#0e7490', wing: '#164e63', accent: '#67e8f9', belly: '#a5f3fc', eye: '#f43f5e' })],
    [/ukorz|sandscalp/, () => man({ skin: '#0f766e', body: '#a16207', head: 'crown', tusks: 1, ears: 1, wep: 'sword', s: 3, trim: '#fbbf24', cape: '#78350f' })],
    [/vazruden/, () => man({ skin: '#7c2d12', body: '#1e293b', head: 'helm', wep: 'axe', s: 3, eye: '#ef4444', cape: '#7f1d1d' })],
    [/quagmirran/, () => tree({ leaf: '#4d7c0f' })],
    [/murmur/, () => wisp({ a: '#38bdf8' })],
    [/keristrasza/, () => dragon({ body: '#dc2626', wing: '#991b1b', accent: '#fde047', belly: '#fca5a5', fire: 1 })],
    [/tyrannus/, () => man({ skin: '#cbd5e1', body: '#1e293b', metal: '#475569', head: 'helm', wep: 'axe', s: 4, eye: '#38bdf8', trim: '#38bdf8', cape: '#0f172a' })],
    [/ozruk/, () => golem({ body: '#78716c', dark: '#292524', glow: '#38bdf8', crack: 1 })],
    [/liu flameheart/, () => dragon({ body: '#10b981', wing: '#047857', accent: '#fde047', belly: '#6ee7b7', fire: 1 })],
    [/taran zhu/, () => man({ skin: '#f8fafc', body: '#0f172a', head: 'bandana', wep: 'staff', orb: '#2dd4bf', s: 2, trim: '#ef4444', cape: '#1e293b' })],
    [/gug.?rokk/, () => man({ skin: '#b45309', body: '#450a0a', head: 'horns', wep: 'staff', orb: '#f97316', s: 4, eye: '#fb923c', cape: '#7c2d12' })],
    [/melandrus/, () => man({ skin: '#7c3aed', body: '#1e1b4b', head: 'hood', ears: 1, wep: 'sword', s: 2, eye: '#e879f9', trim: '#e879f9', cape: '#312e81' })],
    [/yazma/, () => bug({ body: '#581c87', leg: '#3b0764', head: '#fbbf24', eye: '#f43f5e', fangs: 1 })],
    [/harlan sweete/, () => man({ skin: '#e8b894', body: '#7f1d1d', head: 'tricorn', wep: 'sword', s: 3, trim: '#fbbf24', cape: '#450a0a' })],
    [/balakar khan/, () => centaur({ horse: '#334155', skin: '#94a3b8', hair: '#0f172a', cloth: '#0284c7' })],
    [/goldie baronbottom/, () => man({ skin: '#65a30d', body: '#ca8a04', head: 'crown', ears: 1, wep: 'club', s: 2, trim: '#fef08a', cape: '#92400e' })],
    // Shadowlands Dungeon bosses
    [/so.?leah/, () => man({ skin: '#cbd5e1', body: '#0e7490', metal: '#fbbf24', head: 'hood', wep: 'staff', orb: '#38bdf8', eye: '#38bdf8', s: 3, trim: '#fbbf24', cape: '#1e293b' })],
    [/kyrian paragon/, () => man({ skin: '#bae6fd', body: '#e2e8f0', metal: '#fbbf24', head: 'crown', wep: 'sword', eye: '#38bdf8', s: 3, trim: '#38bdf8', cape: '#38bdf8' })],
    [/stradama/, () => man({ skin: '#84cc16', body: '#365314', head: 'hood', wep: 'staff', orb: '#a3e635', eye: '#facc15', s: 4, trim: '#bef264', cape: '#1a2e05' })],
    [/general kaal/, () => man({ skin: '#d1d5db', body: '#4c0519', metal: '#9f1239', head: 'helm', wep: 'sword', eye: '#ef4444', s: 3, trim: '#fb7185', cape: '#881337' })],
    [/sylvanas/, () => man({ skin: '#94a3b8', body: '#1e1b4b', head: 'hood', ears: 1, wep: 'dagger', eye: '#2dd4bf', s: 2, trim: '#14b8a6', cape: '#0f172a' })],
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
      R(isSide ? 19 : 19, 1 + bob, 2, 5, '#fef3c7');
      R(19, bob, 2, 2, '#fb923c');
    }],
    [/crab/, () => {
      const cy = 24 + bob;
      const sc = frame === 1 ? 2 : frame === 3 ? -2 : 0;
      E(20, cy, isSide ? 9 : 11, 7, '#dc2626');
      R(isSide ? 28 : 4, cy - 8 - sc * 0.5, 6, 6, '#ef4444');
      if (!isSide) R(30, cy - 8 + sc * 0.5, 6, 6, '#ef4444');
      if (!isBack) eyes(isSide ? 24 : 15, cy - 8, '#111', 8);
      R(10 + sc, cy + 5, 3, 5, '#b91c1c');
      R(27 - sc, cy + 5, 3, 5, '#b91c1c');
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
    [/\broc\b|windroc|harpy|carrion|bird|\bbat\b|skyscreamer|sporebat|owl|hawk|vulture|raven|crow/, () =>
      bird({
        body: /harpy/.test(L) ? '#a21caf' : /windroc/.test(L) ? '#0ea5e9' : /bloodseeker|\bbat\b/.test(L) ? '#7f1d1d' : /sporebat/.test(L) ? '#2563eb' : /skyscreamer/.test(L) ? '#0f766e' : '#92400e',
        wing: /harpy/.test(L) ? '#701a75' : /sporebat/.test(L) ? '#38bdf8' : null,
      }),
    ],
    [/drake|dragon|wyrm|proto|whelp|serpent|hydra/, () =>
      dragon(
        /cinder/.test(L)
          ? { body: '#b91c1c', wing: '#7c2d12', accent: '#fbbf24', fire: 1 }
          : /jade/.test(L)
            ? { body: '#10b981', wing: '#047857', accent: '#fde047', belly: '#6ee7b7' }
            : /hydra/.test(L)
              ? { body: '#0e7490', wing: '#164e63', accent: '#67e8f9' }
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
        s: 4,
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
    [/cultist|zealot|twilight|geomancer|sanctum|shaman|witch doctor|soulpriest|arcanist|spellbinder|confessor|priestess|disciple|warlock|brewer|novice|senator/, () =>
      man({
        head: /witch|shaman|brewer/.test(L) ? 'mohawk' : 'hood',
        skin: /witch|troll|gurubashi|atalai/.test(L) ? '#0f766e' : /brewer/.test(L) ? '#b45309' : '#e8b894',
        body: /sanctum|arcanist|spellbinder/.test(L) ? '#1e293b' : /geomancer|fire|lava|flame/.test(L) ? '#7c2d12' : /gilded|confessor|priestess/.test(L) ? '#92400e' : '#581c87',
        wep: 'staff',
        orb: /sanctum|spellbinder/.test(L) ? '#38bdf8' : /geomancer|flame|brewer/.test(L) ? '#fb923c' : /gilded/.test(L) ? '#fde047' : '#c084fc',
        eye: '#f0abfc',
      }),
    ],
    // Remaining dungeon & zone archetypes
    [/candle|sniffer|goblin|venture|taste tester|woodcarver/, () => {
      man({ skin: /goblin|venture/.test(L) ? '#65a30d' : '#a16207', body: /taste|brewer/.test(L) ? '#7c2d12' : '#78350f', wep: 'pick', ears: 1 });
      if (/candle|sniffer/.test(L)) {
        R(19, 1 + bob, 2, 5, '#fef3c7');
        R(19, bob, 2, 2, '#fb923c');
      }
    }],
    [/cinderbee|bee/, () => bug({ body: '#f59e0b', leg: '#422006', head: '#78350f', wings: 1, sting: '#ea580c', eye: '#111' })],
    [/cobra|saurid/, () => quad({ body: '#15803d', belly: '#bef264', tail: '#15803d', snout: '#a3e635', eye: '#ef4444' })],
    [/snapper|crustacean|bogstrok/, () => {
      const cy = 24 + bob;
      const sc = frame === 1 ? 2 : frame === 3 ? -2 : 0;
      const col = /bogstrok/.test(L) ? '#0f766e' : '#dc2626';
      E(20, cy, isSide ? 9 : 11, 7, col);
      R(isSide ? 28 : 4, cy - 8 - sc * 0.5, 6, 6, '#ef4444');
      if (!isSide) R(30, cy - 8 + sc * 0.5, 6, 6, '#ef4444');
      if (!isBack) eyes(isSide ? 24 : 15, cy - 8, '#111', 8);
      R(10 + sc, cy + 5, 3, 5, '#7f1d1d');
      R(27 - sc, cy + 5, 3, 5, '#7f1d1d');
    }],
    [/eye tentacle|tentacle/, eyeBoss],
    [/overseer|footman|guard|defender|soldier|warrior|bruiser|brute|sulthraze|protector|sentinel|sentry|honor guard|destroyer|anubisath|flayer|marauder|ravager|shredder|stalker|archer|harpooner|drudge|worker|borer|follower|deathbringer|mage-hunter|berserker|balakar|cutwater|blacktooth|anvilrage|ymirjar|stonecore|wastewalker|bloodmaul|fireguard|ironclad/, () =>
      man({
        skin: /ymirjar|rimefang|reanimated/.test(L) ? '#bae6fd' : /anubisath|stonecore|borer|shredder|sentry/.test(L) ? '#94a3b8' : /blacktooth|bleeding|berserker|sulthraze/.test(L) ? '#4d7c0f' : /ethereal/.test(L) ? '#c084fc' : '#e8b894',
        body: /fireguard|lava|bloodmaul|flame/.test(L) ? '#7c2d12' : /azure|mage-hunter|crystalline/.test(L) ? '#1e3a8a' : /reanimated|anubisath/.test(L) ? '#334155' : /shredder|ironclad/.test(L) ? '#78350f' : /blacktooth|cutwater/.test(L) ? '#7f1d1d' : '#475569',
        metal: /anubisath|shredder|sentry|ironclad/.test(L) ? '#d97706' : '#94a3b8',
        head: /berserker|bruiser/.test(L) ? 'mohawk' : /archer|stalker|wastewalker|marauder/.test(L) ? 'hood' : /cutwater/.test(L) ? 'tricorn' : 'helm',
        wep: /archer|harpooner/.test(L) ? 'dagger' : /berserker|bruiser|overseer|destroyer/.test(L) ? 'axe' : 'sword',
        s: /anubisath|destroyer|shredder|bruiser|defender|lava|sulthraze/.test(L) ? 3 : 1,
        eye: /deathbringer|rimefang|reanimated|azure/.test(L) ? '#38bdf8' : /fireguard|lava|bloodmaul/.test(L) ? '#fb923c' : '#fef08a',
      }),
    ],
    [/sha|doubt|hatred|violence|ectoplasm|living water|emerald shade|shambler|anomaly|conduit|bound energy|fiend|druid of the fang|obsidian/, () =>
      /obsidian|shambler/.test(L)
        ? golem({ body: /obsidian/.test(L) ? '#334155' : '#3f6212', dark: '#0f172a', glow: /obsidian/.test(L) ? '#a855f7' : '#84cc16', crack: 1 })
        : wisp({
            a: /water/.test(L) ? '#38bdf8' : /ectoplasm/.test(L) ? '#4ade80' : /emerald|fang/.test(L) ? '#10b981' : /violence|hatred/.test(L) ? '#ef4444' : /sha|doubt|fiend/.test(L) ? '#6d28d9' : '#c084fc',
          }),
    ],
    // Shadowlands zone & dungeon NPCs
    [/broker|cartel|smuggler|portalmancer|attendant|waystone|anima relic/, () =>
      /relic/.test(L)
        ? wisp({ a: '#38bdf8' })
        : man({
            skin: '#cbd5e1',
            body: /smuggler/.test(L) ? '#334155' : /portalmancer/.test(L) ? '#1e3a8a' : '#0f172a',
            metal: '#fbbf24',
            head: /broker|attendant/.test(L) ? 'crown' : 'hood',
            wep: /portalmancer/.test(L) ? 'staff' : /smuggler/.test(L) ? 'dagger' : 'sword',
            orb: '#38bdf8',
            eye: '#38bdf8',
            trim: '#fbbf24',
            s: /attendant|waystone/.test(L) ? 2 : 1,
          }),
    ],
    [/forsworn|kyrian|ascended|praetor|steward|cloudrunner|herald|vanguard|kin-tara|goliath/, () =>
      /cloudrunner/.test(L)
        ? quad({ body: '#e2e8f0', mane: '#38bdf8', tail: '#bae6fd', eye: '#fbbf24', horn: 1 })
        : /goliath/.test(L)
          ? golem({ body: '#475569', dark: '#1e293b', glow: '#38bdf8', crack: 1 })
          : /steward/.test(L)
            ? bird({ body: '#60a5fa', wing: '#e0f2fe' })
            : man({
                skin: /forsworn|dark/.test(L) ? '#64748b' : '#bae6fd',
                body: /forsworn|dark/.test(L) ? '#1e293b' : '#e2e8f0',
                metal: /forsworn|dark/.test(L) ? '#6366f1' : '#fbbf24',
                head: 'helm',
                wep: /herald/.test(L) ? 'staff' : 'sword',
                orb: '#38bdf8',
                eye: /forsworn|dark/.test(L) ? '#a855f7' : '#38bdf8',
                s: /centurion|praetor|vanguard/.test(L) ? 2 : 1,
              }),
    ],
    [/plagueborn|necrolord|blighted|abomination|slime|rotting spine|globgrog/, () =>
      /slime|globgrog/.test(L)
        ? wisp({ a: '#84cc16' })
        : /rotting spine/.test(L)
          ? man({ skin: '#d6d3d1', body: '#365314', head: 'none', wep: 'dagger', eye: '#a3e635' })
          : /abomination/.test(L)
            ? man({ skin: '#65a30d', body: '#3f6212', head: 'none', wep: 'axe', eye: '#fde047', s: 4 })
            : man({ skin: '#84cc16', body: '#27272a', head: 'helm', wep: 'axe', eye: '#a3e635', s: 2 }),
    ],
    [/spriggan|boggart|wildseed|moth|gorm|sylvar|drust|hexxer|manastorm|atal.?ai|risen mask|soulflayer/, () =>
      /moth/.test(L)
        ? bird({ body: '#38bdf8', wing: '#818cf8' })
        : /gorm/.test(L)
          ? bug({ body: '#0284c7', leg: '#0f172a', eye: '#f43f5e', fangs: 1 })
          : /manastorm/.test(L)
            ? golem({ body: '#38bdf8', dark: '#1e3a8a', glow: '#f0abfc' })
            : /spriggan|boggart/.test(L)
              ? shroom({ cap: /boggart/.test(L) ? '#4f46e5' : '#2dd4bf' })
              : /mask/.test(L)
                ? wisp({ a: '#f43f5e' })
                : man({
                    skin: /sylvar/.test(L) ? '#60a5fa' : /atal.?ai/.test(L) ? '#0f766e' : '#312e81',
                    body: /drust|hexxer/.test(L) ? '#1e293b' : '#1e3a8a',
                    head: /sylvar/.test(L) ? 'horns' : 'hood',
                    wep: /hexxer|soulflayer/.test(L) ? 'staff' : 'sword',
                    orb: '#38bdf8',
                    eye: '#38bdf8',
                    tusks: /atal.?ai/.test(L) ? 1 : 0,
                  }),
    ],
    [/venthyr|gargoyle|stoneborn|dredger|sinfall|sanguine|inquisitor|shriekbat/, () =>
      /gargoyle|stoneborn/.test(L)
        ? golem({ body: '#475569', dark: '#1f2937', glow: '#ef4444', crack: 1 })
        : /sinfall hound/.test(L)
          ? quad({ body: '#450a0a', mane: '#ef4444', eye: '#fde047', tail: '#450a0a' })
          : /shriekbat/.test(L)
            ? bird({ body: '#7f1d1d', wing: '#450a0a' })
            : man({
                skin: /dredger/.test(L) ? '#78716c' : '#e2e8f0',
                body: /inquisitor|crimson/.test(L) ? '#7f1d1d' : '#450a0a',
                head: /dredger/.test(L) ? 'none' : 'hood',
                wep: /inquisitor/.test(L) ? 'staff' : /dredger/.test(L) ? 'club' : 'sword',
                orb: '#ef4444',
                eye: '#ef4444',
                cape: '#450a0a',
                s: /dredger|aristocrat/.test(L) ? 2 : 1,
              }),
    ],
    [/mawsworn|soulseeker|stygian|tormented|oathbreaker|soulforged|wailing shade/, () =>
      /soulseeker/.test(L)
        ? quad({ body: '#1e293b', mane: '#2dd4bf', eye: '#2dd4bf', tail: '#0f172a' })
        : /stygian shade|tormented|wailing shade/.test(L)
          ? wisp({ a: '#2dd4bf' })
          : /oathbreaker|soulforged/.test(L)
            ? golem({ body: '#1e293b', dark: '#0f172a', glow: '#2dd4bf', crack: 1 })
            : man({
                skin: '#64748b',
                body: '#0f172a',
                metal: '#334155',
                head: 'helm',
                wep: 'axe',
                eye: '#2dd4bf',
                trim: '#2dd4bf',
                s: 2,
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
