import { useEffect, useRef, useState } from 'react';
import { Coffee } from 'lucide-react';

const DONATE_URL = 'https://buymeacoffee.com/AS2d';

interface WebsiteHomeProps {
  onPlayNow: () => void;
  hasLocalSave: boolean;
  savedGold: number;
  savedRunActive: boolean;
}

const CLASSES_DATA = [
  { name: 'Warrior', color: '#C8A070', desc: 'Cleave through packs with light brown steel arcs and dust shockwaves.' },
  { name: 'Paladin', color: '#FACC15', desc: 'Consecrate the ground with radiant yellow light and golden hammers.' },
  { name: 'Hunter', color: '#22C55E', desc: 'Rain green arrows, volleys, and feathered strikes from afar.' },
  { name: 'Rogue', color: '#B91C1C', desc: 'Shred enemies with blood red blades, daggers, and fan of knives.' },
  { name: 'Priest', color: '#F8FAFC', desc: 'Purge hordes with pure white halos and radiant light beams.' },
  { name: 'Unholy Paladin', color: '#FF1E42', desc: 'Strike with frost cyan, neon red runes, and unholy green miasma.' },
  { name: 'Shaman', color: '#1D4ED8', desc: 'Unleash dark blue electric storms and branching chain lightning.' },
  { name: 'Mage', color: '#A855F7', desc: 'Cast arcane runes, astral hexagrams, and explosive orbs.' },
  { name: 'Necromancer', color: '#7E22CE', desc: 'Flood the arena with purple soulfire, curses, and spectral wisps.' },
  { name: 'Monk', color: '#2DD4BF', desc: 'Flow with aquamarine chi spirals, mist rings, and sweeping strikes.' },
  { name: 'Nature Mage', color: '#F97316', desc: 'Summon swirling orange and green falling leaves and wild vines.' },
  { name: 'Demon Fighter', color: '#7C3AED', desc: 'Slice through swarms with dark purple neon glaives and eye beams.' },
  { name: 'Enoker Magi', color: '#090B10', desc: 'Scorch the battlefield with black neon void beams and draconic surge.' },
] as const;

const ZONES_DATA = [
  { name: 'Forest of Elvym', boss: 'Hogger', reward: '+250g', dungeon: 'Mines of Fargodepths', color: '#3f7d3a' },
  { name: "Tar'Duro", boss: 'Gazlowe Warlord', reward: '+250g', dungeon: 'Chasm of Fire', color: '#b86b35' },
  { name: 'EastFall', boss: 'Edwin VanCleef', reward: '+250g', dungeon: 'The Deepmines', color: '#a68346' },
  { name: 'The Desolate Barrens', boss: 'Mankrik Nemesis', reward: '+250g', dungeon: 'Screaming Caverns', color: '#b98f45' },
  { name: 'Wood of Dusk', boss: "Mor'Ladim", reward: '+250g', dungeon: 'Grove of Twilight', color: '#2a3d33' },
  { name: 'Vale of Ashen', boss: 'Grommash Shade', reward: '+250g', dungeon: 'Whitefathom Depths', color: '#2f6e52' },
  { name: "Vale of Choking'Thorns", boss: 'Hakkar Avatar', reward: '+250g', dungeon: "Gurub'Zool", color: '#2f7a44' },
  { name: 'Burning Gorge', boss: 'Ragnaros Echo', reward: '+250g', dungeon: 'The Hold of Blackrocks', color: '#4a251d' },
  { name: "Ris'Tana", boss: 'Sandfury Pharaoh', reward: '+250g', dungeon: "Farak'Zool", color: '#d6b267' },
  { name: 'Salathos', boss: "C'Thun Fragment", reward: '+250g', dungeon: "Quiraj'Ahnn", color: '#9c7844' },
  { name: 'The Maelstrom Depths', boss: 'Therazane Fury', reward: '+250g', dungeon: 'The Center of Stone', color: '#475569' },
  { name: 'Crown of Ice', boss: 'The Lich King', reward: '+250g', dungeon: 'Pit of Ice', color: '#6d8294' },
  { name: 'Green Gem Forest', boss: 'Sha of Doubt', reward: '+250g', dungeon: 'Temple of the Gem Dragon', color: '#348c62' },
  { name: "Summit of Lai 'Kun", boss: 'Nalak Stormlord', reward: '+250g', dungeon: 'Monastery of Shadow', color: '#cfe3ed' },
  { name: "Amar'Sur", boss: "Gul'dan Remnant", reward: '+250g', dungeon: 'Court of Burning Suns', color: '#4c3a69' },
  { name: "Dazar'Zula", boss: 'King Rastakhan', reward: '+250g', dungeon: 'Queens Rest', color: '#3b8252' },
  { name: "Dan'Gul's Portal", boss: 'Magtheridon', reward: '+250g', dungeon: 'Tower of Hellfire', color: '#8f3322' },
  { name: "Bos'Orii", boss: "The Arbiter's Echo", reward: '+250g', dungeon: "Vesh'Tazah", color: '#4c576b' },
  { name: "Bastion's Keep", boss: 'Devos, Paragon', reward: '+250g', dungeon: 'Ascending Spire', color: '#c4b878' },
  { name: "Draxx'mal", boss: 'Margrave Krexus', reward: '+250g', dungeon: 'Arena of Plague', color: '#3e5435' },
  { name: 'Wealding Arden', boss: "Mueh'zala Shade", reward: '+250g', dungeon: 'Da Other Realm', color: '#24416b' },
  { name: "Vampire's Lair", boss: 'Sire Denathrius', reward: '+250g', dungeon: 'TransylNathria', color: '#4a353a' },
  { name: 'The Mavv', boss: 'The Jailer', reward: '+250g', dungeon: 'Tower of the Punished', color: '#2e3036' },
] as const;

export function WebsiteHome({
  onPlayNow,
  hasLocalSave,
  savedGold,
  savedRunActive,
}: WebsiteHomeProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const emberCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const vpCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [embedModalOpen, setEmbedModalOpen] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  const scrollToSection = (id: string) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    if (id === 'top') {
      container.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = container.querySelector(`#${id}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Ambient ember particles
  useEffect(() => {
    const canvas = emberCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const embers = Array.from({ length: 42 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.8 + 0.5,
      vy: -(Math.random() * 0.45 + 0.15),
      vx: (Math.random() - 0.5) * 0.25,
      a: Math.random() * 0.6 + 0.2,
    }));

    let rafId = 0;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of embers) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(230, 184, 76, ${p.a})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(animate);
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Ambient canvas behind video placeholder
  useEffect(() => {
    const canvas = vpCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let tick = 0;
    let rafId = 0;
    const animate = () => {
      const w = (canvas.width = canvas.clientWidth || 800);
      const h = (canvas.height = canvas.clientHeight || 450);
      tick += 0.015;
      const grad = ctx.createRadialGradient(
        w * (0.5 + Math.sin(tick) * 0.12),
        h * (0.5 + Math.cos(tick * 0.8) * 0.1),
        20,
        w * 0.5,
        h * 0.5,
        w * 0.65
      );
      grad.addColorStop(0, 'rgba(201, 151, 44, 0.2)');
      grad.addColorStop(0.5, 'rgba(13, 17, 26, 0.95)');
      grad.addColorStop(1, '#07090f');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Close video embed modal on Escape
  useEffect(() => {
    if (!embedModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEmbedModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [embedModalOpen]);

  return (
    <div
      ref={scrollContainerRef}
      data-testid="website-home"
      className="fixed inset-0 z-40 overflow-y-auto overflow-x-hidden bg-obsidian-950 text-slate-100 antialiased selection:bg-gold-500/30 selection:text-gold-300 dark-scroll scroll-smooth"
    >
      {/* Ambient ember particle background */}
      <canvas
        ref={emberCanvasRef}
        className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-55"
        aria-hidden="true"
      />

      {/* Sticky Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-obsidian-950/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => scrollToSection('top')}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-gold-500/40 bg-gold-500/10 font-display text-sm font-black text-gold-400">
              AS
            </span>
            <span className="font-display text-sm font-bold tracking-wider text-slate-100 sm:text-base">
              Azeroth Survivorz <span className="text-gold-400">2d</span>
            </span>
          </button>

          <nav className="hidden items-center gap-6 text-xs font-medium text-slate-300 md:flex">
            <button
              type="button"
              onClick={() => scrollToSection('showcase')}
              className="transition hover:text-gold-300 cursor-pointer"
            >
              Gameplay
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="transition hover:text-gold-300 cursor-pointer"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('classes')}
              className="transition hover:text-gold-300 cursor-pointer"
            >
              Classes
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('zones')}
              className="transition hover:text-gold-300 cursor-pointer"
            >
              Zones &amp; Dungeons
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href={DONATE_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="header-donate"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-obsidian-900/80 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-gold-400/50 hover:text-gold-300"
            >
              <Coffee className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
              Buy me a coffee
            </a>
            <button
              type="button"
              data-testid="header-play-now"
              onClick={onPlayNow}
              className="inline-flex items-center gap-2 rounded-lg border border-gold-400/50 bg-gradient-to-b from-gold-400 to-gold-600 px-4 py-2 text-xs font-bold tracking-wide text-obsidian-950 shadow-lg shadow-gold-500/20 transition hover:brightness-110 cursor-pointer"
            >
              Play Now
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="relative z-10">
        {/* Hero Section */}
        <section className="relative mx-auto max-w-7xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24 lg:px-8">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-3.5 py-1 text-xs font-semibold text-gold-300">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
            13 Classes · 27 Races · 23 Zones · 23 Dungeons
          </div>

          <h1 className="mx-auto mt-6 max-w-4xl font-display text-4xl font-black tracking-tight text-slate-50 sm:text-6xl lg:text-7xl">
            Survive the Legion Across{' '}
            <span className="bg-gradient-to-r from-gold-300 via-gold-400 to-gold-600 bg-clip-text text-transparent">
              Azeroth
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
            A Vampire Survivors-style dark-fantasy action game set across{' '}
            <strong className="text-slate-200">23 fantasy zones</strong> and{' '}
            <strong className="text-slate-200">23 unlockable dungeons</strong>. Master 13 iconic
            classes, stack talent trees, collect tier armor sets, and survive relentless 10-minute
            boss runs.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              data-testid="hero-play-now"
              onClick={onPlayNow}
              className="gold-glow inline-flex items-center gap-2.5 rounded-xl border border-gold-300/60 bg-gradient-to-b from-gold-300 via-gold-400 to-gold-600 px-7 py-3.5 text-sm font-extrabold tracking-wide text-obsidian-950 transition hover:scale-[1.02] hover:brightness-110 cursor-pointer"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
              Play Now
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('showcase')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-obsidian-900/80 px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-gold-500/40 hover:bg-obsidian-800 cursor-pointer"
            >
              Watch Gameplay
            </button>
          </div>

          {hasLocalSave && (
            <p className="mt-4 text-[11px] font-medium text-slate-400">
              Local save detected on this computer ·{' '}
              <span className="font-mono text-gold-300">{savedGold}g</span> banked
              {savedRunActive ? ' · Mid-run checkpoint ready' : ''}
            </p>
          )}

          {/* Quick Stats Strip */}
          <div className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-obsidian-900/75 p-4 backdrop-blur-sm">
              <div className="font-display text-2xl font-black text-gold-400">13</div>
              <div className="mt-0.5 text-xs text-slate-400">Playable Classes</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-obsidian-900/75 p-4 backdrop-blur-sm">
              <div className="font-display text-2xl font-black text-gold-400">27</div>
              <div className="mt-0.5 text-xs text-slate-400">Classic Races</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-obsidian-900/75 p-4 backdrop-blur-sm">
              <div className="font-display text-2xl font-black text-gold-400">23</div>
              <div className="mt-0.5 text-xs text-slate-400">Zones to Conquer</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-obsidian-900/75 p-4 backdrop-blur-sm">
              <div className="font-display text-2xl font-black text-gold-400">23</div>
              <div className="mt-0.5 text-xs text-slate-400">Unlockable Dungeons</div>
            </div>
          </div>
        </section>

        {/* Gameplay Video Showcase */}
        <section id="showcase" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-100 sm:text-3xl">
                Gameplay Showcase
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                See spell evolutions, horde density, and boss fights in action.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEmbedModalOpen(true)}
              className="rounded-lg border border-white/15 bg-obsidian-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-gold-500/40 hover:text-gold-300 cursor-pointer"
            >
              How to swap video
            </button>
          </div>

          <div className="overflow-hidden rounded-2xl border border-gold-500/30 bg-obsidian-900 shadow-2xl">
            <div className="relative aspect-video w-full overflow-hidden bg-obsidian-950">
              <canvas ref={vpCanvasRef} className="h-full w-full" aria-hidden="true" />
              <video
                ref={videoRef}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                  videoReady ? 'opacity-100' : 'opacity-0'
                }`}
                controls
                playsInline
                muted
                loop
                onLoadedData={() => setVideoReady(true)}
              >
                <source src="./gameplay.mp4" type="video/mp4" />
              </video>
              {!videoReady && (
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-obsidian-950/35 p-6 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-gold-400/50 bg-obsidian-950/80 text-gold-400 shadow-lg">
                    <svg
                      className="h-7 w-7 translate-x-0.5"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                  <p className="mt-4 font-display text-lg font-bold text-slate-100">
                    Gameplay Video Ready
                  </p>
                  <p className="mt-1 max-w-md text-xs text-slate-300">
                    Drop a <span className="font-mono text-gold-300">gameplay.mp4</span> file into{' '}
                    <span className="font-mono text-gold-300">public/</span> to play it
                    automatically here.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Core Features */}
        <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="font-display text-2xl font-bold text-slate-100 sm:text-3xl">
              Core Features
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Built for relentless replayability and escalating power fantasies.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-obsidian-900/80 p-5 transition hover:border-gold-500/35">
              <h3 className="font-display text-base font-bold text-gold-300">
                10-Minute Boss Runs
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Survive escalating enemy waves across each zone until the signature boss spawns at
                the climax for a <span className="font-mono text-gold-400">+250g</span> reward.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-obsidian-900/80 p-5 transition hover:border-gold-500/35">
              <h3 className="font-display text-base font-bold text-gold-300">
                23 Unlockable Dungeons
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Clearing a zone permanently unlocks its matching dungeon—from{' '}
                <span className="text-slate-200">Mines of Fargodepths</span> all the way to{' '}
                <span className="text-slate-200">Tower of the Punished</span>.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-obsidian-900/80 p-5 transition hover:border-gold-500/35">
              <h3 className="font-display text-base font-bold text-gold-300">
                Talent Trees &amp; Tier Sets
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Invest gold between runs into permanent talent upgrades and chase iconic tier armor
                sets to push higher difficulties.
              </p>
            </div>
          </div>
        </section>

        {/* 13 Classes Section (No role labels or filters) */}
        <section id="classes" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-100 sm:text-3xl">
                13 Iconic Classes
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Every champion is built to unleash devastating damage and clear massive waves.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {CLASSES_DATA.map((c) => (
              <div
                key={c.name}
                className="rounded-xl border border-white/10 bg-obsidian-900/80 p-4 transition hover:border-gold-500/40 hover:bg-obsidian-800"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{
                      background:
                        c.name === 'Unholy Paladin'
                          ? 'linear-gradient(135deg, #38bdf8 0%, #ff1e42 50%, #39ff14 100%)'
                          : c.name === 'Nature Mage'
                            ? 'linear-gradient(135deg, #f97316 0%, #22c55e 100%)'
                            : c.color,
                      boxShadow:
                        c.name === 'Enoker Magi'
                          ? '0 0 0 1.5px #00f5ff, 0 0 10px rgba(0, 245, 255, 0.85)'
                          : c.name === 'Demon Fighter'
                            ? '0 0 10px rgba(232, 121, 249, 0.85)'
                            : `0 0 10px ${c.color}88`,
                    }}
                  />
                  <h3 className="font-display text-sm font-bold text-slate-100">{c.name}</h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{c.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 23 Zones & 23 Dungeons */}
        <section id="zones" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="font-display text-2xl font-bold text-slate-100 sm:text-3xl">
              23 Zones &amp; Unlockable Dungeons
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-400">
              Every zone spans a tense 10-minute escalation ending in a signature boss encounter for
              a <span className="font-semibold text-gold-400">+250g</span> reward. Clearing a zone
              unlocks its matching dungeon.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-1.5 text-xs font-medium text-gold-300">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
              More zones and dungeons will be added in future updates
            </div>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ZONES_DATA.map((z) => (
              <div
                key={z.name}
                className="rounded-xl border border-white/10 bg-obsidian-900/80 p-4 transition hover:border-gold-500/40 hover:bg-obsidian-800"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-slate-100">{z.name}</h3>
                  <span
                    className="h-3 w-3 shrink-0 rounded-sm border border-white/20"
                    style={{ backgroundColor: z.color }}
                  />
                </div>
                <p className="mt-1.5 text-xs text-slate-400">
                  Boss: <span className="text-slate-200">{z.boss}</span> ·{' '}
                  <span className="font-mono text-gold-400">{z.reward}</span>
                </p>
                <div className="mt-2.5 flex items-center gap-1.5 border-t border-white/5 pt-2 text-[11px] text-slate-400">
                  <svg
                    className="h-3 w-3 shrink-0 text-gold-400/80"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 9.9-1" />
                  </svg>
                  <span>
                    Unlocks: <span className="font-medium text-gold-300">{z.dungeon}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-obsidian-950/90 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center text-xs text-slate-500 sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <div>
            <span className="font-display font-bold text-slate-300">Azeroth Survivorz 2d</span> ·
            Fan-made dark-fantasy survivors game · Progress saves automatically to your computer
          </div>
          <div className="flex items-center gap-4">
            <a
              href={DONATE_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="footer-donate"
              className="inline-flex items-center gap-1.5 font-semibold text-slate-300 transition hover:text-gold-300"
            >
              <Coffee className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
              Buy me a coffee
            </a>
            <button
              type="button"
              data-testid="footer-launch-game"
              onClick={onPlayNow}
              className="font-semibold text-gold-400 transition hover:text-gold-300 cursor-pointer"
            >
              Launch Game →
            </button>
          </div>
        </div>
      </footer>

      {/* Video Embed Help Modal */}
      {embedModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEmbedModalOpen(false);
          }}
        >
          <div className="w-full max-w-lg rounded-2xl border border-gold-500/30 bg-obsidian-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-100">
                Add Your Gameplay Video
              </h3>
              <button
                type="button"
                onClick={() => setEmbedModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-slate-100 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-400 select-text">
              Option 1: Place an MP4 named{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-gold-300 select-text">
                gameplay.mp4
              </code>{' '}
              inside the{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-gold-300 select-text">
                public/
              </code>{' '}
              folder. It will load automatically.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-slate-400 select-text">
              Option 2: Replace the{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-gold-300 select-text">
                &lt;video&gt;
              </code>{' '}
              tag in{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-gold-300 select-text">
                WebsiteHome.tsx
              </code>{' '}
              with a YouTube embed iframe.
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setEmbedModalOpen(false)}
                className="rounded-lg bg-gold-500 px-4 py-2 text-xs font-bold text-obsidian-950 hover:bg-gold-400 cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
