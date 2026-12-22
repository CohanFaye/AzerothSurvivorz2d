import { AMBIENT_CONFIG, ATMOSPHERE_CONFIG, ZONE_THEMES } from './data';
import { ZoneDef } from './types';

function rgb(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

function sh(h: string, a: number): string {
  return (
    '#' +
    rgb(h)
      .map((v) => Math.max(0, Math.min(255, v + a)).toString(16).padStart(2, '0'))
      .join('')
  );
}

function ra(h: string, a: number): string {
  const c = rgb(h);
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
}

function rnd(seed: number): () => number {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

interface GroundCacheEntry {
  base: CanvasPattern | null;
  big: CanvasPattern | null;
}

const groundCache = new Map<string, GroundCacheEntry>();

function getGroundTex(ctx: CanvasRenderingContext2D, z: ZoneDef): GroundCacheEntry {
  const cached = groundCache.get(z.id);
  if (cached) return cached;

  const th = ZONE_THEMES[z.id] || ZONE_THEMES.elwynn;
  const r = rnd(z.id.split('').reduce((q, c) => q * 31 + c.charCodeAt(0), 7));
  const mk = (S: number) => {
    const c = document.createElement('canvas');
    c.width = c.height = S;
    return c;
  };
  const S = 512;
  const c = mk(S);
  const g = c.getContext('2d')!;
  g.fillStyle = z.ground;
  g.fillRect(0, 0, S, S);

  const W = (x: number, y: number, f: (X: number, Y: number) => void) => {
    const xs = [0];
    const ys = [0];
    if (x < 40) xs.push(S);
    if (x > S - 40) xs.push(-S);
    if (y < 40) ys.push(S);
    if (y > S - 40) ys.push(-S);
    xs.forEach((q) => ys.forEach((w) => f(x + q, y + w)));
  };

  const each = (n: number, fn: (x: number, y: number, p: [number, number, number, number]) => void) => {
    for (let i = 0; i < n; i++) {
      const x = r() * S;
      const y = r() * S;
      const p: [number, number, number, number] = [r(), r(), r(), r()];
      W(x, y, (X, Y) => fn(X, Y, p));
    }
  };

  const L = sh(z.ground, 50);
  const D = sh(z.groundAlt, -40);
  for (let i = 0; i < 46; i++) {
    const x = r() * S;
    const y = r() * S;
    const rad = 60 + r() * 110;
    const col = ra(r() < 0.5 ? sh(z.ground, 38) : sh(z.groundAlt, -18), 0.45);
    for (const q of [0, S, -S]) {
      for (const w of [0, S, -S]) {
        const cx = x + q;
        const cy = y + w;
        if (cx + rad < 0 || cx - rad > S || cy + rad < 0 || cy - rad > S) continue;
        const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
        gr.addColorStop(0, col);
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr;
        g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
      }
    }
  }

  const d = th.d;
  if (d === 'grass' || d === 'dry') {
    each(1100, (x, y, p) => {
      g.strokeStyle = ra(p[0] < 0.5 ? L : D, 0.5);
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + p[1] * 4 - 2, y - 4, x + p[2] * 8 - 4, y - 6 - p[3] * 6);
      g.stroke();
    });
    if (d === 'grass') {
      each(26, (x, y, p) => {
        g.fillStyle = ['#f9a8d4', '#fde047', '#ffffff', '#c4b5fd'][(p[0] * 4) | 0];
        g.beginPath();
        g.arc(x, y, 1.7, 0, 6.283);
        g.fill();
      });
    } else {
      each(40, (x, y, p) => {
        g.strokeStyle = ra('#3b1d08', 0.22);
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 14 * p[0], y + 6 * p[1]);
        g.lineTo(x + 20 * p[0] + 8 * p[2], y + 16 * p[3]);
        g.stroke();
      });
    }
  } else if (d === 'sand') {
    each(60, (x, y, p) => {
      g.strokeStyle = ra(p[0] < 0.5 ? '#ffffff' : '#78450f', 0.16);
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x, y, 16 + p[1] * 30, 3.5, 5.6);
      g.stroke();
    });
    each(260, (x, y, p) => {
      g.fillStyle = ra(p[0] < 0.5 ? L : D, 0.5);
      g.fillRect(x, y, 1 + p[1] * 2, 1 + p[2]);
    });
  } else if (d === 'moss') {
    each(30, (x, y, p) => {
      g.fillStyle = ra('#04140a', 0.22);
      g.beginPath();
      g.ellipse(x, y, 14 + p[0] * 26, 7 + p[1] * 12, p[2], 0, 6.283);
      g.fill();
    });
    each(500, (x, y, p) => {
      g.strokeStyle = ra(p[0] < 0.6 ? D : L, 0.4);
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + p[1] * 3 - 1.5, y - 4 - p[2] * 4);
      g.stroke();
    });
    if (z.id === 'maldraxxus' || z.id === 'dungeon_plaguefall') {
      each(7, (x, y, p) => {
        const gr = g.createRadialGradient(x, y, 2, x, y, 50);
        gr.addColorStop(0, 'rgba(132,204,22,.78)');
        gr.addColorStop(0.8, 'rgba(54,83,20,.55)');
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr;
        g.beginPath();
        g.ellipse(x, y, 36 + p[0] * 24, 18 + p[1] * 10, 0, 0, 6.283);
        g.fill();
      });
    } else if (z.id === 'ardenweald' || z.id === 'dungeon_deotherside') {
      each(7, (x, y, p) => {
        const gr = g.createRadialGradient(x, y, 2, x, y, 50);
        gr.addColorStop(0, 'rgba(96,165,250,.72)');
        gr.addColorStop(0.8, 'rgba(30,64,175,.48)');
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr;
        g.beginPath();
        g.ellipse(x, y, 34 + p[0] * 22, 16 + p[1] * 10, 0, 0, 6.283);
        g.fill();
      });
    }
  } else if (d === 'crack') {
    const ck =
      z.id === 'deepholm' || z.id === 'dungeon_stonecore'
        ? '#c084fc'
        : z.id === 'oribos' || z.id === 'dungeon_tazavesh'
          ? '#38bdf8'
          : z.id === 'revendreth' || z.id === 'dungeon_nathria'
            ? '#ef4444'
            : z.id === 'themaw' || z.id === 'dungeon_torghast'
              ? '#2dd4bf'
              : '#fb923c';
    each(34, (x, y, p) => {
      g.save();
      g.shadowColor = ck;
      g.shadowBlur = 8;
      g.strokeStyle = ra(sh(ck, 40), 0.9);
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + p[0] * 40 - 12, y + p[1] * 30);
      g.lineTo(x + p[2] * 60 - 20, y + 20 + p[3] * 34);
      g.stroke();
      g.restore();
    });
    each(160, (x, y, p) => {
      g.fillStyle = ra('#000000', 0.22);
      g.fillRect(x, y, 2 + p[0] * 3, 2);
    });
  } else if (d === 'snow') {
    each(40, (x, y, p) => {
      g.fillStyle = ra('#ffffff', 0.3);
      g.beginPath();
      g.ellipse(x, y, 20 + p[0] * 30, 8 + p[1] * 10, p[2] * 0.6, 0, 6.283);
      g.fill();
    });
    each(300, (x, y, p) => {
      g.fillStyle = ra(p[0] < 0.3 ? '#ffffff' : '#9fc4e6', 0.7);
      g.fillRect(x, y, 1.5, 1.5);
    });
  }

  each(48, (x, y, p) => {
    const rx = 2 + p[0] * 2.5;
    const ry = 1.5 + p[1] * 1.5;
    g.fillStyle = ra('#000000', 0.2);
    g.beginPath();
    g.ellipse(x + 1, y + 1.5, rx, ry, 0, 0, 6.283);
    g.fill();
    g.fillStyle = ra(sh(z.ground, 70), 0.7);
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, 6.283);
    g.fill();
  });

  const B = 1280;
  const bc = mk(B);
  const bg = bc.getContext('2d')!;
  for (let i = 0; i < 24; i++) {
    const x = r() * B;
    const y = r() * B;
    const rad = 180 + r() * 260;
    const col = ra(r() < 0.5 ? sh(z.ground, 45) : sh(z.groundAlt, -45), 0.26);
    for (const q of [0, B, -B]) {
      for (const w of [0, B, -B]) {
        const gr = bg.createRadialGradient(x + q, y + w, 0, x + q, y + w, rad);
        gr.addColorStop(0, col);
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        bg.fillStyle = gr;
        bg.fillRect(x + q - rad, y + w - rad, rad * 2, rad * 2);
      }
    }
  }

  const entry: GroundCacheEntry = {
    base: ctx.createPattern(c, 'repeat'),
    big: ctx.createPattern(bc, 'repeat'),
  };
  groundCache.set(z.id, entry);
  return entry;
}

interface StampEntry {
  canvas: HTMLCanvasElement;
  ax: number;
  ay: number;
}

const stampCache = new Map<string, StampEntry>();
const atmosCache = new Map<string, HTMLCanvasElement>();

function getAtmosOverlay(z: ZoneDef, viewW: number, viewH: number): HTMLCanvasElement {
  const key = `${z.id}|${viewW}|${viewH}`;
  const existing = atmosCache.get(key);
  if (existing) return existing;

  // Cap cache size so switching across all 24 zones never leaks memory
  if (atmosCache.size > 12) {
    const firstKey = atmosCache.keys().next().value;
    if (firstKey) atmosCache.delete(firstKey);
  }

  const c = document.createElement('canvas');
  c.width = Math.max(1, viewW);
  c.height = Math.max(1, viewH);
  const g = c.getContext('2d')!;

  const atm = ATMOSPHERE_CONFIG[z.id];
  if (atm) {
    const gr = g.createLinearGradient(0, 0, 0, viewH);
    gr.addColorStop(0, atm[0]);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, viewW, viewH);
  }

  const vigGrad = g.createRadialGradient(
    viewW * 0.5,
    viewH * 0.5,
    Math.min(viewW, viewH) * 0.24,
    viewW * 0.5,
    viewH * 0.5,
    Math.max(viewW, viewH) * 0.74
  );
  vigGrad.addColorStop(0, 'rgba(0,0,0,0)');
  vigGrad.addColorStop(1, z.vig);
  g.fillStyle = vigGrad;
  g.fillRect(0, 0, viewW, viewH);

  atmosCache.set(key, c);
  return c;
}

function createPropPainter(ctx: CanvasRenderingContext2D, z: ZoneDef) {
  const rc = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  const ln = (x1: number, y1: number, x2: number, y2: number, c: string, w: number) => {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  const lg = (x1: number, y1: number, x2: number, y2: number, a: string, b: string) => {
    const gr = ctx.createLinearGradient(x1, y1, x2, y2);
    gr.addColorStop(0, a);
    gr.addColorStop(1, b);
    return gr;
  };
  const bl = (x: number, y: number, r: number, c: string, hl?: string) => {
    const gr = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    gr.addColorStop(0, hl || sh(c, 45));
    gr.addColorStop(0.6, c);
    gr.addColorStop(1, sh(c, -42));
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 6.283);
    ctx.fill();
  };
  const glow = (x: number, y: number, r: number, col: string) => {
    const gr = ctx.createRadialGradient(x, y, 1, x, y, r);
    gr.addColorStop(0, col);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const shadow = (x: number, y: number, rx: number, ry: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    glow(0, 0, rx, 'rgba(0,0,0,.4)');
    ctx.restore();
  };
  const poly = (pts: [number, number][], fill: string | CanvasGradient, stroke?: string) => {
    ctx.beginPath();
    pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  };
  const trunk = (x: number, y: number, w: number, h: number, c: string) => {
    poly(
      [
        [x - w, y],
        [x - w * 0.6, y - h],
        [x + w * 0.6, y - h],
        [x + w, y],
      ],
      lg(x - w, 0, x + w, 0, sh(c, 28), sh(c, -38))
    );
  };

  const drawProp = (k: string, x: number, y: number, h: number) => {
    const T = z.tree;
    switch (k) {
      case 'oak':
        shadow(x, y + 12, 26, 9);
        trunk(x, y + 12, 6, 28, '#6b4423');
        bl(x - 12, y - 8, 15, T);
        bl(x + 12, y - 8, 15, T);
        bl(x, y - 18, 20, T);
        bl(x - 6, y - 26, 11, sh(T, 30));
        break;
      case 'pine':
      case 'snowpine':
      case 'arcpine': {
        const c = k === 'arcpine' ? '#5b21b6' : T;
        shadow(x, y + 12, 24, 8);
        trunk(x, y + 14, 4, 12, '#4a2f1b');
        for (let i = 0; i < 4; i++) {
          const w = 26 - i * 5;
          const ty = y + 8 - i * 13;
          poly(
            [
              [x, ty - 18],
              [x - w, ty],
              [x + w, ty],
            ],
            lg(x - w, 0, x + w, 0, sh(c, 34), sh(c, -34))
          );
          if (k === 'snowpine') {
            poly(
              [
                [x, ty - 18],
                [x - w * 0.62, ty - 7],
                [x - w * 0.2, ty - 9],
                [x + w * 0.2, ty - 6],
                [x + w * 0.62, ty - 7],
              ],
              'rgba(248,250,252,.92)'
            );
          }
        }
        if (k === 'arcpine') {
          glow(x, y - 44, 16, 'rgba(240,171,252,.7)');
          bl(x, y - 44, 4, '#f0abfc', '#ffffff');
        }
        break;
      }
      case 'palm': {
        shadow(x, y + 12, 22, 8);
        ctx.strokeStyle = '#7c4a1d';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y + 12);
        ctx.quadraticCurveTo(x + 8, y - 6, x + 4, y - 30);
        ctx.stroke();
        for (let i = 0; i < 7; i++) {
          const a = -3.1 + i * 0.55;
          ctx.strokeStyle = i % 2 ? T : sh(T, 30);
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(x + 4, y - 30);
          ctx.quadraticCurveTo(
            x + 4 + Math.cos(a) * 18,
            y - 30 + Math.sin(a) * 14 - 10,
            x + 4 + Math.cos(a) * 34,
            y - 30 + Math.sin(a) * 8 + 14
          );
          ctx.stroke();
        }
        break;
      }
      case 'jungle':
        shadow(x, y + 12, 30, 10);
        trunk(x, y + 12, 7, 34, '#4a2f1b');
        bl(x - 14, y - 10, 18, T);
        bl(x + 14, y - 10, 18, sh(T, -12));
        bl(x, y - 24, 24, sh(T, 10));
        for (let i = 0; i < 4; i++) {
          ln(x - 20 + i * 13, y - 4, x - 20 + i * 13, y + 14, '#4ade80', 2);
        }
        break;
      case 'deadtree':
      case 'gnarl': {
        const c = k === 'gnarl' ? '#2b2118' : '#57534e';
        shadow(x, y + 12, 18, 6);
        (
          [
            [0, 16, 0, -22, 7],
            [0, -6, -16, -26, 4],
            [0, -12, 15, -30, 4],
            [15, -30, 20, -38, 2.5],
            [-16, -26, -22, -32, 2.5],
          ] as [number, number, number, number, number][]
        ).forEach((q) => ln(x + (q[0] === 15 ? 15 : 0), y + q[1], x + q[2], y + q[3], c, q[4]));
        if (k === 'gnarl') {
          bl(x - 14, y - 28, 7, '#3f6212');
          bl(x + 16, y - 32, 6, '#3f6212');
        }
        break;
      }
      case 'baobab':
        shadow(x, y + 12, 30, 10);
        trunk(x, y + 14, 10, 34, '#8a6a3a');
        ctx.fillStyle = lg(0, y - 34, 0, y - 12, sh(T, 30), sh(T, -20));
        ctx.beginPath();
        ctx.ellipse(x, y - 24, 32, 11, 0, 0, 6.283);
        ctx.fill();
        bl(x - 14, y - 30, 12, sh(T, 15));
        bl(x + 12, y - 30, 13, T);
        break;
      case 'bush':
        shadow(x, y + 8, 22, 7);
        bl(x - 9, y, 11, T);
        bl(x + 9, y, 11, sh(T, -10));
        bl(x, y - 7, 12, sh(T, 12));
        break;
      case 'flower':
        for (let i = 0; i < 6; i++) {
          const fx = x - 16 + i * 6.5;
          const fy = y + (i % 3) * 5 - 4;
          ln(fx, fy + 8, fx, fy, '#3f6212', 1.6);
          bl(fx, fy, 3.4, ['#f9a8d4', '#fde047', '#ffffff', '#c4b5fd', '#fb923c', '#f87171'][(h + i) % 6]);
        }
        break;
      case 'reed':
        for (let i = 0; i < 7; i++) {
          ln(x - 14 + i * 4.5, y + 12, x - 16 + i * 5, y - 22 + (i % 3) * 7, i % 2 ? '#65a30d' : '#84cc16', 2.4);
        }
        break;
      case 'shroom':
        shadow(x, y + 12, 24, 8);
        glow(x, y - 20, 38, ra(T, 0.35));
        trunk(x, y + 14, 6, 24, '#e7e5e4');
        ctx.fillStyle = lg(x - 26, 0, x + 26, 0, sh(T, 50), sh(T, -35));
        ctx.beginPath();
        ctx.ellipse(x, y - 10, 26, 17, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        [
          [-10, -20, 3],
          [8, -24, 4],
          [0, -14, 2.5],
          [16, -16, 2.5],
        ].forEach((q) => {
          ctx.beginPath();
          ctx.arc(x + q[0], y + q[1], q[2], 0, 6.283);
          ctx.fill();
        });
        break;
      case 'cactus':
        shadow(x, y + 12, 18, 6);
        ctx.fillStyle = lg(x - 18, 0, x + 18, 0, '#7cb518', '#3f6212');
        [
          [x - 5, y - 30, 10, 44],
          [x - 18, y - 14, 14, 6],
          [x - 18, y - 26, 6, 16],
          [x + 4, y - 6, 14, 6],
          [x + 12, y - 18, 6, 16],
        ].forEach((q) => {
          ctx.beginPath();
          ctx.roundRect(q[0], q[1], q[2], q[3], 3);
          ctx.fill();
        });
        break;
      case 'bamboo':
        shadow(x, y + 12, 24, 7);
        for (let i = 0; i < 5; i++) {
          const bx = x - 16 + i * 8;
          const top = y - 38 + (i % 2) * 8;
          ctx.fillStyle = lg(bx - 2, 0, bx + 3, 0, '#86efac', '#15803d');
          ctx.fillRect(bx, top, 5, y + 14 - top);
          for (let j = top + 10; j < y + 10; j += 12) rc(bx - 1, j, 7, 2, '#14532d');
          ctx.fillStyle = '#4ade80';
          ctx.beginPath();
          ctx.ellipse(bx + 6, top + 2, 9, 3, 0.4, 0, 6.283);
          ctx.fill();
        }
        break;
      case 'rock':
        shadow(x, y + 10, 22, 7);
        poly(
          [
            [x - 18, y + 10],
            [x - 14, y - 6],
            [x - 4, y - 14],
            [x + 10, y - 10],
            [x + 18, y + 10],
          ],
          lg(x - 18, y - 14, x + 18, y + 10, '#a1a1aa', '#4b5563'),
          'rgba(0,0,0,.3)'
        );
        poly(
          [
            [x - 12, y - 4],
            [x - 4, y - 12],
            [x + 4, y - 9],
            [x - 4, y - 2],
          ],
          'rgba(255,255,255,.22)'
        );
        break;
      case 'ice':
      case 'spike': {
        const c = k === 'ice' ? ['#e0f2fe', '#38bdf8'] : ['#64748b', '#0f172a'];
        shadow(x, y + 10, 18, 6);
        poly(
          [
            [x, y - 36],
            [x - 12, y + 10],
            [x + 12, y + 10],
          ],
          lg(x - 12, 0, x + 12, 0, c[0], c[1]),
          'rgba(255,255,255,.35)'
        );
        poly(
          [
            [x + 8, y - 18],
            [x + 2, y + 10],
            [x + 20, y + 10],
          ],
          lg(x, 0, x + 20, 0, c[0], c[1])
        );
        break;
      }
      case 'crystal':
        shadow(x, y + 10, 20, 6);
        glow(x, y - 6, 34, 'rgba(192,132,252,.4)');
        [
          [-8, -32, -15, 10, 1],
          [9, -22, 2, 10, 0.8],
          [0, -14, -6, 10, 0.6],
        ].forEach((q, i) =>
          poly(
            [
              [x + q[0], y + q[1]],
              [x + q[2], y + q[3]],
              [x + q[2] + 16 * q[4], y + q[3]],
            ],
            lg(x + q[2], 0, x + q[2] + 16, 0, ['#d8b4fe', '#f0abfc', '#c4b5fd'][i], ['#7e22ce', '#a21caf', '#6d28d9'][i]),
            'rgba(255,255,255,.4)'
          )
        );
        break;
      case 'floatrock': {
        poly(
          [
            [x - 20, y],
            [x + 20, y],
            [x + 10, y + 18],
            [x, y + 28],
            [x - 10, y + 16],
          ],
          lg(0, y, 0, y + 28, '#a8a29e', '#44403c')
        );
        ctx.fillStyle = lg(0, y - 6, 0, y + 4, '#86c24a', '#4d7c0f');
        ctx.beginPath();
        ctx.ellipse(x, y, 21, 7, 0, 0, 6.283);
        ctx.fill();
        break;
      }
      case 'spire':
        shadow(x, y + 10, 18, 6);
        poly(
          [
            [x, y - 42],
            [x - 11, y + 10],
            [x + 14, y + 10],
          ],
          lg(x - 11, 0, x + 14, 0, '#78716c', '#292524'),
          'rgba(0,0,0,.35)'
        );
        break;
      case 'lavarock':
        glow(x, y, 36, 'rgba(251,146,60,.4)');
        poly(
          [
            [x - 18, y + 10],
            [x - 13, y - 8],
            [x - 2, y - 16],
            [x + 11, y - 10],
            [x + 18, y + 10],
          ],
          lg(x - 18, y - 16, x + 18, y + 10, '#57261c', '#1c0a07'),
          'rgba(0,0,0,.4)'
        );
        ln(x - 8, y, x + 2, y - 8, '#fb923c', 2);
        ln(x + 2, y - 8, x + 10, y + 2, '#fdba74', 1.6);
        break;
      case 'tent':
        shadow(x, y + 12, 26, 8);
        poly(
          [
            [x, y - 28],
            [x - 24, y + 12],
            [x + 24, y + 12],
          ],
          lg(x - 24, 0, x + 24, 0, '#c2864a', '#7c4a1d'),
          'rgba(0,0,0,.3)'
        );
        poly(
          [
            [x, y - 28],
            [x - 7, y + 12],
            [x + 7, y + 12],
          ],
          '#2b1608'
        );
        ln(x, y - 28, x, y - 36, '#451a03', 2);
        break;
      case 'pagoda':
        shadow(x, y + 12, 26, 8);
        rc(x - 12, y - 2, 24, 16, '#9f1239');
        rc(x - 12, y - 2, 24, 3, '#fbbf24');
        poly(
          [
            [x, y - 30],
            [x - 24, y - 10],
            [x + 24, y - 10],
          ],
          lg(x - 24, 0, x + 24, 0, '#34d399', '#047857')
        );
        poly(
          [
            [x, y - 16],
            [x - 19, y - 1],
            [x + 19, y - 1],
          ],
          lg(x - 19, 0, x + 19, 0, '#34d399', '#047857')
        );
        break;
      case 'totem':
        shadow(x, y + 12, 16, 6);
        trunk(x, y + 14, 8, 50, '#7c4a1d');
        rc(x - 11, y - 22, 22, 5, '#0f766e');
        [
          [-5, -30],
          [2, -30],
          [-5, -12],
          [2, -12],
        ].forEach((q) => rc(x + q[0], y + q[1], 3, 3, '#fde047'));
        rc(x - 6, y - 40, 12, 6, '#fbbf24');
        break;
      case 'pyramid':
        shadow(x, y + 12, 30, 9);
        poly([[x, y - 34], [x - 26, y + 12], [x, y + 12]], '#e0c070');
        poly([[x, y - 34], [x + 26, y + 12], [x, y + 12]], '#a8873f');
        bl(x, y - 34, 3, '#fde047');
        break;
      case 'ruin':
        shadow(x, y + 12, 18, 6);
        ctx.fillStyle = lg(x - 9, 0, x + 9, 0, '#d6d3d1', '#78716c');
        ctx.fillRect(x - 9, y - 28, 18, 40);
        rc(x - 13, y - 32, 26, 6, '#e7e5e4');
        ln(x - 2, y - 20, x + 3, y - 4, '#57534e', 1.5);
        break;
      case 'statue':
        shadow(x, y + 12, 16, 6);
        rc(x - 10, y + 2, 20, 10, '#94a3b8');
        ctx.fillStyle = lg(x - 7, 0, x + 7, 0, '#e2e8f0', '#94a3b8');
        ctx.fillRect(x - 6, y - 24, 12, 26);
        bl(x, y - 30, 7, '#cbd5e1');
        break;
      case 'grave':
        shadow(x, y + 12, 14, 5);
        ctx.fillStyle = lg(x - 9, 0, x + 9, 0, '#cbd5e1', '#6b7280');
        ctx.beginPath();
        ctx.roundRect(x - 9, y - 18, 18, 30, [9, 9, 0, 0]);
        ctx.fill();
        rc(x - 1, y - 12, 2, 12, '#374151');
        rc(x - 5, y - 8, 10, 2, '#374151');
        break;
      case 'hive':
        shadow(x, y + 12, 26, 8);
        ctx.fillStyle = lg(x - 24, 0, x + 24, 0, '#a855f7', '#4c1d95');
        ctx.beginPath();
        ctx.ellipse(x, y + 12, 24, 30, 0, Math.PI, 0);
        ctx.fill();
        [
          [-8, 0],
          [7, -8],
          [0, 6],
        ].forEach((q) => bl(x + q[0], y + q[1], 4, '#12031f'));
        break;
      case 'portal':
        glow(x, y - 8, 40, 'rgba(74,222,128,.55)');
        ctx.strokeStyle = '#44403c';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.ellipse(x, y - 8, 16, 24, 0, 0, 6.283);
        ctx.stroke();
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 2;
        ctx.stroke();
        break;
      case 'moonwell':
        shadow(x, y + 12, 22, 7);
        bl(x, y + 2, 19, '#78716c');
        bl(x, y, 14, '#38bdf8', '#e0f2fe');
        ctx.fillStyle = lg(0, y - 34, 0, y, 'rgba(224,242,254,0)', 'rgba(224,242,254,.6)');
        ctx.fillRect(x - 3, y - 34, 6, 34);
        break;
      case 'bone':
        rc(x - 12, y, 24, 4, '#e5e7eb');
        bl(x - 12, y + 2, 4, '#e5e7eb');
        bl(x + 12, y + 2, 4, '#e5e7eb');
        bl(x, y - 7, 7, '#f1f5f9');
        rc(x - 3, y - 8, 2, 2, '#1f2937');
        rc(x + 1, y - 8, 2, 2, '#1f2937');
        break;
      case 'barrel':
        shadow(x, y + 12, 16, 6);
        ctx.fillStyle = lg(x - 10, 0, x + 10, 0, '#b45309', '#78350f');
        ctx.beginPath();
        ctx.roundRect(x - 10, y - 14, 20, 26, 5);
        ctx.fill();
        rc(x - 10, y - 8, 20, 2, '#3b1d08');
        rc(x - 10, y + 4, 20, 2, '#3b1d08');
        break;
      case 'wheat':
        for (let i = 0; i < 9; i++) {
          const wx = x - 18 + i * 4.5;
          const wy = y - 14 + (i % 3) * 3;
          ln(wx, y + 12, wx, wy, '#ca8a04', 1.6);
          bl(wx, wy, 3, '#fde047');
        }
        break;
      case 'scarecrow':
        shadow(x, y + 12, 14, 5);
        ln(x, y + 14, x, y - 22, '#6b4423', 3.5);
        ln(x - 18, y - 12, x + 18, y - 12, '#6b4423', 3.5);
        bl(x, y - 28, 7, '#fcd34d');
        poly(
          [
            [x - 11, y - 32],
            [x + 11, y - 32],
            [x + 5, y - 42],
            [x - 5, y - 42],
          ],
          '#451a03'
        );
        ln(x - 16, y - 10, x - 18, y - 2, '#fde047', 2);
        ln(x + 16, y - 10, x + 18, y - 2, '#fde047', 2);
        break;
      case 'pool': {
        const gr = ctx.createRadialGradient(x, y, 2, x, y, 28);
        gr.addColorStop(0, 'rgba(120,230,240,.8)');
        gr.addColorStop(0.85, 'rgba(14,116,144,.7)');
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.ellipse(x, y + 4, 32, 13, 0, 0, 6.283);
        ctx.fill();
        break;
      }
      default:
        drawProp('rock', x, y, h);
    }
  };

  const tower = (x: number, y: number, w: number, ht: number, body: string, roof: string, gl?: string) => {
    shadow(x, y + 12, w + 10, 9);
    poly(
      [
        [x - w, y + 12],
        [x - w * 0.7, y - ht],
        [x + w * 0.7, y - ht],
        [x + w, y + 12],
      ],
      lg(x - w, 0, x + w, 0, sh(body, 30), sh(body, -40))
    );
    for (let j = y - ht + 14; j < y + 4; j += 16) rc(x - 2.5, j, 5, 8, gl || '#1c1917');
    poly(
      [
        [x, y - ht - 22],
        [x - w - 4, y - ht + 2],
        [x + w + 4, y - ht + 2],
      ],
      lg(x - w, 0, x + w, 0, sh(roof, 20), sh(roof, -30))
    );
  };

  const house = (x: number, y: number, w: number, ht: number, wall: string, roof: string, gl: string, pt?: number) => {
    shadow(x, y + 14, w + 12, 9);
    ctx.fillStyle = lg(x - w, 0, x + w, 0, sh(wall, 25), sh(wall, -30));
    ctx.fillRect(x - w, y - ht + 14, w * 2, ht);
    poly(
      [
        [x, y - ht - (pt || 18)],
        [x - w - 8, y - ht + 16],
        [x + w + 8, y - ht + 16],
      ],
      lg(x - w, 0, x + w, 0, sh(roof, 25), sh(roof, -30)),
      'rgba(0,0,0,.3)'
    );
    rc(x - 5, y, 10, 14, '#3b1d08');
    glow(x - w + 10, y - ht + 28, 14, ra(gl, 0.4));
    glow(x + w - 10, y - ht + 28, 14, ra(gl, 0.4));
    rc(x - w + 6, y - ht + 24, 8, 8, gl);
    rc(x + w - 14, y - ht + 24, 8, 8, gl);
  };

  const drawLandmark = (k: string, x: number, y: number, h: number) => {
    switch (k) {
      case 'windmill':
        tower(x, y, 16, 44, '#d6c7a1', '#7c2d12');
        break;
      case 'watchtower':
        tower(x, y, 14, 52, '#8b6b47', '#7f1d1d', '#fde68a');
        break;
      case 'lighthouse':
        tower(x, y, 14, 60, '#f1f5f9', '#b91c1c', '#fde68a');
        glow(x, y - 60, 50, 'rgba(254,240,138,.5)');
        break;
      case 'forge':
        tower(x, y, 18, 36, '#44403c', '#1c1917', '#fb923c');
        glow(x, y - 50, 40, 'rgba(251,146,60,.6)');
        break;
      case 'cottage':
        house(x, y, 24, 22, '#e7d8b8', '#9a3412', '#fde68a');
        break;
      case 'gothic':
        house(x, y, 22, 36, '#3f3f46', '#1e1b4b', '#fbbf24', 30);
        break;
      case 'yurt':
        shadow(x, y + 14, 30, 9);
        ctx.fillStyle = lg(x - 26, 0, x + 26, 0, '#f5f5f4', '#a8a29e');
        ctx.beginPath();
        ctx.ellipse(x, y + 4, 26, 16, 0, 0, 6.283);
        ctx.fill();
        poly(
          [
            [x, y - 24],
            [x - 28, y + 2],
            [x + 28, y + 2],
          ],
          lg(x - 28, 0, x + 28, 0, '#a16207', '#451a03')
        );
        rc(x - 4, y + 2, 8, 10, '#1c1917');
        break;
      case 'lamp':
        ln(x, y + 12, x, y - 30, '#292524', 3);
        glow(x, y - 32, 34, 'rgba(253,224,71,.65)');
        bl(x, y - 32, 4, '#fde047', '#ffffff');
        break;
      case 'palisade':
        for (let i = 0; i < 7; i++) {
          const px = x - 30 + i * 10;
          const t = (i % 2) * 6;
          poly(
            [
              [px - 4, y + 12],
              [px - 4, y - 14 - t],
              [px, y - 24 - t],
              [px + 4, y - 14 - t],
              [px + 4, y + 12],
            ],
            lg(px - 4, 0, px + 4, 0, '#a16207', '#451a03')
          );
        }
        break;
      case 'hordebanner':
        ln(x, y + 14, x, y - 44, '#292524', 4);
        poly(
          [
            [x, y - 42],
            [x + 26, y - 36],
            [x + 22, y - 22],
            [x + 26, y - 8],
            [x, y - 14],
          ],
          lg(x, 0, x + 26, 0, '#dc2626', '#7f1d1d')
        );
        bl(x + 12, y - 26, 5, '#111827');
        poly(
          [
            [x - 4, y - 44],
            [x, y - 54],
            [x + 4, y - 44],
          ],
          '#9ca3af'
        );
        break;
      case 'ziggurat': {
        shadow(x, y + 14, 40, 12);
        const col = z.id === 'zuldazar' ? '#d9b96a' : '#6b7a5a';
        for (let i = 0; i < 4; i++) {
          const w = 38 - i * 8;
          ctx.fillStyle = lg(x - w, 0, x + w, 0, sh(col, 22), sh(col, -45));
          ctx.fillRect(x - w, y - 2 - i * 14, w * 2, 15);
        }
        bl(x, y - 50, 4, '#fde047', '#ffffff');
        if (z.id === 'zuldazar') glow(x, y - 50, 26, 'rgba(253,224,71,.5)');
        break;
      }
      case 'moonpillar':
      case 'arcpillar':
      case 'obelisk':
      case 'jadestatue':
      case 'earthenstatue': {
        const map: Record<string, [string, string]> = {
          moonpillar: ['#6b7ea8', '#7dd3fc'],
          arcpillar: ['#4c3a69', '#e879f9'],
          obelisk: [z.id === 'tanaris' ? '#a8873f' : '#292524', '#38bdf8'],
          jadestatue: ['#2f9e6e', '#bbf7d0'],
          earthenstatue: ['#94a3b8', '#7dd3fc'],
        };
        const m = map[k];
        shadow(x, y + 14, 22, 8);
        glow(x, y - 20, 48, ra(m[1], 0.36));
        poly(
          [
            [x - 12, y + 12],
            [x - 8, y - 44],
            [x, y - 54],
            [x + 8, y - 44],
            [x + 12, y + 12],
          ],
          lg(x - 12, 0, x + 12, 0, sh(m[0], 35), sh(m[0], -40)),
          'rgba(0,0,0,.3)'
        );
        for (let j = 0; j < 4; j++) rc(x - 2, y - 38 + j * 12, 4, 5, m[1]);
        break;
      }
      case 'giantshroom':
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1.9, 1.9);
        drawProp('shroom', 0, 0, h);
        ctx.restore();
        break;
      case 'portal':
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1.8, 1.8);
        drawProp('portal', 0, 0, h);
        ctx.restore();
        break;
      case 'floatisle': {
        poly(
          [
            [x - 34, y],
            [x + 34, y],
            [x + 22, y + 22],
            [x + 6, y + 44],
            [x - 8, y + 26],
            [x - 26, y + 20],
          ],
          lg(0, y, 0, y + 44, '#a8a29e', '#3f3f46')
        );
        ctx.fillStyle = lg(0, y - 12, 0, y + 4, '#a3e635', '#4d7c0f');
        ctx.beginPath();
        ctx.ellipse(x, y, 35, 12, 0, 0, 6.283);
        ctx.fill();
        bl(x - 10, y - 12, 12, '#15803d');
        bl(x + 12, y - 10, 10, '#16a34a');
        ctx.fillStyle = lg(0, y + 12, 0, y + 52, 'rgba(186,230,253,.7)', 'rgba(186,230,253,0)');
        ctx.fillRect(x + 16, y + 12, 3, 40);
        break;
      }
      case 'citadel':
        shadow(x, y + 14, 34, 10);
        glow(x, y - 40, 60, 'rgba(125,211,252,.25)');
        [
          [-22, 50],
          [0, 72],
          [22, 46],
        ].forEach((q) =>
          poly(
            [
              [x + q[0], y - q[1]],
              [x + q[0] - 10, y + 12],
              [x + q[0] + 10, y + 12],
            ],
            lg(x + q[0] - 10, 0, x + q[0] + 10, 0, '#64748b', '#0f172a'),
            'rgba(125,211,252,.4)'
          )
        );
        bl(x, y - 70, 4, '#7dd3fc', '#ffffff');
        break;
      case 'crystalpillar':
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1.8, 1.8);
        drawProp('crystal', 0, -4, h);
        ctx.restore();
        break;
      case 'dragonarch':
        shadow(x, y + 14, 34, 10);
        ctx.lineCap = 'butt';
        ctx.strokeStyle = '#8b7d6b';
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(x, y + 12, 24, Math.PI, 0);
        ctx.stroke();
        ctx.strokeStyle = '#cfc4ae';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(x, y + 8, 24, Math.PI, 0);
        ctx.stroke();
        glow(x, y - 8, 22, 'rgba(125,211,252,.35)');
        break;
      default:
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1.6, 1.6);
        drawProp(k, 0, 0, h);
        ctx.restore();
    }
  };

  return { drawProp, drawLandmark };
}

function getStamp(z: ZoneDef, kind: string, isLandmark: boolean, variant: number): StampEntry {
  const key = `${z.id}|${isLandmark ? 'l' : 'p'}|${kind}|${variant}`;
  const cached = stampCache.get(key);
  if (cached) return cached;

  const size = isLandmark ? 220 : 128;
  const ax = isLandmark ? 110 : 64;
  const ay = isLandmark ? 156 : 86;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d')!;
  const painter = createPropPainter(g, z);
  if (isLandmark) {
    painter.drawLandmark(kind, ax, ay, variant);
  } else {
    painter.drawProp(kind, ax, ay, variant);
  }

  const entry: StampEntry = { canvas: c, ax, ay };
  stampCache.set(key, entry);
  return entry;
}

const SWAY_PROPS = new Set(['oak', 'pine', 'snowpine', 'arcpine', 'palm', 'jungle', 'reed', 'bamboo', 'wheat', 'bush']);

export function renderZoneBackdrop(
  ctx: CanvasRenderingContext2D,
  z: ZoneDef,
  camX: number,
  camY: number,
  viewW: number,
  viewH: number,
  now: number
): void {
  const th = ZONE_THEMES[z.id] || ZONE_THEMES.elwynn;
  const tx = getGroundTex(ctx, z);

  // Tiled ground layers
  const fillPat = (pat: CanvasPattern | null, S: number, ox: number, oy: number) => {
    if (!pat) return;
    ctx.save();
    ctx.translate(-(((ox % S) + S) % S), -(((oy % S) + S) % S));
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, viewW + S, viewH + S);
    ctx.restore();
  };

  fillPat(tx.base, 512, camX, camY);
  fillPat(tx.big, 1280, camX * 0.97, camY * 0.97);

  // Winding road
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const path = (dy: number) => {
    ctx.beginPath();
    for (let x = camX - 48, f = true; x <= camX + viewW + 48; x += 32, f = false) {
      const X = x - camX;
      const Y = Math.sin(x * 0.003) * 140 - camY + dy;
      if (f) ctx.moveTo(X, Y);
      else ctx.lineTo(X, Y);
    }
  };
  path(0);
  ctx.strokeStyle = ra(sh(z.road, -70), 0.32);
  ctx.lineWidth = 88;
  ctx.stroke();
  path(0);
  ctx.strokeStyle = ra(z.road, 0.78);
  ctx.lineWidth = 64;
  ctx.stroke();
  path(0);
  ctx.strokeStyle = ra(sh(z.road, 28), 0.55);
  ctx.lineWidth = 40;
  ctx.stroke();
  [-12, 12].forEach((o) => {
    path(o);
    ctx.strokeStyle = ra(sh(z.road, -60), 0.2);
    ctx.lineWidth = 3;
    ctx.stroke();
  });
  ctx.restore();

  // Cached props & landmarks grid
  const tile = 96;
  const y0 = Math.floor(camY / tile) * tile;
  const x0 = Math.floor(camX / tile) * tile;
  const nowSec = now * 0.001;

  for (let y = y0 - tile; y < camY + viewH + tile * 2; y += tile) {
    for (let x = x0 - tile; x < camX + viewW + tile; x += tile) {
      const gx = Math.floor(x / tile);
      const gy = Math.floor(y / tile);
      const hash = ((gx * 73856093) ^ (gy * 19349663)) >>> 0;
      const distRoad = Math.abs(y + 48 - Math.sin((x + 48) * 0.003) * 140);
      if (distRoad < 78) continue;
      const cl = Math.sin(gx * 0.41 + 1.3) * Math.cos(gy * 0.37) + Math.sin((gx - gy) * 0.17);
      const dens = cl > 0.5 ? 7 : cl > -0.2 ? 3 : 1;

      const px = x - camX + 14 + ((hash >> 5) % 68);
      const py = y - camY + 14 + ((hash >> 11) % 68);

      if (hash % 61 === 7 && distRoad > 120) {
        const kind = th.l[(hash >> 6) % th.l.length];
        const stamp = getStamp(z, kind, true, 0);
        if (kind === 'floatisle') {
          ctx.fillStyle = 'rgba(0,0,0,0.34)';
          ctx.beginPath();
          ctx.ellipse(px, py + 34, 34, 11, 0, 0, 6.283);
          ctx.fill();
          const fy = -14 + Math.sin(nowSec * 0.9 + hash) * 4;
          ctx.drawImage(stamp.canvas, px - stamp.ax, py + fy - stamp.ay);
        } else if (kind === 'windmill') {
          ctx.drawImage(stamp.canvas, px - stamp.ax, py - stamp.ay);
          ctx.save();
          ctx.translate(px, py - 40);
          ctx.rotate(now * 0.0004 + (hash % 6));
          for (let i = 0; i < 4; i++) {
            ctx.rotate(1.5708);
            ctx.fillStyle = '#78350f';
            ctx.fillRect(-2, -34, 4, 34);
            ctx.fillStyle = 'rgba(245,235,210,.9)';
            ctx.fillRect(2, -34, 10, 22);
          }
          ctx.restore();
        } else if (kind === 'crystalpillar') {
          const fy = Math.sin(nowSec * 1.1 + hash) * 3;
          ctx.drawImage(stamp.canvas, px - stamp.ax, py + fy - stamp.ay);
        } else {
          ctx.drawImage(stamp.canvas, px - stamp.ax, py - stamp.ay);
        }
      } else if (hash % 19 < dens) {
        const kind = th.t[(hash >> 7) % th.t.length];
        const sc = 0.85 + ((hash >> 14) % 40) / 100;
        const variant = kind === 'flower' ? hash % 3 : 0;
        const stamp = getStamp(z, kind, false, variant);

        if (kind === 'floatrock') {
          ctx.fillStyle = 'rgba(0,0,0,0.32)';
          ctx.beginPath();
          ctx.ellipse(px, py + 22 * sc, 18 * sc, 6 * sc, 0, 0, 6.283);
          ctx.fill();
          const fy = (-16 + Math.sin(nowSec + hash) * 3) * sc;
          ctx.drawImage(
            stamp.canvas,
            px - stamp.ax * sc,
            py + fy - stamp.ay * sc,
            stamp.canvas.width * sc,
            stamp.canvas.height * sc
          );
        } else if (SWAY_PROPS.has(kind)) {
          const skew = Math.sin(nowSec * 1.1 + (hash % 7)) * 0.032;
          ctx.save();
          ctx.translate(px, py);
          ctx.transform(sc, 0, skew * sc, sc, 0, 0);
          ctx.drawImage(stamp.canvas, -stamp.ax, -stamp.ay);
          ctx.restore();
        } else {
          ctx.drawImage(
            stamp.canvas,
            px - stamp.ax * sc,
            py - stamp.ay * sc,
            stamp.canvas.width * sc,
            stamp.canvas.height * sc
          );
        }
      }
    }
  }
}

export function renderZoneAtmosphere(
  ctx: CanvasRenderingContext2D,
  z: ZoneDef,
  viewW: number,
  viewH: number,
  now: number
): void {
  const th = ZONE_THEMES[z.id] || ZONE_THEMES.elwynn;
  const aCfg = AMBIENT_CONFIG[th.a];
  if (aCfg) {
    const t = now * 0.001;
    const n = th.a === 'fog' ? 6 : 24;
    ctx.save();
    ctx.globalAlpha = aCfg[2];
    ctx.fillStyle = aCfg[0];
    for (let i = 0; i < n; i++) {
      const s1 = ((i * 9301 + 49297) % 233280) / 233280;
      const s2 = ((i * 7919 + 13) % 1000) / 1000;
      const vx = th.a === 'snow' ? -18 : th.a === 'dust' ? 60 : 14;
      const vy =
        th.a === 'snow'
          ? 50
          : th.a === 'leaf'
            ? 28
            : ['ember', 'spore', 'mana', 'wisp', 'void'].includes(th.a)
              ? -30
              : 8;
      let x = (s1 * viewW + t * vx * (0.5 + s2)) % viewW;
      if (x < 0) x += viewW;
      let y = (s2 * viewH + t * vy * (0.5 + s1)) % viewH;
      if (y < 0) y += viewH;
      if (th.a === 'fog') {
        ctx.beginPath();
        ctx.ellipse(x, y, 160, 60, 0, 0, 6.283);
        ctx.fill();
      } else if (th.a === 'leaf' || th.a === 'dust') {
        ctx.fillRect(x, y, aCfg[1] + 2, 2);
      } else {
        ctx.beginPath();
        ctx.arc(x, y, aCfg[1], 0, 6.283);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  const atm = ATMOSPHERE_CONFIG[z.id];
  if (atm) {
    if (atm[2]) {
      ctx.fillStyle = `rgba(255,90,20,${0.05 + 0.035 * Math.sin(now * 0.0014)})`;
      ctx.fillRect(0, 0, viewW, viewH);
    }
    if (atm[1]) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,245,200,0.038)';
      for (let i = 0; i < 4; i++) {
        const x = (i * 0.31 + 0.08) * viewW + Math.sin(now * 0.00033 + i) * 30;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 86, 0);
        ctx.lineTo(x - viewH * 0.5 + 86, viewH);
        ctx.lineTo(x - viewH * 0.5 - 22, viewH);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Blit cached sky tint + obsidian dark-mode vignette
  ctx.drawImage(getAtmosOverlay(z, viewW, viewH), 0, 0);
}
