# FLUX

A progressive match-and-clear puzzle game built with React. Clear the board by grouping pieces of the same shape and colour — but watch out for isolated pieces that can never be removed.

![Flux gameplay](public/favicon.svg)

---

## How to play

Flux uses a **3-click interaction**:

| Click | What happens |
|---|---|
| 1st — on any piece | Highlights that single piece |
| 2nd — on the same piece | Expands the selection to all connected pieces of the same shape **and** colour |
| 3rd — on any piece in the group | Explodes the group |

Larger groups score exponentially more points (`size² × 10`). After each explosion, pieces fall by gravity and empty columns collapse inward. **Clear the entire board to advance to the next level.**

### Bombs

Buy a bomb for 100 pts. When activated, it destroys a 3×3 area around the target — useful for breaking stuck configurations.

### Dead states

- **No moves left** — no connected group of 2+ identical pieces remains anywhere. Shuffle the board for −50 % of your score.
- **Isolated piece 🔒** — a piece whose `(shape, colour)` combination appears exactly once can *never* be removed (no move creates pieces). Shuffling doesn't help; instead you can buy a bomb for 90 % of your score to destroy it.

---

## Level progression

The game has no fixed level cap. Difficulty increases dynamically:

| Parameter | Rule | Example |
|---|---|---|
| Grid size | +1 row/col every 2 levels, starts 6×6, max 12×12 | L1 → 6×6 · L9 → 10×10 |
| Colours | +1 every 4 levels, starts at 2, max 8 | L1 → 2 · L5 → 3 · L9 → 4 |
| Shapes | +1 every 6 levels, starts at 2, max 6 | L1 → 2 · L7 → 3 · L13 → 4 |

**Level 15+** adds a 30-second countdown per level. Reach 0 and it's game over.

Board generation uses a neighbour-inheritance algorithm: at level 1 each new cell has a 55 % chance of matching an adjacent cell's type (many easy groups); by level 15+ this drops to 15 % (scattered, harder to find matches).

---

## Tech stack

| Layer | Technology |
|---|---|
| Framework | React 18 |
| Build tool | Vite 5 |
| Styling | Tailwind CSS v3 |
| Animations | CSS + Canvas 2D (space background) |
| Sound effects | Web Audio API |
| Background music | HTML `<audio>` (`.webm`) |
| i18n | Custom React context (`useT` hook) |
| Icons | lucide-react, react-country-flag |

No router, no global state library, no TypeScript.

---

## Features

- Responsive board — cell size adapts from 28 px (mobile) to 52 px (desktop) so the grid always fits the screen without scrolling
- Animated space background — canvas-rendered stars, planets with rings, and comets travelling along elliptical Bézier arcs
- **Solvability detection** — after every move, an O(n) orphan check finds provably unwinnable positions instantly and locks the board
- 3-language support — Portuguese 🇧🇷, English 🇬🇧, Spanish 🇪🇸 with browser language auto-detection
- Persistent music — background track plays on first user interaction to satisfy browser autoplay policy

---

## Running locally

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build → dist/
npm run preview   # serve the production build
```

---

## Project structure

```
src/
  utils/grid.js          # pure game logic — BFS, gravity, level config, solvability
  hooks/
    useGame.js           # all game state and the 3-click interaction machine
    useAudio.js          # Web Audio SFX + music autoplay handling
    useCellSize.js       # responsive cell pixel size
  i18n/                  # translation files (pt, en, es) + useT() hook
  components/            # one file per UI concern
  App.jsx                # layout shell + animated canvas background
```

---

## Inspiration

Flux is mechanically closest to **Same Game** (1985) and **Bubble Breaker** (2003) — both are grid-based match-and-clear games where connected groups of identical tiles are removed and pieces fall by gravity. Flux adds a second matching axis (shape + colour instead of colour alone), level-based board growth, and real-time solvability analysis.

---

*Built as a FIAP project.*
