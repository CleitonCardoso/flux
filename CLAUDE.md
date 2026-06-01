# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # start Vite dev server at http://localhost:5173
npm run build    # production build → dist/
npm run preview  # serve the production build locally
```

No test suite exists. Verify behaviour by running `npm run dev` and interacting in the browser.

## Architecture

**Stack:** React 18 + Vite + Tailwind CSS v3 (PostCSS) + Web Audio API + Canvas 2D.  
No router, no state management library, no TypeScript.

### Data flow

```
App
 ├── useAudio()          → musicPlaying, toggleMusic, playSelectionSound, playExplosionSound
 ├── useGame(audio)      → all game state + handlers
 │    ├── utils/grid.js  → pure functions (BFS, gravity, settle, analyzeBoard, generateLevelGrid)
 │    └── useCellSize()  → responsive px size for each cell, updates on resize
 └── LangProvider        → React context; useT() hook used inside every component
```

`useGame` keeps a `gridRef` (always-current mirror of the `grid` state) so that `setTimeout` callbacks inside `explodeCells` / `applySettle` read fresh grid data without stale closures.

### Grid lifecycle

All grid mutations go through `commit(g)` which sets both `setGrid` and `gridRef.current`.  
After any removal: `settle(g)` = `applyGravity` → `compressColumns` → `pruneRows`.  
After settling: `analyzeBoard(next)` runs two dead-state checks and returns `{ isDeadlock, orphanedCells }`.

### Level progression (utils/grid.js)

`getLevelConfig(level)` computes everything dynamically — no fixed array:
- Grid: 6×6 at level 1, +1 row/col every 2 levels, capped at 12×12
- Colors: starts at 2, +1 every 4 levels, capped at 8
- Shapes: starts at 2, +1 every 6 levels, capped at 6

`generateLevelGrid` uses **neighbour-inheritance clustering**: each cell has a `clusterProb` chance (55% at level 1 → 15% at level 15+) of copying an adjacent cell's type, creating natural groups without guaranteed isolated pieces.

Level advances only when `settle()` returns an empty array (board fully cleared). Timer (30 s) activates from level 15.

### Solvability detection (utils/grid.js → analyzeBoard)

Two checks run after every move:
1. `hasMoves` — any connected group of 2+ identical pieces exists
2. Orphan detection — any `(shape, color)` pair with count === 1 is permanently stuck

If either fails, `setGameOver(true)`. The board is immediately frozen (blur overlay + `handleCellClick` returns early when `gameOver`).  
- **No-moves deadlock** → `GameOver` offers shuffle (−50 % score). Shuffling resets orphans and re-enables the board.  
- **Orphan deadlock** → `GameOver` offers `rescueWithBomb` instead: costs 90 % of score, adds 1 bomb, auto-activates bomb mode. Shuffle is intentionally absent because it cannot fix a singleton count.

### 3-click interaction (useGame → handleCellClick)

1. Click on unselected piece → `selected = [[r,c]]` (single)
2. Click same piece again → `findConnected()` expands `selected` to full group
3. Click any piece in the group → `explodeCells(selected)`

Clicking outside the selection at any phase resets to phase 1 on the new piece.

### i18n (src/i18n/)

`LangProvider` wraps the whole app in `App.jsx`. Auto-detects from `navigator.language` on mount.  
`useT()` returns a `t(key, params?)` function. Translation values are either strings or `(params) => string` functions. Falls back to `en` for missing keys.  
Adding a language: create `src/i18n/xx.js` mirroring the shape of `en.js`, add it to `langs` in `src/i18n/index.jsx`, add a flag entry in `LanguageSwitcher.jsx`.

### Layout

Desktop (`lg:` ≥ 1024 px): main content is `flex-1`, sticky sidebar is `w-44` fixed on the right.  
`useCellSize(cols)` computes the largest cell px that fits the board in the remaining width (28–52 px), recalculates on resize and when `cols` changes between levels.  
The board's `SelectionOverlay` in `GameBoard.jsx` renders one SVG `<rect>` per selected cell (not a bounding box) so non-rectangular selections are accurate.

### Background canvas (App.jsx → SpaceCanvas)

Runs a `requestAnimationFrame` loop drawing stars, three planets, and two comets.  
Comets follow a **quadratic Bézier arc** (P0 = left edge, P1 = random control point, P2 = right edge). The tail is drawn as 4 line segments tracing back along the curve so it curves naturally. After exiting, each comet waits 8–25 s before reappearing.

### Audio

`useAudio` uses the **Web Audio API** for SFX (oscillator nodes, created on demand after first user interaction to satisfy browser autoplay policy). Background music uses an `<Audio>` element (`/music.webm`) that tries to play immediately on mount and retries on the first `pointerdown`/`keydown`.
