import React from 'react';
import Cell from './Cell';
import { useT } from '../i18n/index.jsx';

// Draws one rect per selected cell — bounding-box approach was wrong for
// non-rectangular selections (e.g. L-shapes highlighted the empty corner cell).
function SelectionOverlay({ selected, cellSize, gap, padding }) {
  if (!selected.length) return null;
  const step = cellSize + gap;
  const rx   = Math.round(cellSize * 0.18);

  return (
    <svg
      className="absolute inset-0 pointer-events-none"
      width="100%"
      height="100%"
      style={{ zIndex: 1, overflow: 'visible' }}
    >
      <g style={{ filter: 'drop-shadow(0 0 4px rgba(251,191,36,0.55))' }}>
        {selected.map(([r, c]) => (
          <rect
            key={`${r}-${c}`}
            x={padding + c * step + 1}
            y={padding + r * step + 1}
            width={cellSize - 2}
            height={cellSize - 2}
            rx={rx}
            fill="none"
            stroke="#fbbf24"
            strokeWidth={1.5}
          />
        ))}
      </g>
    </svg>
  );
}

export default function GameBoard({
  grid, cellSize, selected, bombMode, gameOver,
  isSelected, isExploding, isOrphaned, onCellClick, onBoardClick,
}) {
  const t   = useT();
  const GAP = cellSize < 36 ? 4 : 7;
  const PAD = cellSize < 36 ? 12 : 16;
  const cols = grid[0]?.length ?? 0;

  return (
    <div
      className="relative bg-black/40 backdrop-blur-sm rounded-2xl border border-purple-500/20 shadow-xl"
      style={{ padding: PAD }}
      onClick={(e) => { if (e.target === e.currentTarget) onBoardClick(); }}
      role="region"
      aria-label={t('boardLabel')}
    >
      {!bombMode && (
        <SelectionOverlay
          selected={selected}
          cellSize={cellSize}
          gap={GAP}
          padding={PAD}
        />
      )}

      {/* Overlay that blocks all interaction when the game is over */}
      {gameOver && (
        <div
          className="absolute inset-0 rounded-2xl z-10"
          style={{ backdropFilter: 'blur(2px)', backgroundColor: 'rgba(0,0,0,0.35)', cursor: 'not-allowed' }}
        />
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
          gap: GAP,
        }}
      >
        {grid.map((row, r) =>
          row.map((cell, c) => (
            <Cell
              key={cell?.id ?? `${r}-${c}`}
              cell={cell}
              r={r} c={c}
              size={cellSize}
              selected={isSelected(r, c)}
              exploding={isExploding(r, c)}
              orphaned={isOrphaned(r, c)}
              bombMode={bombMode}
              onClick={() => onCellClick(r, c)}
            />
          ))
        )}
      </div>
    </div>
  );
}
