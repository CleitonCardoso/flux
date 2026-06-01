import React from 'react';
import { useT } from '../i18n/index.jsx';

export default function Instructions() {
  const t = useT();
  const hints = [
    { icon: '🎯', key: 'hint1' },
    { icon: '💥', key: 'hint2' },
    { icon: '💣', key: 'hint3' },
    { icon: '⭐', key: 'hint4' },
  ];
  return (
    <footer className="pb-6">
      <ul className="flex flex-col items-center gap-1.5 list-none">
        {hints.map(({ icon, key }) => (
          <li key={key} className="text-xs text-white/30 text-center">
            {icon} {t(key)}
          </li>
        ))}
      </ul>
    </footer>
  );
}
