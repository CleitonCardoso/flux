import React from 'react';
import { useT } from '../i18n/index.jsx';

export default function GameOver({ onShuffle, onRescue, onNewGame, hasOrphans, score }) {
  const t = useT();
  const bombCost = Math.floor(score * 0.9);

  if (hasOrphans) {
    return (
      <div className="w-full bg-red-950/80 backdrop-blur-sm border border-red-500/30 rounded-2xl p-5 text-center shadow-xl">
        <p className="text-base font-bold text-white mb-1">{t('orphanTitle')}</p>
        <p className="text-sm text-red-300/70 mb-1">{t('orphanBody')}</p>
        <p className="text-xs text-white/30 mb-4">{t('shuffleWontHelp')}</p>
        <div className="flex flex-col gap-2">
          <button
            onClick={onRescue}
            className="w-full px-4 py-2.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl font-bold text-sm transition-all shadow-lg"
          >
            {t('buyBombCta')}
            <span className="block text-xs font-normal opacity-75 mt-0.5">
              {t('bombCostLabel', { pts: bombCost })}
            </span>
          </button>
          <button
            onClick={onNewGame}
            className="w-full px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white/50 hover:text-white/80 rounded-xl font-semibold text-xs transition-all"
          >
            {t('newGame')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-red-950/80 backdrop-blur-sm border border-red-500/30 rounded-2xl p-5 text-center shadow-xl">
      <p className="text-base font-bold text-white mb-1">{t('noMovesTitle')}</p>
      <p className="text-sm text-red-300/80 mb-4">{t('noMovesBody')}</p>
      <button
        onClick={onShuffle}
        className="px-6 py-2 bg-yellow-500 hover:bg-yellow-400 text-black rounded-xl font-bold text-sm transition-all shadow-lg"
      >
        {t('shuffle')}
      </button>
    </div>
  );
}
