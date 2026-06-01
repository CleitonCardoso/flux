import React from 'react';
import { useT } from '../i18n/index.jsx';

export default function StatusBar({ selected, bombMode }) {
  const t = useT();

  if (bombMode) {
    return (
      <div className="px-5 py-2 bg-red-600/80 text-white rounded-xl font-bold text-sm animate-pulse text-center w-full">
        {t('bombModeHint')}
      </div>
    );
  }

  if (selected.length === 1) {
    return (
      <div className="px-5 py-2 bg-white/10 text-white/70 rounded-xl text-sm text-center w-full">
        {t('singleHint')}
      </div>
    );
  }

  if (selected.length > 1) {
    return (
      <div role="status" className="px-5 py-2 bg-yellow-500/90 text-black rounded-xl font-bold text-sm animate-pulse text-center w-full">
        {t('piecesHint', { n: selected.length })}
      </div>
    );
  }

  return null;
}
