import { useState, useEffect } from 'react';

// With the sticky sidebar layout:
//   desktop (lg): main = windowWidth - 176px (w-44 panel)
//                 board cells = main - px-4 (32px) - board-p-4 (32px)
//   mobile       : no panel; board cells = windowWidth - px-4 (32px) - board-p-3 (24px)
export function useCellSize(cols = 10) {
  function compute(c) {
    const w      = window.innerWidth;
    const isLg   = w >= 1024;
    const panel  = isLg ? 176 : 0;   // lg:w-44 sticky sidebar
    const padX   = 32;               // px-4 on main (16px × 2)
    const boardP = isLg ? 32 : 24;  // p-4 / p-3 board inner padding
    const avail  = w - panel - padX - boardP;
    const gap    = avail < 320 ? 4 : avail < 480 ? 5 : 7;
    return Math.max(28, Math.min(52, Math.floor((avail - gap * (c - 1)) / c)));
  }

  const [cellSize, setCellSize] = useState(() => compute(cols));

  useEffect(() => {
    const onResize = () => setCellSize(compute(cols));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [cols]);

  useEffect(() => { setCellSize(compute(cols)); }, [cols]);

  return cellSize;
}
