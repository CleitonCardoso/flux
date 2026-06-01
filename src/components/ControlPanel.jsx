import React from 'react';
import { RotateCcw } from 'lucide-react';
import { getLevelConfig, SHAPES, COLORS } from '../utils/grid';
import { useT } from '../i18n/index.jsx';
import LanguageSwitcher from './LanguageSwitcher';

export default function ControlPanel({
  score, musicPlaying, onToggleMusic, onNewGame,
  bombs, bombMode, onBuyBomb, onToggleBomb,
  level, levelConfig, timeLeft,
}) {
  const t        = useT();
  const canBuy   = score >= 100;
  const hasBomb  = bombs > 0;
  const atMax    = levelConfig.numColors >= COLORS.length && levelConfig.numShapes >= SHAPES.length;
  const timerCrit = timeLeft !== null && timeLeft <= 10;

  return (
    <div className="flex flex-col gap-3 w-full h-full">

      {/* Language flags */}
      <div className="flex justify-center lg:justify-start">
        <LanguageSwitcher />
      </div>

      <div className="border-t border-white/10" />

      {/* Level + score inline */}
      <div className="flex flex-col gap-1">
        <div className="flex items-baseline justify-between">
          <span className="text-xs text-white/30 uppercase tracking-widest">{t('phase')}</span>
          <span className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 leading-none">
            {level}
          </span>
        </div>
        <p className="text-xs text-white/20 leading-tight">{t('clearToAdvance')}</p>
        <div className="flex flex-wrap gap-x-1.5 text-xs text-white/20">
          <span>{levelConfig.cols}×{levelConfig.rows}</span>
          <span>·</span>
          <span>{t('colorsN', { n: levelConfig.numColors })}</span>
          <span>·</span>
          <span>{t('shapesN', { n: levelConfig.numShapes })}</span>
        </div>
        {atMax && <p className="text-xs text-yellow-500/60">{t('maxLevel')}</p>}
      </div>

      {/* Timer */}
      {timeLeft !== null && (
        <div className={`rounded-lg px-2 py-1.5 text-center border ${
          timerCrit
            ? 'bg-red-900/60 border-red-500/60 animate-pulse'
            : 'bg-black/40 border-yellow-500/30'
        }`}>
          <p className="text-xs uppercase tracking-widest text-white/40">{t('time')}</p>
          <p className={`text-3xl font-black tabular-nums leading-none ${timerCrit ? 'text-red-400' : 'text-yellow-400'}`}>
            {String(timeLeft).padStart(2, '0')}
          </p>
        </div>
      )}

      {/* Score */}
      <div className="flex items-baseline justify-between">
        <span className="text-xs text-white/30 uppercase tracking-widest">{t('score')}</span>
        <span className="text-xl font-black text-yellow-400 tabular-nums leading-none">
          {score.toLocaleString()}
        </span>
      </div>

      <div className="border-t border-white/10" />

      {/* Actions */}
      <div className="flex flex-col gap-1.5">
        <button
          onClick={onToggleMusic}
          className={`w-full py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all text-left ${
            musicPlaying
              ? 'bg-purple-700/60 border-purple-500/50 text-white'
              : 'bg-white/5 border-white/10 text-white/40 hover:text-white/60 hover:border-white/20'
          }`}
        >
          {musicPlaying ? t('musicOn') : t('musicOff')}
        </button>

        <button
          onClick={onNewGame}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2 bg-purple-800/50 hover:bg-purple-700/60 border border-purple-500/20 text-white/80 hover:text-white rounded-lg text-xs font-semibold transition-all"
        >
          <RotateCcw size={11} />
          {t('newGame')}
        </button>
      </div>

      <div className="border-t border-white/10" />

      {/* Bomb */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs text-white/30 uppercase tracking-widest">{t('bomb')}</span>
          <div className="flex items-center gap-1.5">
            <span className="text-lg leading-none select-none">💣</span>
            <span className="text-yellow-400 font-black text-lg leading-none tabular-nums">{bombs}</span>
          </div>
        </div>
        <p className="text-xs text-white/20">{t('bombArea')}</p>

        <button
          onClick={onBuyBomb}
          disabled={!canBuy}
          className={`w-full py-1.5 px-2 rounded-lg text-xs font-bold transition-all ${
            canBuy
              ? 'bg-emerald-700/70 hover:bg-emerald-600/80 text-white'
              : 'bg-white/5 text-white/20 cursor-not-allowed'
          }`}
        >
          {t('buyBomb')}
        </button>

        <button
          onClick={onToggleBomb}
          disabled={!hasBomb}
          aria-pressed={bombMode}
          className={`w-full py-1.5 px-2 rounded-lg text-xs font-bold transition-all ${
            bombMode
              ? 'bg-red-600 text-white animate-pulse'
              : hasBomb
                ? 'bg-red-800/60 hover:bg-red-700/70 text-white'
                : 'bg-white/5 text-white/20 cursor-not-allowed'
          }`}
        >
          {bombMode ? t('cancel') : t('useBomb')}
        </button>
      </div>
    </div>
  );
}
