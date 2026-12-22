/**
 * Unique class color identities and bespoke procedural Canvas 2D spell/attack effects
 * for all 13 playable classes.
 */

export type ClassEffectMotif =
  | 'earth'       // Warrior: light brown steel sparks, dust clouds, earthen cracks
  | 'holy'        // Paladin: radiant yellow holy light, sun crosses, golden beams
  | 'arrow'       // Hunter: forest green arrows, fletched wind streaks, target rings
  | 'blood'       // Rogue: blood red razor slashes, dagger arcs, crimson droplets
  | 'radiant'     // Priest: pure white sanctified halos, feathers, starlight
  | 'tri_unholy'  // Unholy Paladin: frost cyan + neon red + unholy green tri-rune
  | 'electric'    // Shaman: dark blue storm arcs, branching lightning bolts
  | 'arcane'      // Mage: arcane violet/magenta/cyan runes, hexagrams, crystals
  | 'soul'        // Necromancer: deep purple soulfire, cursed sigils, spectral wisps
  | 'chi'         // Monk: aquamarine chi spirals, flowing mist ribbons, ripples
  | 'leaves'      // Nature Mage: orange & green falling fluttering leaves, vines
  | 'neon_glaive' // Demon Fighter: dark purple neon double-glaives & chaos rifts
  | 'black_neon'; // Enoker Magi: obsidian black core with razor electric neon rim

export interface ClassEffectTheme {
  classId: string;
  primary: string;
  secondary: string;
  accent: string;
  glow: string;
  /** Visible UI accent color (safe on dark obsidian backgrounds, e.g. Enoker Magi black-neon rim). */
  uiAccent: string;
  /** Optional neon text/box shadow for high-contrast black-neon / neon-glowing classes. */
  uiNeonShadow?: string;
  motif: ClassEffectMotif;
  /** Multi-color palette cycled across particles & layered spell geometry. */
  palette: readonly string[];
  /** Gravity multiplier applied to pooled particles (positive = fall down like leaves). */
  particleGravity: number;
  /** Gentle horizontal sway frequency/amplitude for floating motifs (e.g. leaves, feathers). */
  particleSway: number;
}

export const CLASS_EFFECT_THEMES: Record<string, ClassEffectTheme> = {
  warrior: {
    classId: 'warrior',
    primary: '#c8a070',
    secondary: '#9c6f44',
    accent: '#e6caa3',
    glow: '#d4ab79',
    uiAccent: '#c8a070',
    motif: 'earth',
    palette: ['#c8a070', '#e0be92', '#9c6f44', '#f5e6cc'],
    particleGravity: 110,
    particleSway: 0,
  },
  paladin: {
    classId: 'paladin',
    primary: '#facc15',
    secondary: '#eab308',
    accent: '#fef9c3',
    glow: '#fde047',
    uiAccent: '#facc15',
    motif: 'holy',
    palette: ['#facc15', '#fef08a', '#fde047', '#ffffff'],
    particleGravity: -45,
    particleSway: 8,
  },
  hunter: {
    classId: 'hunter',
    primary: '#22c55e',
    secondary: '#15803d',
    accent: '#86efac',
    glow: '#4ade80',
    uiAccent: '#22c55e',
    motif: 'arrow',
    palette: ['#22c55e', '#4ade80', '#16a34a', '#bbf7d0'],
    particleGravity: 20,
    particleSway: 0,
  },
  rogue: {
    classId: 'rogue',
    primary: '#b91c1c',
    secondary: '#7f1d1d',
    accent: '#ef4444',
    glow: '#dc2626',
    uiAccent: '#dc2626',
    motif: 'blood',
    palette: ['#b91c1c', '#dc2626', '#991b1b', '#f87171'],
    particleGravity: 135,
    particleSway: 0,
  },
  priest: {
    classId: 'priest',
    primary: '#f8fafc',
    secondary: '#cbd5e1',
    accent: '#ffffff',
    glow: '#f1f5f9',
    uiAccent: '#f8fafc',
    uiNeonShadow: '0 0 8px rgba(248, 250, 252, 0.55)',
    motif: 'radiant',
    palette: ['#ffffff', '#f8fafc', '#e2e8f0', '#cbd5e1'],
    particleGravity: -55,
    particleSway: 18,
  },
  deathknight: {
    classId: 'deathknight',
    primary: '#ff1e42',
    secondary: '#38bdf8',
    accent: '#39ff14',
    glow: '#38bdf8',
    uiAccent: '#ff1e42',
    uiNeonShadow: '0 0 8px rgba(56, 189, 248, 0.5), 0 0 14px rgba(57, 255, 20, 0.35)',
    motif: 'tri_unholy',
    palette: ['#38bdf8', '#ff1e42', '#39ff14', '#7dd3fc'],
    particleGravity: -20,
    particleSway: 12,
  },
  shaman: {
    classId: 'shaman',
    primary: '#1d4ed8',
    secondary: '#1e3a8a',
    accent: '#60a5fa',
    glow: '#2563eb',
    uiAccent: '#3b82f6',
    uiNeonShadow: '0 0 10px rgba(29, 78, 216, 0.75)',
    motif: 'electric',
    palette: ['#1d4ed8', '#2563eb', '#60a5fa', '#bfdbfe'],
    particleGravity: 0,
    particleSway: 0,
  },
  mage: {
    classId: 'mage',
    primary: '#a855f7',
    secondary: '#7c3aed',
    accent: '#f0abfc',
    glow: '#c084fc',
    uiAccent: '#c084fc',
    uiNeonShadow: '0 0 10px rgba(168, 85, 247, 0.55)',
    motif: 'arcane',
    palette: ['#a855f7', '#c084fc', '#e879f9', '#67e8f9'],
    particleGravity: -25,
    particleSway: 14,
  },
  warlock: {
    classId: 'warlock',
    primary: '#7e22ce',
    secondary: '#581c87',
    accent: '#c084fc',
    glow: '#9333ea',
    uiAccent: '#9333ea',
    uiNeonShadow: '0 0 10px rgba(126, 34, 206, 0.6)',
    motif: 'soul',
    palette: ['#7e22ce', '#9333ea', '#6b21a8', '#d8b4fe'],
    particleGravity: -60,
    particleSway: 22,
  },
  monk: {
    classId: 'monk',
    primary: '#2dd4bf',
    secondary: '#0d9488',
    accent: '#99f6e4',
    glow: '#5eead4',
    uiAccent: '#2dd4bf',
    motif: 'chi',
    palette: ['#2dd4bf', '#5eead4', '#14b8a6', '#ccfbf1'],
    particleGravity: -30,
    particleSway: 26,
  },
  druid: {
    classId: 'druid',
    primary: '#f97316',
    secondary: '#22c55e',
    accent: '#fb923c',
    glow: '#4ade80',
    uiAccent: '#f97316',
    uiNeonShadow: '0 0 8px rgba(34, 197, 94, 0.45)',
    motif: 'leaves',
    palette: ['#f97316', '#22c55e', '#fb923c', '#4ade80'],
    particleGravity: 68,
    particleSway: 36,
  },
  demonhunter: {
    classId: 'demonhunter',
    primary: '#7c3aed',
    secondary: '#3b0764',
    accent: '#e879f9',
    glow: '#c026d3',
    uiAccent: '#a855f7',
    uiNeonShadow: '0 0 10px rgba(192, 38, 211, 0.85), 0 0 18px rgba(109, 40, 217, 0.65)',
    motif: 'neon_glaive',
    palette: ['#6d28d9', '#c026d3', '#9333ea', '#e879f9'],
    particleGravity: -10,
    particleSway: 10,
  },
  evoker: {
    classId: 'evoker',
    primary: '#090b10',
    secondary: '#00f5ff',
    accent: '#e2e8f0',
    glow: '#00f5ff',
    uiAccent: '#090b10',
    uiNeonShadow: '0 0 0 1px #00f5ff, 0 0 10px rgba(0, 245, 255, 0.8), 0 0 18px rgba(124, 58, 237, 0.45)',
    motif: 'black_neon',
    palette: ['#090b10', '#00f5ff', '#111827', '#f8fafc'],
    particleGravity: -15,
    particleSway: 14,
  },
};

export function getClassEffectTheme(classId: string): ClassEffectTheme {
  return CLASS_EFFECT_THEMES[classId] ?? CLASS_EFFECT_THEMES.warrior;
}

export function pickThemeParticleColor(classId: string, indexHint: number): string {
  const theme = getClassEffectTheme(classId);
  return theme.palette[Math.abs(indexHint) % theme.palette.length];
}

// Fast deterministic pseudo-random helper for flicker/lightning geometry
function hash01(seed: number): number {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

// Helper: draw a jagged lightning polyline from (x0,y0) to (x1,y1)
function strokeLightning(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  segments: number,
  jitter: number,
  seed: number
): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    const offset = (hash01(seed + i * 19.3) - 0.5) * 2 * jitter;
    ctx.lineTo(x0 + dx * t + nx * offset, y0 + dy * t + ny * offset);
  }
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

// Helper: draw a 4-point holy star / cross
function drawStar4(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  const inner = r * 0.28;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + inner, y - inner);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x + inner, y + inner);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - inner, y + inner);
  ctx.lineTo(x - r, y);
  ctx.lineTo(x - inner, y - inner);
  ctx.closePath();
  ctx.fill();
}

// Helper: draw a delicate pointed leaf
function drawLeaf(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, rot: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(-size * 1.15, 0);
  ctx.quadraticCurveTo(0, -size * 0.72, size * 1.15, 0);
  ctx.quadraticCurveTo(0, size * 0.72, -size * 1.15, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Helper: draw a regular polygon (e.g. arcane hexagon or triangle rune)
function strokePoly(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  sides: number,
  rot: number
): void {
  ctx.beginPath();
  for (let i = 0; i <= sides; i++) {
    const a = rot + (i / sides) * Math.PI * 2;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

/**
 * Render a single pooled particle using the hero's unique class motif.
 */
export function drawThemedParticle(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  size: number,
  alpha: number,
  color: string,
  motif: ClassEffectMotif,
  seed: number,
  vx: number,
  vy: number,
  now: number
): void {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = color;
  ctx.strokeStyle = color;

  const angle = Math.atan2(vy, vx);
  switch (motif) {
    case 'leaves': {
      // Fluttering orange/green falling leaf
      const spin = now * 0.004 + seed * 6.28 + Math.sin(now * 0.006 + seed * 11) * 0.6;
      drawLeaf(ctx, sx, sy, Math.max(2.6, size * 1.25), spin);
      ctx.globalAlpha *= 0.55;
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(sx - Math.cos(spin) * size * 0.7, sy - Math.sin(spin) * size * 0.7);
      ctx.lineTo(sx + Math.cos(spin) * size * 0.7, sy + Math.sin(spin) * size * 0.7);
      ctx.stroke();
      break;
    }
    case 'electric': {
      // Sharp dark-blue crackling spark bolt
      ctx.lineWidth = Math.max(1.4, size * 0.55);
      strokeLightning(
        ctx,
        sx - Math.cos(angle) * size * 2.1,
        sy - Math.sin(angle) * size * 2.1,
        sx + Math.cos(angle) * size * 2.1,
        sy + Math.sin(angle) * size * 2.1,
        3,
        size * 1.15,
        seed + Math.floor(now * 0.03)
      );
      ctx.strokeStyle = '#dbeafe';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      break;
    }
    case 'holy': {
      // Gleaming yellow 4-point holy star
      drawStar4(ctx, sx, sy, size * 1.45);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sx, sy, size * 0.35, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'radiant': {
      // Pure white feather / light mote
      const rot = Math.sin(now * 0.005 + seed * 8) * 0.6 - 0.3;
      drawLeaf(ctx, sx, sy, size * 1.2, rot);
      break;
    }
    case 'blood': {
      // Blood-red teardrop/razor splatter
      ctx.translate(sx, sy);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(size * 1.5, 0);
      ctx.lineTo(-size * 0.9, -size * 0.55);
      ctx.lineTo(-size * 1.25, 0);
      ctx.lineTo(-size * 0.9, size * 0.55);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'tri_unholy': {
      // Frost crystal, neon red diamond, or unholy green toxic orb
      const variant = Math.floor(seed * 3) % 3;
      if (variant === 0) {
        // Frost star shard
        drawStar4(ctx, sx, sy, size * 1.35);
      } else if (variant === 1) {
        // Neon red blood rune diamond
        ctx.translate(sx, sy);
        ctx.rotate(now * 0.006 + seed);
        ctx.fillRect(-size * 0.85, -size * 0.85, size * 1.7, size * 1.7);
      } else {
        // Unholy green miasma ring
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(sx, sy, size * 1.1, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha *= 0.4;
        ctx.fill();
      }
      break;
    }
    case 'arcane': {
      // Rotating hollow arcane triangle rune
      ctx.lineWidth = 1.4;
      strokePoly(ctx, sx, sy, size * 1.3, 3, now * 0.005 + seed * 6.28);
      break;
    }
    case 'soul': {
      // Rising ghostly purple soul wisp
      ctx.globalAlpha *= 0.85;
      ctx.beginPath();
      ctx.arc(sx, sy, size * 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.arc(sx, sy, size * 0.48, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'chi': {
      // Aquamarine mist ring
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(sx, sy, size * 1.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha *= 0.45;
      ctx.fillStyle = '#ccfbf1';
      ctx.beginPath();
      ctx.arc(sx, sy, size * 0.45, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'arrow': {
      // Sleek forest-green dart streak
      ctx.translate(sx, sy);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(size * 1.9, 0);
      ctx.lineTo(-size * 1.1, -size * 0.55);
      ctx.lineTo(-size * 0.5, 0);
      ctx.lineTo(-size * 1.1, size * 0.55);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'earth': {
      // Light brown tumbling rock chip / steel spark
      ctx.translate(sx, sy);
      ctx.rotate(now * 0.008 + seed * 10);
      ctx.fillRect(-size * 0.9, -size * 0.65, size * 1.8, size * 1.3);
      break;
    }
    case 'neon_glaive': {
      // Dark purple neon razor spark
      ctx.translate(sx, sy);
      ctx.rotate(angle + now * 0.01);
      ctx.fillStyle = '#3b0764';
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(size * 1.9, 0);
      ctx.lineTo(0, -size * 0.55);
      ctx.lineTo(-size * 1.9, 0);
      ctx.lineTo(0, size * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'black_neon': {
      // Pitch-black obsidian shard with blazing electric neon outline
      ctx.translate(sx, sy);
      ctx.rotate(angle + seed * 6.28);
      ctx.fillStyle = '#05060a';
      ctx.strokeStyle = '#00f5ff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(size * 1.75, 0);
      ctx.lineTo(0, -size * 0.9);
      ctx.lineTo(-size * 1.75, 0);
      ctx.lineTo(0, size * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    default: {
      ctx.beginPath();
      ctx.arc(sx, sy, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export interface AoeRenderInput {
  radius: number;
  kind: 'cleave' | 'nova' | 'aoe' | 'dash' | 'slam';
  color: string;
  arc?: number;
  facing?: number;
  angle?: number;
}

/**
 * Render melee cleave arc with bespoke class effects.
 */
export function renderCleaveEffect(
  ctx: CanvasRenderingContext2D,
  a: AoeRenderInput,
  ax: number,
  ay: number,
  ratio: number,
  theme: ClassEffectTheme,
  now: number
): void {
  const ang = a.angle ?? (a.facing && a.facing < 0 ? Math.PI : 0);
  const span = a.arc || 1.5;
  const startA = ang - span * 0.5;
  const endA = ang + span * 0.5;

  ctx.save();
  if (theme.motif === 'black_neon') {
    // Pitch-black void slash with electric neon cyan double-edge
    ctx.globalAlpha = Math.max(0, ratio * 0.78);
    ctx.fillStyle = '#05060a';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.arc(ax, ay, a.radius, startA, endA);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = Math.max(0, ratio);
    ctx.strokeStyle = '#00f5ff';
    ctx.lineWidth = 5;
    ctx.shadowColor = '#00f5ff';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(ax, ay, a.radius * 0.96, startA, endA);
    ctx.stroke();

    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(ax, ay, a.radius * 0.84, startA + 0.08, endA - 0.08);
    ctx.stroke();
  } else if (theme.motif === 'tri_unholy') {
    // Layered frost cyan + neon red + unholy green rune cleave
    ctx.globalAlpha = Math.max(0, ratio * 0.42);
    ctx.fillStyle = '#ff1e42';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.arc(ax, ay, a.radius, startA, endA);
    ctx.closePath();
    ctx.fill();

    const rings = [
      { r: 0.98, c: '#38bdf8', w: 4 },
      { r: 0.84, c: '#ff1e42', w: 3.5 },
      { r: 0.70, c: '#39ff14', w: 2.5 },
    ];
    for (const ring of rings) {
      ctx.globalAlpha = Math.max(0, ratio * 0.95);
      ctx.strokeStyle = ring.c;
      ctx.lineWidth = ring.w;
      ctx.beginPath();
      ctx.arc(ax, ay, a.radius * ring.r, startA, endA);
      ctx.stroke();
    }
  } else if (theme.motif === 'electric') {
    // Dark blue storm arc crackling with jagged lightning
    ctx.globalAlpha = Math.max(0, ratio * 0.45);
    ctx.fillStyle = theme.primary;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.arc(ax, ay, a.radius, startA, endA);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = Math.max(0, ratio);
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 3.2;
    const steps = 4;
    for (let i = 0; i < steps; i++) {
      const a0 = startA + (span * i) / steps;
      const a1 = startA + (span * (i + 1)) / steps;
      strokeLightning(
        ctx,
        ax + Math.cos(a0) * a.radius * 0.92,
        ay + Math.sin(a0) * a.radius * 0.92,
        ax + Math.cos(a1) * a.radius * 0.92,
        ay + Math.sin(a1) * a.radius * 0.92,
        4,
        10,
        now * 0.02 + i * 7
      );
    }
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(ax, ay, a.radius * 0.92, startA, endA);
    ctx.stroke();
  } else if (theme.motif === 'leaves') {
    // Autumn orange & emerald leaf sweep
    ctx.globalAlpha = Math.max(0, ratio * 0.44);
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.arc(ax, ay, a.radius, startA, endA);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = Math.max(0, ratio * 0.85);
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(ax, ay, a.radius * 0.95, startA, endA);
    ctx.stroke();

    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const la = startA + span * t;
      const lr = a.radius * (0.55 + (i % 2) * 0.34);
      ctx.fillStyle = i % 2 === 0 ? '#f97316' : '#4ade80';
      drawLeaf(ctx, ax + Math.cos(la) * lr, ay + Math.sin(la) * lr, 6, la + now * 0.008);
    }
  } else if (theme.motif === 'neon_glaive') {
    // Dark purple neon twin-blade sweep
    ctx.globalAlpha = Math.max(0, ratio * 0.52);
    ctx.fillStyle = '#3b0764';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.arc(ax, ay, a.radius, startA, endA);
    ctx.closePath();
    ctx.fill();

    ctx.shadowColor = '#e879f9';
    ctx.shadowBlur = 12;
    ctx.globalAlpha = Math.max(0, ratio);
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.arc(ax, ay, a.radius * 0.96, startA, endA);
    ctx.stroke();
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ax, ay, a.radius * 0.72, startA + 0.14, endA - 0.14);
    ctx.stroke();
  } else if (theme.motif === 'blood') {
    // Crimson blood-red twin slash
    ctx.globalAlpha = Math.max(0, ratio * 0.54);
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.arc(ax, ay, a.radius, startA, endA);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = Math.max(0, ratio);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(ax, ay, a.radius * 0.96, startA, endA);
    ctx.stroke();
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(ax, ay, a.radius * 0.88, startA + 0.08, endA - 0.08);
    ctx.stroke();
  } else if (theme.motif === 'holy' || theme.motif === 'radiant') {
    // Golden light (Paladin) or pure white (Priest) with glowing stars
    ctx.globalAlpha = Math.max(0, ratio * 0.5);
    ctx.fillStyle = theme.primary;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.arc(ax, ay, a.radius, startA, endA);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = Math.max(0, ratio);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.arc(ax, ay, a.radius * 0.95, startA, endA);
    ctx.stroke();

    ctx.fillStyle = theme.accent;
    for (let i = 0; i < 3; i++) {
      const la = startA + span * (0.2 + i * 0.3);
      drawStar4(ctx, ax + Math.cos(la) * a.radius * 0.78, ay + Math.sin(la) * a.radius * 0.78, 7 * ratio + 2);
    }
  } else {
    // Warrior (earth), Hunter (arrow), Mage (arcane), Necromancer (soul), Monk (chi)
    ctx.globalAlpha = Math.max(0, ratio * 0.5);
    ctx.fillStyle = theme.primary;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.arc(ax, ay, a.radius, startA, endA);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = Math.max(0, ratio * 0.95);
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(ax, ay, a.radius * 0.96, startA, endA);
    ctx.stroke();

    ctx.globalAlpha = Math.max(0, ratio * 0.7);
    ctx.strokeStyle = theme.secondary;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(ax, ay, a.radius * 0.76, startA + 0.08, endA - 0.08);
    ctx.stroke();

    // Earth crack lines for Warrior
    if (theme.motif === 'earth') {
      ctx.strokeStyle = '#f5e6cc';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const la = startA + span * (0.22 + i * 0.28);
        ctx.beginPath();
        ctx.moveTo(ax + Math.cos(la) * a.radius * 0.35, ay + Math.sin(la) * a.radius * 0.35);
        ctx.lineTo(ax + Math.cos(la) * a.radius * 0.96, ay + Math.sin(la) * a.radius * 0.96);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

/**
 * Render expanding Nova / Dash shockwave with unique class geometry.
 */
export function renderNovaOrDashEffect(
  ctx: CanvasRenderingContext2D,
  _a: AoeRenderInput,
  ax: number,
  ay: number,
  radius: number,
  ratio: number,
  theme: ClassEffectTheme,
  now: number
): void {
  const expand = 1 - ratio;
  const rad = radius * (0.45 + expand * 0.62);

  ctx.save();
  if (theme.motif === 'black_neon') {
    ctx.globalAlpha = Math.max(0, ratio * 0.62);
    ctx.fillStyle = '#05060a';
    ctx.beginPath();
    ctx.arc(ax, ay, rad, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = '#00f5ff';
    ctx.shadowBlur = 14;
    ctx.globalAlpha = Math.max(0, ratio);
    ctx.strokeStyle = '#00f5ff';
    ctx.lineWidth = 4.2 * ratio + 1.5;
    ctx.beginPath();
    ctx.arc(ax, ay, rad, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.5;
    strokePoly(ctx, ax, ay, rad * 0.72, 6, now * 0.004);
  } else if (theme.motif === 'tri_unholy') {
    ctx.globalAlpha = Math.max(0, ratio * 0.25);
    ctx.fillStyle = '#39ff14';
    ctx.beginPath();
    ctx.arc(ax, ay, rad, 0, Math.PI * 2);
    ctx.fill();

    const rings = [
      { mult: 1.0, c: '#38bdf8', w: 4 },
      { mult: 0.82, c: '#ff1e42', w: 3.2 },
      { mult: 0.64, c: '#39ff14', w: 2.6 },
    ];
    for (const r of rings) {
      ctx.globalAlpha = Math.max(0, ratio * 0.95);
      ctx.strokeStyle = r.c;
      ctx.lineWidth = r.w * ratio + 1;
      ctx.beginPath();
      ctx.arc(ax, ay, rad * r.mult, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (theme.motif === 'electric') {
    ctx.globalAlpha = Math.max(0, ratio * 0.34);
    ctx.fillStyle = theme.primary;
    ctx.beginPath();
    ctx.arc(ax, ay, rad, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = Math.max(0, ratio);
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + expand * 0.9;
      strokeLightning(
        ctx,
        ax + Math.cos(ang) * rad * 0.2,
        ay + Math.sin(ang) * rad * 0.2,
        ax + Math.cos(ang) * rad,
        ay + Math.sin(ang) * rad,
        4,
        11,
        now * 0.03 + i * 13
      );
    }
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 4 * ratio + 1.5;
    ctx.beginPath();
    ctx.arc(ax, ay, rad, 0, Math.PI * 2);
    ctx.stroke();
  } else if (theme.motif === 'leaves') {
    ctx.globalAlpha = Math.max(0, ratio * 0.28);
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(ax, ay, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f97316';
    ctx.globalAlpha = Math.max(0, ratio * 0.9);
    ctx.lineWidth = 4 * ratio + 1.5;
    ctx.beginPath();
    ctx.arc(ax, ay, rad, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + expand * 1.4;
      ctx.fillStyle = i % 2 === 0 ? '#f97316' : '#4ade80';
      drawLeaf(ctx, ax + Math.cos(a) * rad * 0.92, ay + Math.sin(a) * rad * 0.92, 6.5, a + expand * 4);
    }
  } else if (theme.motif === 'arcane') {
    ctx.globalAlpha = Math.max(0, ratio * 0.3);
    ctx.fillStyle = theme.primary;
    ctx.beginPath();
    ctx.arc(ax, ay, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = Math.max(0, ratio * 0.95);
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2.6;
    strokePoly(ctx, ax, ay, rad * 0.94, 6, now * 0.002);
    strokePoly(ctx, ax, ay, rad * 0.94, 6, now * 0.002 + Math.PI / 6);
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ax, ay, rad, 0, Math.PI * 2);
    ctx.stroke();
  } else if (theme.motif === 'holy' || theme.motif === 'radiant') {
    ctx.globalAlpha = Math.max(0, ratio * 0.35);
    ctx.fillStyle = theme.primary;
    ctx.beginPath();
    ctx.arc(ax, ay, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = Math.max(0, ratio * 0.95);
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 4 * ratio + 1.5;
    ctx.beginPath();
    ctx.arc(ax, ay, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + expand * 0.5;
      drawStar4(ctx, ax + Math.cos(a) * rad * 0.85, ay + Math.sin(a) * rad * 0.85, 8 * ratio + 3);
    }
  } else if (theme.motif === 'neon_glaive') {
    ctx.globalAlpha = Math.max(0, ratio * 0.42);
    ctx.fillStyle = '#3b0764';
    ctx.beginPath();
    ctx.arc(ax, ay, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = '#e879f9';
    ctx.shadowBlur = 14;
    ctx.globalAlpha = Math.max(0, ratio);
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 4 * ratio + 1.5;
    ctx.beginPath();
    ctx.arc(ax, ay, rad, 0, Math.PI * 2);
    ctx.stroke();
    // Crossed neon glaive X
    ctx.lineWidth = 3 * ratio + 1;
    for (let k = 0; k < 2; k++) {
      const ang = expand * 2 + k * (Math.PI * 0.5) + Math.PI * 0.25;
      ctx.beginPath();
      ctx.moveTo(ax - Math.cos(ang) * rad * 0.9, ay - Math.sin(ang) * rad * 0.9);
      ctx.lineTo(ax + Math.cos(ang) * rad * 0.9, ay + Math.sin(ang) * rad * 0.9);
      ctx.stroke();
    }
  } else {
    ctx.globalAlpha = Math.max(0, ratio * 0.34);
    ctx.fillStyle = theme.primary;
    ctx.beginPath();
    ctx.arc(ax, ay, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = Math.max(0, ratio * 0.94);
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 4 * ratio + 1.5;
    ctx.beginPath();
    ctx.arc(ax, ay, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = Math.max(0, ratio * 0.65);
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ax, ay, rad * 0.76, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Render persistent ground AoE circle with animated class-themed interior.
 */
export function renderAoeEffect(
  ctx: CanvasRenderingContext2D,
  a: AoeRenderInput,
  ax: number,
  ay: number,
  ratio: number,
  theme: ClassEffectTheme,
  now: number
): void {
  const pulse = 0.86 + Math.sin(now * 0.008) * 0.14;
  ctx.save();

  if (theme.motif === 'black_neon') {
    ctx.globalAlpha = Math.min(0.62, ratio * 0.95) * pulse;
    ctx.fillStyle = '#05060a';
    ctx.beginPath();
    ctx.arc(ax, ay, a.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = '#00f5ff';
    ctx.shadowBlur = 12;
    ctx.globalAlpha = Math.min(0.95, ratio * 1.25);
    ctx.strokeStyle = '#00f5ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ax, ay, a.radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(now * 0.0022);
    ctx.strokeStyle = '#f8fafc';
    ctx.globalAlpha = Math.min(0.55, ratio * 0.9);
    ctx.lineWidth = 1.6;
    strokePoly(ctx, 0, 0, a.radius * 0.7, 6, 0);
    ctx.restore();
  } else {
    ctx.globalAlpha = Math.min(0.28, ratio * 0.55) * pulse;
    ctx.fillStyle = theme.primary;
    ctx.beginPath();
    ctx.arc(ax, ay, a.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = Math.min(0.82, ratio * 1.15);
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(ax, ay, a.radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Class-specific animated interior details
  if (theme.motif === 'leaves') {
    // Drifting orange & green leaves falling inside the circle
    ctx.globalAlpha = Math.min(0.92, ratio * 1.3);
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + now * 0.0007 * (i % 2 === 0 ? 1 : -1);
      const drift = ((now * 0.04 + i * 29) % 100) / 100;
      const dist = a.radius * (0.2 + hash01(i * 17.3) * 0.72);
      const lx = ax + Math.cos(ang) * dist + Math.sin(now * 0.004 + i) * 8;
      const ly = ay + Math.sin(ang) * dist * 0.65 - 24 + drift * 48;
      ctx.fillStyle = i % 2 === 0 ? '#f97316' : '#22c55e';
      drawLeaf(ctx, lx, ly, 5.5, now * 0.005 + i);
    }
  } else if (theme.motif === 'electric') {
    // Jumping dark-blue / sky lightning arcs inside storm circle
    ctx.globalAlpha = Math.min(0.9, ratio * 1.25);
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 2;
    const tBucket = Math.floor(now * 0.015);
    for (let i = 0; i < 3; i++) {
      const a0 = hash01(tBucket + i * 11) * Math.PI * 2;
      const a1 = a0 + 1.8 + hash01(tBucket + i * 23) * 1.4;
      strokeLightning(
        ctx,
        ax + Math.cos(a0) * a.radius * 0.88,
        ay + Math.sin(a0) * a.radius * 0.88,
        ax + Math.cos(a1) * a.radius * 0.88,
        ay + Math.sin(a1) * a.radius * 0.88,
        5,
        14,
        tBucket * 5 + i
      );
    }
  } else if (theme.motif === 'tri_unholy') {
    // Rotating frost / neon red / unholy green tri-ring
    const ringColors = ['#38bdf8', '#ff1e42', '#39ff14'];
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(now * (0.0014 + i * 0.0005) * (i % 2 === 0 ? 1 : -1));
      ctx.setLineDash([12, 10]);
      ctx.strokeStyle = ringColors[i];
      ctx.globalAlpha = Math.min(0.7, ratio * 1.1);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, a.radius * (0.94 - i * 0.2), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  } else if (theme.motif === 'holy' || theme.motif === 'radiant') {
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = Math.min(0.7, ratio * 1.1);
    for (let i = 0; i < 4; i++) {
      const a0 = (i / 4) * Math.PI * 2 + now * 0.0012;
      drawStar4(ctx, ax + Math.cos(a0) * a.radius * 0.56, ay + Math.sin(a0) * a.radius * 0.56, 7 * pulse);
    }
  } else if (theme.motif === 'arcane') {
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(now * 0.0015);
    ctx.strokeStyle = '#f0abfc';
    ctx.globalAlpha = Math.min(0.65, ratio * 1.0);
    ctx.lineWidth = 1.8;
    strokePoly(ctx, 0, 0, a.radius * 0.78, 6, 0);
    ctx.strokeStyle = '#67e8f9';
    strokePoly(ctx, 0, 0, a.radius * 0.52, 3, Math.PI);
    ctx.restore();
  } else if (theme.motif === 'soul') {
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(-now * 0.0018);
    ctx.setLineDash([10, 8]);
    ctx.strokeStyle = '#c084fc';
    ctx.globalAlpha = Math.min(0.6, ratio * 0.9);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, a.radius * 0.74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (theme.motif === 'chi') {
    // Flowing aquamarine yin-yang spiral arcs
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(now * 0.0024);
    ctx.strokeStyle = '#99f6e4';
    ctx.globalAlpha = Math.min(0.7, ratio * 1.0);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, a.radius * 0.68, 0, Math.PI * 0.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, a.radius * 0.68, Math.PI, Math.PI * 1.8);
    ctx.stroke();
    ctx.restore();
  } else if (theme.motif === 'neon_glaive') {
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(now * 0.003);
    ctx.shadowColor = '#e879f9';
    ctx.shadowBlur = 10;
    ctx.strokeStyle = '#e879f9';
    ctx.globalAlpha = Math.min(0.75, ratio * 1.1);
    ctx.lineWidth = 2.2;
    strokePoly(ctx, 0, 0, a.radius * 0.8, 4, 0);
    ctx.restore();
  } else if (theme.motif !== 'black_neon') {
    // Earth / Blood / Arrow rotating tactical rune dashes
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(now * 0.0014);
    ctx.setLineDash([14, 10]);
    ctx.strokeStyle = theme.accent;
    ctx.globalAlpha = Math.min(0.45, ratio * 0.75);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, a.radius * 0.8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Render directional beam with bespoke class styling.
 */
export function renderBeamEffect(
  ctx: CanvasRenderingContext2D,
  b: { angle: number; length: number; width: number },
  bx: number,
  by: number,
  ratio: number,
  theme: ClassEffectTheme,
  now: number
): void {
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(b.angle);

  if (theme.motif === 'black_neon') {
    ctx.shadowColor = '#00f5ff';
    ctx.shadowBlur = 14;
    ctx.globalAlpha = ratio * 0.92;
    ctx.fillStyle = '#05060a';
    ctx.fillRect(0, -b.width * 0.45, b.length, b.width * 0.9);
    ctx.strokeStyle = '#00f5ff';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, -b.width * 0.45, b.length, b.width * 0.9);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, -b.width * 0.08, b.length, b.width * 0.16);
  } else if (theme.motif === 'electric') {
    ctx.globalAlpha = ratio * 0.45;
    ctx.fillStyle = theme.primary;
    ctx.fillRect(0, -b.width * 0.48, b.length, b.width * 0.96);
    ctx.globalAlpha = ratio;
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 3.5;
    strokeLightning(ctx, 0, 0, b.length, 0, 9, b.width * 0.36, Math.floor(now * 0.04));
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    strokeLightning(ctx, 0, 0, b.length, 0, 9, b.width * 0.18, Math.floor(now * 0.04) + 3);
  } else if (theme.motif === 'tri_unholy') {
    ctx.globalAlpha = ratio * 0.85;
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, -b.width * 0.46, b.length, b.width * 0.28);
    ctx.fillStyle = '#ff1e42';
    ctx.fillRect(0, -b.width * 0.14, b.length, b.width * 0.28);
    ctx.fillStyle = '#39ff14';
    ctx.fillRect(0, b.width * 0.18, b.length, b.width * 0.28);
  } else if (theme.motif === 'leaves') {
    ctx.globalAlpha = ratio * 0.42;
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(0, -b.width * 0.5, b.length, b.width);
    ctx.globalAlpha = ratio * 0.88;
    ctx.fillStyle = '#f97316';
    ctx.fillRect(0, -b.width * 0.2, b.length, b.width * 0.4);
    for (let i = 0; i < 6; i++) {
      const lx = (i / 5) * b.length;
      const ly = Math.sin(now * 0.015 + i * 2) * b.width * 0.35;
      ctx.fillStyle = i % 2 === 0 ? '#4ade80' : '#fb923c';
      drawLeaf(ctx, lx, ly, 6, now * 0.008 + i);
    }
  } else if (theme.motif === 'neon_glaive') {
    ctx.shadowColor = '#e879f9';
    ctx.shadowBlur = 14;
    ctx.globalAlpha = ratio * 0.65;
    ctx.fillStyle = '#3b0764';
    ctx.fillRect(0, -b.width * 0.5, b.length, b.width);
    ctx.globalAlpha = ratio;
    ctx.fillStyle = '#e879f9';
    ctx.fillRect(0, -b.width * 0.18, b.length, b.width * 0.36);
  } else {
    ctx.globalAlpha = ratio * 0.46;
    ctx.fillStyle = theme.primary;
    ctx.fillRect(0, -b.width * 0.5, b.length, b.width);
    ctx.globalAlpha = ratio * 0.92;
    ctx.fillStyle = theme.accent;
    ctx.fillRect(0, -b.width * 0.18, b.length, b.width * 0.36);
  }

  ctx.restore();
}

/**
 * Render projectile with unique class silhouette & trail.
 */
export function renderProjectileEffect(
  ctx: CanvasRenderingContext2D,
  p: { vx: number; vy: number; radius: number; color: string },
  px: number,
  py: number,
  theme: ClassEffectTheme,
  now: number
): void {
  const angle = Math.atan2(p.vy, p.vx);
  const tx = px - p.vx * 0.05;
  const ty = py - p.vy * 0.05;

  ctx.save();
  // Trail
  ctx.strokeStyle = theme.motif === 'black_neon' ? '#00f5ff' : p.color;
  ctx.lineWidth = p.radius * (theme.motif === 'arrow' ? 0.55 : 1.05);
  ctx.lineCap = 'round';
  ctx.globalAlpha = theme.motif === 'black_neon' ? 0.65 : 0.38;
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(px, py);
  ctx.stroke();

  ctx.globalAlpha = 1;
  ctx.translate(px, py);

  switch (theme.motif) {
    case 'arrow': {
      ctx.rotate(angle);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(-p.radius * 1.4, -2, p.radius * 2.2, 4);
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.moveTo(p.radius * 1.45, 0);
      ctx.lineTo(p.radius * 0.35, -p.radius * 0.72);
      ctx.lineTo(p.radius * 0.35, p.radius * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#bbf7d0';
      ctx.fillRect(-p.radius * 1.65, -4, 4, 8);
      break;
    }
    case 'blood': {
      ctx.rotate(angle);
      ctx.fillStyle = '#b91c1c';
      ctx.strokeStyle = '#fca5a5';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(p.radius * 1.5, 0);
      ctx.lineTo(-p.radius * 0.6, -p.radius * 0.75);
      ctx.lineTo(-p.radius * 1.2, 0);
      ctx.lineTo(-p.radius * 0.6, p.radius * 0.75);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'leaves': {
      const spin = now * 0.012 + px * 0.05;
      ctx.fillStyle = p.color;
      drawLeaf(ctx, 0, 0, p.radius * 1.25, spin);
      ctx.fillStyle = p.color === '#f97316' ? '#22c55e' : '#f97316';
      drawLeaf(ctx, 0, 0, p.radius * 0.85, spin + Math.PI * 0.5);
      break;
    }
    case 'electric': {
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath();
      ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 2;
      strokeLightning(ctx, -p.radius * 1.35, 0, p.radius * 1.35, 0, 4, p.radius * 0.65, Math.floor(now * 0.05));
      break;
    }
    case 'holy':
    case 'radiant': {
      ctx.fillStyle = theme.primary;
      drawStar4(ctx, 0, 0, p.radius * 1.55);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, p.radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'tri_unholy': {
      const rot = now * 0.01;
      const colors = ['#38bdf8', '#ff1e42', '#39ff14'];
      for (let i = 0; i < 3; i++) {
        const a = rot + (i * Math.PI * 2) / 3;
        ctx.fillStyle = colors[i];
        ctx.beginPath();
        ctx.arc(Math.cos(a) * p.radius * 0.45, Math.sin(a) * p.radius * 0.45, p.radius * 0.58, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'arcane': {
      ctx.strokeStyle = '#f0abfc';
      ctx.lineWidth = 2;
      strokePoly(ctx, 0, 0, p.radius * 1.15, 3, now * 0.01);
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.arc(0, 0, p.radius * 0.65, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'neon_glaive': {
      ctx.rotate(now * 0.018);
      ctx.shadowColor = '#e879f9';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#3b0764';
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius * 0.95, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'black_neon': {
      ctx.shadowColor = '#00f5ff';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#05060a';
      ctx.strokeStyle = '#00f5ff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(0, 0, p.radius * 0.28, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    default: {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = theme.accent;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
