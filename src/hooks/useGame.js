import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import {
  getLevelConfig, generateLevelGrid, findConnected,
  settle, analyzeBoard, shufflePieces,
} from '../utils/grid';

const TIMER_START_LEVEL = 15;
const TIMER_SECONDS     = 30;

export function useGame({ playSelectionSound, playExplosionSound }) {
  const [grid,       setGrid]       = useState([]);
  const [selected,   setSelected]   = useState([]);
  const [exploding,  setExploding]  = useState([]);
  const [score,      setScore]      = useState(0);
  const [gameOver,   setGameOver]   = useState(false);
  const [bombs,      setBombs]      = useState(0);
  const [bombMode,   setBombMode]   = useState(false);
  const [level,         setLevel]         = useState(1);
  const [levelingUp,    setLevelingUp]    = useState(false);
  const [timeLeft,      setTimeLeft]      = useState(null);
  const [orphanedCells, setOrphanedCells] = useState([]);

  const gridRef  = useRef([]);
  const levelRef = useRef(1); // always-current level for use inside timeouts

  const levelConfig = useMemo(() => getLevelConfig(level), [level]);

  const commit = useCallback((g) => { setGrid(g); gridRef.current = g; }, []);

  const startLevel = useCallback((lvl) => {
    const cfg = getLevelConfig(lvl);
    commit(generateLevelGrid(cfg));
    setSelected([]); setExploding([]); setGameOver(false); setLevelingUp(false);
  }, [commit]);

  const advanceLevel = useCallback(() => {
    const next = levelRef.current + 1;
    levelRef.current = next;
    setLevel(next);
    setLevelingUp(true);
    setTimeLeft(null);
    setTimeout(() => startLevel(next), 2200);
  }, [startLevel]);

  const applySettle = useCallback((g) => {
    const next = settle(g);
    commit(next);
    setSelected([]);
    setExploding([]);
    setTimeout(() => {
      if (next.length === 0) {
        setOrphanedCells([]);
        advanceLevel();
        return;
      }
      const { isDeadlock, orphanedCells: oc } = analyzeBoard(next);
      setOrphanedCells(oc);
      if (isDeadlock) setGameOver(true);
    }, 80);
  }, [commit, advanceLevel]);

  const explodeCells = useCallback((cells) => {
    if (!cells.length) return;
    setExploding(cells);
    setScore(s => s + cells.length * cells.length * 10);
    playExplosionSound();
    setTimeout(() => {
      const g = gridRef.current.map(r => r.slice());
      cells.forEach(([r, c]) => { if (g[r]?.[c]) g[r][c] = null; });
      applySettle(g);
    }, 380);
  }, [applySettle, playExplosionSound]);

  const initGrid = useCallback(() => {
    levelRef.current = 1;
    setScore(0); setLevel(1); setBombs(0); setBombMode(false);
    setLevelingUp(false); setTimeLeft(null); setOrphanedCells([]);
    commit(generateLevelGrid(getLevelConfig(1)));
    setSelected([]); setExploding([]); setGameOver(false);
  }, [commit]);

  useEffect(() => { initGrid(); }, [initGrid]);

  // Keep levelRef in sync for use inside timeout closures
  useEffect(() => { levelRef.current = level; }, [level]);

  // 30-second countdown starting at level TIMER_START_LEVEL.
  // Resets whenever the level changes or the banner is shown.
  // Game over if it hits zero.
  useEffect(() => {
    if (level < TIMER_START_LEVEL || levelingUp || gameOver) {
      setTimeLeft(null);
      return;
    }
    setTimeLeft(TIMER_SECONDS);
    const id = setInterval(() => {
      setTimeLeft(t => {
        if (t === null) return null;
        if (t <= 1) { setGameOver(true); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [level, levelingUp, gameOver]);

  const handleCellClick = useCallback((r, c) => {
    if (exploding.length || levelingUp || gameOver) return;
    const cell = gridRef.current[r]?.[c];

    if (bombMode) {
      if (!cell) return;
      const targets = [];
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (gridRef.current[nr]?.[nc]) targets.push([nr, nc]);
        }
      if (!targets.length) { setBombMode(false); return; }
      setBombs(b => Math.max(0, b - 1));
      setBombMode(false);
      explodeCells(targets);
      return;
    }

    if (!cell) { setSelected([]); return; }

    const inSelection = selected.some(([sr, sc]) => sr === r && sc === c);

    if (!inSelection) {
      // Click 1 — highlight only the targeted piece
      setSelected([[r, c]]);
      playSelectionSound();
      return;
    }

    if (selected.length === 1) {
      // Click 2 — expand to all connected same-type neighbours
      const connected = findConnected(gridRef.current, r, c);
      setSelected(connected);
      playSelectionSound();
      return;
    }

    // Click 3 — explode the group
    explodeCells(selected);
  }, [exploding.length, levelingUp, bombMode, selected, explodeCells, playSelectionSound]);

  const buyBomb = useCallback(() => {
    setScore(s => {
      if (s < 100) return s;
      setBombs(b => b + 1);
      playSelectionSound();
      return s - 100;
    });
  }, [playSelectionSound]);

  const shuffleBoard = useCallback(() => {
    commit(shufflePieces(gridRef.current, levelConfig.rows, levelConfig.cols));
    setScore(s => Math.floor(s * 0.5));
    setSelected([]); setExploding([]); setGameOver(false); setOrphanedCells([]);
    playSelectionSound();
  }, [commit, levelConfig, playSelectionSound]);

  // Orphan rescue: pay 90 % of score → get 1 bomb → bomb mode auto-activates.
  // Shuffle is useless for orphans (same pieces, same singleton counts).
  const rescueWithBomb = useCallback(() => {
    setScore(s => Math.floor(s * 0.1));
    setBombs(b => b + 1);
    setGameOver(false);
    setOrphanedCells([]);
    setBombMode(true);   // drop the player straight into bomb-placement mode
    playSelectionSound();
  }, [playSelectionSound]);

  const clearSelection = useCallback(() => setSelected([]), []);

  const selectedSet  = useMemo(() => new Set(selected.map(([r, c])      => `${r},${c}`)), [selected]);
  const explodingSet = useMemo(() => new Set(exploding.map(([r, c])     => `${r},${c}`)), [exploding]);
  const orphanedSet  = useMemo(() => new Set(orphanedCells.map(([r, c]) => `${r},${c}`)), [orphanedCells]);

  const isSelected  = useCallback((r, c) => selectedSet.has(`${r},${c}`),  [selectedSet]);
  const isExploding = useCallback((r, c) => explodingSet.has(`${r},${c}`), [explodingSet]);
  const isOrphaned  = useCallback((r, c) => orphanedSet.has(`${r},${c}`),  [orphanedSet]);

  return {
    grid, selected, exploding, score, gameOver, bombs, bombMode,
    level, levelConfig, levelingUp, timeLeft,
    hasOrphans: orphanedCells.length > 0,
    setBombMode, initGrid, buyBomb, shuffleBoard, rescueWithBomb, handleCellClick,
    clearSelection, isSelected, isExploding, isOrphaned,
  };
}
