export const SHAPES = ['sphere', 'cube', 'pyramid', 'crystal', 'star', 'ring'];
export const COLORS = [
  '#ef4444', // red
  '#3b82f6', // blue
  '#22c55e', // green
  '#eab308', // yellow
  '#a855f7', // purple
  '#f97316', // orange
  '#06b6d4', // cyan
  '#ec4899', // pink
];

// Dynamic config — no fixed level cap.
// Size  : +1 row/col every 2 levels, starting at 6×6, capped at 12×12
// Colors: +1 every 4 levels, starting at 2
// Shapes: +1 every 6 levels, starting at 2
export function getLevelConfig(level) {
  const size      = Math.min(12, 6 + Math.floor((level - 1) / 2));
  const numColors = Math.min(COLORS.length, 2 + Math.floor((level - 1) / 4));
  const numShapes = Math.min(SHAPES.length, 2 + Math.floor((level - 1) / 6));
  return { level, rows: size, cols: size, numShapes, numColors };
}

let _id = 0;

// Neighbour-inheritance clustering: higher level → lower cluster probability → harder.
export function generateLevelGrid({ level, numShapes, numColors, rows, cols }) {
  const activeShapes = SHAPES.slice(0, numShapes);
  const activeColors = COLORS.slice(0, numColors);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const clusterProb = Math.max(0.15, 0.55 - (level - 1) * 0.025);

  _id++;
  const grid = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      const neighbours = [];
      if (r > 0 && grid[r - 1][c]) neighbours.push(grid[r - 1][c]);
      if (c > 0 && row[c - 1])      neighbours.push(row[c - 1]);

      let shape, color;
      if (neighbours.length && Math.random() < clusterProb) {
        const n = pick(neighbours);
        shape = n.shape; color = n.color;
      } else {
        shape = pick(activeShapes); color = pick(activeColors);
      }
      _id++;
      row.push({ shape, color, id: `${r}-${c}-${_id}` });
    }
    grid.push(row);
  }

  if (!hasMoves(grid)) {
    const r0 = Math.floor(rows / 2), c0 = Math.floor(cols / 2);
    _id++;
    grid[r0][Math.min(c0 + 1, cols - 1)] = { ...grid[r0][c0], id: `fix-${_id}` };
  }

  return grid;
}

export function findConnected(grid, startR, startC) {
  const start = grid[startR]?.[startC];
  if (!start) return [];
  const { shape, color } = start;
  const rows = grid.length, cols = grid[0].length;
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
  const queue = [[startR, startC]];
  visited[startR][startC] = true;
  const result = [];

  while (queue.length) {
    const [r, c] = queue.shift();
    const cell = grid[r][c];
    if (!cell || cell.shape !== shape || cell.color !== color) continue;
    result.push([r, c]);
    for (const [nr, nc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited[nr][nc] && grid[nr][nc]) {
        if (grid[nr][nc].shape === shape && grid[nr][nc].color === color) {
          visited[nr][nc] = true;
          queue.push([nr, nc]);
        }
      }
    }
  }
  return result;
}

export function applyGravity(grid) {
  const rows = grid.length, cols = grid[0]?.length ?? 0;
  const next = grid.map(r => r.slice());
  for (let c = 0; c < cols; c++) {
    const col = [];
    for (let r = rows - 1; r >= 0; r--) if (next[r][c]) col.push(next[r][c]);
    for (let r = rows - 1; r >= 0; r--) next[r][c] = col.shift() ?? null;
  }
  return next;
}

export function compressColumns(grid) {
  const cols = grid[0]?.length ?? 0;
  const active = [];
  for (let c = 0; c < cols; c++) if (grid.some(row => row[c])) active.push(c);
  if (active.length === cols) return grid;
  return grid.map(row => active.map(c => row[c]));
}

export function pruneRows(grid) {
  return grid.filter(row => row.some(Boolean));
}

export function settle(grid) {
  return pruneRows(compressColumns(applyGravity(grid)));
}

export function hasMoves(grid) {
  const rows = grid.length, cols = grid[0]?.length ?? 0;
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!grid[r][c] || visited[r][c]) continue;
      const group = findConnected(grid, r, c);
      group.forEach(([gr, gc]) => { visited[gr][gc] = true; });
      if (group.length > 1) return true;
    }
  }
  return false;
}

// --- Solvability analysis ---
//
// Necessary condition for winning: every (shape, color) type present on the
// board must have count ≥ 2.  A singleton can never join a group — no move
// creates pieces — so count stays 1 forever.  These are "orphaned" pieces.
//
// This check is O(n) and exact.  Full solvability (can ALL pieces be cleared?)
// is NP-hard in general and requires game-tree search, but this catches the
// vast majority of dead states in practice.
//
// Returns:
//   hasMove        — at least one immediate move exists
//   orphanedCells  — [r, c] positions of guaranteed-stuck singletons
//   isDeadlock     — true when the position is provably unwinnable
export function analyzeBoard(grid) {
  if (grid.length === 0) {
    return { hasMove: false, orphanedCells: [], isDeadlock: false };
  }

  // Count every (shape:color) type
  const counts = new Map();
  for (const row of grid) {
    for (const cell of row) {
      if (!cell) continue;
      const key = `${cell.shape}:${cell.color}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }

  // Collect orphaned types (count === 1 → permanently stuck)
  const orphanedTypes = new Set();
  for (const [key, n] of counts) {
    if (n === 1) orphanedTypes.add(key);
  }

  // Map orphaned types back to grid positions
  const orphanedCells = [];
  if (orphanedTypes.size > 0) {
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < (grid[0]?.length ?? 0); c++) {
        const cell = grid[r][c];
        if (cell && orphanedTypes.has(`${cell.shape}:${cell.color}`)) {
          orphanedCells.push([r, c]);
        }
      }
    }
  }

  const hasMove   = hasMoves(grid);
  const isDeadlock = orphanedCells.length > 0 || !hasMove;

  return { hasMove, orphanedCells, orphanedTypes, isDeadlock };
}

export function shufflePieces(grid, targetRows, targetCols) {
  const rows = targetRows ?? grid.length;
  const cols = targetCols ?? (grid[0]?.length ?? 6);
  const cells = grid.flatMap(row => row.filter(Boolean));
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  let idx = 0;
  const next = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => {
      if (idx >= cells.length) return null;
      _id++;
      return { ...cells[idx++], id: `${r}-${c}-${_id}` };
    })
  );
  return settle(next);
}
