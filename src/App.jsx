import React, { useRef, useEffect } from 'react';
import { LangProvider, useT } from './i18n/index.jsx';
import { useAudio } from './hooks/useAudio';
import { useGame } from './hooks/useGame';
import { useCellSize } from './hooks/useCellSize';
import GameBoard from './components/GameBoard';
import ControlPanel from './components/ControlPanel';
import HUD from './components/HUD';
import GameOver from './components/GameOver';
import StatusBar from './components/StatusBar';
import Instructions from './components/Instructions';
import LevelBanner from './components/LevelBanner';

// ---------- Space background canvas ----------
function SpaceCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx    = canvas.getContext('2d');
    let frame;
    let t = 0;

    function resize() {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    // --- static stars ---
    const STAR_COUNT = 180;
    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x:    Math.random(),
      y:    Math.random(),
      r:    Math.random() * 1.4 + 0.3,
      a:    Math.random(),
      spd:  Math.random() * 0.004 + 0.001,
      off:  Math.random() * Math.PI * 2,
    }));

    // --- planets ---
    const planets = [
      { x: 0.88, y: 0.14, r: 28, color: '#7c3aed', ring: true,  ringTilt: 0.28 },
      { x: 0.06, y: 0.72, r: 18, color: '#1e40af', ring: false },
      { x: 0.78, y: 0.80, r: 12, color: '#065f46', ring: false },
    ];

    // --- comets ---
    // Only 2 comets; each waits 8-25 s after finishing before reappearing.
    const COMET_COUNT = 2;
    const comets = Array.from({ length: COMET_COUNT }, (_, i) => newComet(i, i * 500));

    function newComet(i, delay) {
      return {
        tp:    0,
        y0:    0.05 + Math.random() * 0.75,
        ycp:   0.05 + Math.random() * 0.85,
        y1:    0.05 + Math.random() * 0.75,
        spd:   0.0015 + Math.random() * 0.001,   // slower = longer crossing
        len:   0.07  + Math.random() * 0.06,
        delay: delay ?? 0,
      };
    }

    function draw() {
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // stars
      for (const s of stars) {
        const alpha = 0.15 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.spd + s.off));
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${alpha * s.a + 0.1})`;
        ctx.fill();
      }

      // planets
      for (const p of planets) {
        const px = p.x * W, py = p.y * H;

        // glow halo
        const glow = ctx.createRadialGradient(px, py, p.r * 0.4, px, py, p.r * 2.5);
        glow.addColorStop(0, p.color + '55');
        glow.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(px, py, p.r * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = glow;
        ctx.fill();

        // sphere gradient
        const grad = ctx.createRadialGradient(px - p.r * 0.3, py - p.r * 0.3, p.r * 0.05, px, py, p.r);
        grad.addColorStop(0, lighten(p.color, 60));
        grad.addColorStop(1, darken(p.color, 40));
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // ring
        if (p.ring) {
          ctx.save();
          ctx.translate(px, py);
          ctx.scale(1, p.ringTilt);
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 2.1, 0, Math.PI * 2);
          ctx.strokeStyle = p.color + 'aa';
          ctx.lineWidth = p.r * 0.35;
          ctx.stroke();
          ctx.restore();
        }
      }

      // comets — quadratic Bézier arcs with curved tails
      for (let i = 0; i < comets.length; i++) {
        const c = comets[i];
        if (t < c.delay) continue;
        c.tp += c.spd;
        if (c.tp >= 1.0) {
          // Long sporadic cooldown: 8 – 25 s at ~60 fps
          comets[i] = { ...newComet(i), delay: t + 480 + Math.floor(Math.random() * 1020) };
          continue;
        }

        const tp = c.tp;

        // Evaluate a point on the Bézier arc
        const beval = (u) => ({
          x: (-0.05*(1-u)*(1-u) + 2*0.5*(1-u)*u + 1.05*u*u) * W,
          y: (c.y0*(1-u)*(1-u) + 2*c.ycp*(1-u)*u + c.y1*u*u) * H,
        });

        const head = beval(tp);

        // Tail: 4 segments tracing back along the actual curve → naturally curved
        const TAIL_STEPS = 4;
        const dt = Math.min(tp, 0.13);   // tail length in parameter space
        ctx.beginPath();
        for (let s = 0; s <= TAIL_STEPS; s++) {
          const u  = tp - dt * (1 - s / TAIL_STEPS);
          const pt = beval(u);
          s === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y);
        }
        const tailStart = beval(tp - dt);
        const grad = ctx.createLinearGradient(tailStart.x, tailStart.y, head.x, head.y);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(1, 'rgba(255,255,255,0.75)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Head glow
        ctx.beginPath();
        ctx.arc(head.x, head.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.fill();
      }

      t++;
      frame = requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    draw();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 pointer-events-none" />;
}

// simple color helpers
function lighten(hex, amt) {
  return adjustColor(hex, amt);
}
function darken(hex, amt) {
  return adjustColor(hex, -amt);
}
function adjustColor(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, (n >> 16) + amt));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 0xff) + amt));
  const b = Math.min(255, Math.max(0, (n & 0xff) + amt));
  return `rgb(${r},${g},${b})`;
}

// "You won!" screen shown while board is empty between levels
function VictoryPanel({ nextLevel }) {
  const t = useT();
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 select-none">
      <p
        className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-orange-400 to-pink-400 animate-pulse"
        style={{ textShadow: '0 0 40px rgba(251,191,36,0.4)' }}
      >
        {t('youWon')}
      </p>
      <p className="text-white/40 text-sm tracking-wide">
        {t('preparingLevel', { n: nextLevel })}
      </p>
    </div>
  );
}

// ---------- App (wrapped in LangProvider) ----------
function AppInner() {
  const audio = useAudio();
  const game  = useGame({
    playSelectionSound: audio.playSelectionSound,
    playExplosionSound: audio.playExplosionSound,
  });
  const cols     = game.grid[0]?.length ?? 10;
  const cellSize = useCellSize(cols);

  // Board cleared between levels
  const boardCleared = game.grid.length === 0 && game.levelingUp;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#06010f] via-[#0d0520] to-[#01050d] flex flex-col lg:flex-row relative">

      {/* Animated space background — fills the whole screen */}
      <SpaceCanvas />

      {/* ── Main scrollable content ── */}
      <main className="flex-1 min-w-0 flex flex-col items-center gap-5 px-4 py-6 relative z-10 overflow-x-hidden">

        <HUD />

        {boardCleared ? (
          <VictoryPanel nextLevel={game.level} />
        ) : (
          <div className="flex flex-col items-center gap-3 w-full">
            <GameBoard
              grid={game.grid}
              cellSize={cellSize}
              selected={game.selected}
              bombMode={game.bombMode}
              gameOver={game.gameOver}
              isSelected={game.isSelected}
              isExploding={game.isExploding}
              isOrphaned={game.isOrphaned}
              onCellClick={game.handleCellClick}
              onBoardClick={game.clearSelection}
            />
            <StatusBar selected={game.selected} bombMode={game.bombMode} />
            {game.gameOver && (
              <GameOver
                onShuffle={game.shuffleBoard}
                onRescue={game.rescueWithBomb}
                onNewGame={game.initGrid}
                hasOrphans={game.hasOrphans}
                score={game.score}
              />
            )}
          </div>
        )}

        <Instructions />
      </main>

      {/* ── Sticky right sidebar — never moves, no visible scrollbar ── */}
      <aside
        className="
          w-full lg:w-44 shrink-0
          relative z-10
          px-4 pb-4 pt-3
          lg:sticky lg:top-0 lg:h-screen
          lg:border-l lg:border-white/[0.06] lg:bg-black/25 lg:backdrop-blur-md
        "
        style={{ overflowY: 'auto', scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <ControlPanel
          score={game.score}
          musicPlaying={audio.musicPlaying}
          onToggleMusic={audio.toggleMusic}
          onNewGame={game.initGrid}
          bombs={game.bombs}
          bombMode={game.bombMode}
          onBuyBomb={game.buyBomb}
          onToggleBomb={() => game.setBombMode(p => !p)}
          level={game.level}
          levelConfig={game.levelConfig}
          timeLeft={game.timeLeft}
        />
      </aside>

      <LevelBanner level={game.level} visible={game.levelingUp} />
    </div>
  );
}

export default function App() {
  return (
    <LangProvider>
      <AppInner />
    </LangProvider>
  );
}
