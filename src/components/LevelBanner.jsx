import React, { useEffect, useState } from 'react';
import { getLevelConfig } from '../utils/grid';
import { useT } from '../i18n/index.jsx';

export default function LevelBanner({ level, visible }) {
  const t = useT();
  const [show, setShow] = useState(false);
  useEffect(() => { setShow(visible); }, [visible]);
  if (!show) return null;

  const cfg = getLevelConfig(level);
  const msg = (
    level <= 2  ? t('levelMsg1') :
    level <= 6  ? t('levelMsg2', { size: cfg.cols }) :
    level <= 12 ? t('levelMsg3', { n: cfg.numShapes }) :
    level === 15 ? t('levelMsg15') :
    level > 15  ? t('levelMsgHigh', { size: cfg.cols, colors: cfg.numColors, shapes: cfg.numShapes }) :
    t('continueMsg')
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      <div className="flex flex-col items-center gap-3">
        <p className="text-base font-bold text-purple-300 tracking-widest uppercase">{t('phaseWord')}</p>
        <p
          className="text-9xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400"
          style={{ textShadow: '0 0 80px rgba(168,85,247,0.5)' }}
        >
          {level}
        </p>
        <p className="text-sm text-white/60 tracking-wide">{msg}</p>
      </div>
    </div>
  );
}
