import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, X } from 'lucide-react';

import {
  GRID_SIZE,
  canAnyTrayBlockFit,
  clearLinesFromGrid,
  computeMoveScore,
  createEmptyGrid,
  findCompletedLines,
  generateBlockBatch,
  getPlacementPreview,
  isBoardEmpty,
  placeBlockOnGrid,
} from './engine/GameLogic';
import {
  BACKGROUND_THEMES,
  BLOCK_THEMES,
  CUBE_PACKS,
  getNextCycledCubePack,
  getNextCycledCubeTheme,
} from './engine/themes';
import {
  clearActiveGame,
  loadActiveGame,
  loadSettings,
  loadStats,
  resetAllStats,
  saveActiveGame,
  saveSettings,
  saveStats,
} from './engine/StorageManager';
import {
  ANIMATION_TIMINGS,
  SPRING_PRESETS,
  createFloatingPopup,
  getComboBannerTitle,
  getShakeIntensity,
} from './engine/AnimationManager';
import { SoundManager } from './audio/SoundManager';

import { GameBoard } from './components/GameBoard';
import { BlockTray } from './components/BlockTray';
import { ScorePanel } from './components/ScorePanel';
import { DragOverlay } from './components/DragOverlay';
import { ParticleEffects } from './components/ParticleEffects';
import { FloatingFeedback } from './components/FloatingFeedback';
import { MainMenu } from './components/MainMenu';
import { PauseMenu } from './components/PauseMenu';
import { GameOver } from './components/GameOver';
import { Settings } from './components/Settings';
import { StatsModal } from './components/StatsModal';

const EMPTY_RUN_STATS = {
  linesCleared: 0,
  blocksPlaced: 0,
  maxCombo: 0,
  multiLineClears: 0,
  perfectClears: 0,
};

export default function App() {
  // Persistent settings & stats
  const [settings, setSettings] = useState(() => loadSettings());
  const [stats, setStats] = useState(() => loadStats());

  // Initial saved game check
  const [initialSaved] = useState(() => {
    const saved = loadActiveGame();
    return saved && !saved.isGameOver ? saved : null;
  });

  // Screen & modal states
  const [screen, setScreen] = useState(() =>
    initialSaved && initialSaved.wasPlaying ? 'playing' : 'menu'
  );
  const [isPaused, setIsPaused] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showRestartConfirm, setShowRestartConfirm] = useState(false);

  // Core game state
  const [grid, setGrid] = useState(() =>
    initialSaved ? initialSaved.grid : createEmptyGrid()
  );
  const [tray, setTray] = useState(() => {
    if (initialSaved) {
      const hasAny = initialSaved.tray.some(Boolean);
      return hasAny ? initialSaved.tray : generateBlockBatch(initialSaved.grid);
    }
    return generateBlockBatch();
  });
  const [score, setScore] = useState(() =>
    initialSaved ? initialSaved.score || 0 : 0
  );
  const [combo, setCombo] = useState(() =>
    initialSaved ? initialSaved.combo || 0 : 0
  );
  const [runStats, setRunStats] = useState(() =>
    initialSaved
      ? initialSaved.runStats || { ...EMPTY_RUN_STATS }
      : { ...EMPTY_RUN_STATS }
  );
  const [hasSavedRun, setHasSavedRun] = useState(Boolean(initialSaved));
  const [baselineBest, setBaselineBest] = useState(() =>
    initialSaved && typeof initialSaved.baselineBest === 'number'
      ? initialSaved.baselineBest
      : stats.bestScore
  );
  const [hasBrokenRecord, setHasBrokenRecord] = useState(() =>
    initialSaved ? Boolean(initialSaved.hasBrokenRecord) : false
  );
  const [runCubeTheme, setRunCubeTheme] = useState(() =>
    initialSaved && initialSaved.runCubeTheme
      ? initialSaved.runCubeTheme
      : settings.blockTheme
  );
  const [runCubePack, setRunCubePack] = useState(() =>
    initialSaved && initialSaved.runCubePack
      ? initialSaved.runCubePack
      : settings.cubePack || 'gems'
  );

  // Visual / animation states
  const [dragMeta, setDragMeta] = useState(null);
  const [preview, setPreview] = useState(null);
  const [clearingCellsSet, setClearingCellsSet] = useState(() => new Set());
  const [clearingLines, setClearingLines] = useState({ rows: [], cols: [] });
  const [freshPlacedSet, setFreshPlacedSet] = useState(() => new Set());
  const [isMorphingWave, setIsMorphingWave] = useState(false);
  const [shockwaveKey, setShockwaveKey] = useState(0);
  const [invalidShakeKey, setInvalidShakeKey] = useState(0);
  const [screenShake, setScreenShake] = useState({ active: false, x: 0, y: 0 });
  const [popups, setPopups] = useState([]);
  const [comboBanner, setComboBanner] = useState(null);
  const [themeShiftToast, setThemeShiftToast] = useState(null);
  const [newRecordBanner, setNewRecordBanner] = useState(false);
  const [sessionToast, setSessionToast] = useState(
    Boolean(initialSaved && initialSaved.wasPlaying)
  );

  // Refs for 60fps dragging & async timer cleanup
  const gridRef = useRef(null);
  const overlayRef = useRef(null);
  const particleRef = useRef(null);
  const dragSessionRef = useRef(null);
  const isResolvingRef = useRef(false);
  const timersRef = useRef([]);

  const registerTimer = useCallback((fn, delay) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, delay);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearAllTimers();
      SoundManager.dispose();
    };
  }, [clearAllTimers]);

  useEffect(() => {
    if (!sessionToast) return;
    const t = window.setTimeout(() => setSessionToast(false), 2200);
    return () => clearTimeout(t);
  }, [sessionToast]);

  useEffect(() => {
    SoundManager.configure({
      soundEnabled: settings.soundEnabled,
      musicEnabled: settings.musicEnabled,
      sfxVolume: settings.sfxVolume,
      musicVolume: settings.musicVolume,
    });
  }, [settings]);

  useEffect(() => {
    const handleFirstGesture = () => {
      SoundManager.unlock();
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, []);

  // Auto-save active run to LocalStorage
  useEffect(() => {
    if (isGameOver) {
      clearActiveGame();
      return;
    }
    if (screen === 'playing' || hasSavedRun) {
      saveActiveGame({
        grid,
        tray,
        score,
        combo,
        runStats,
        baselineBest,
        hasBrokenRecord,
        runCubeTheme,
        runCubePack,
        isGameOver: false,
        wasPlaying: screen === 'playing',
      });
    }
  }, [
    grid,
    tray,
    score,
    combo,
    runStats,
    baselineBest,
    hasBrokenRecord,
    runCubeTheme,
    runCubePack,
    screen,
    isGameOver,
    hasSavedRun,
  ]);

  const updateSettings = useCallback((patch) => {
    if (patch.blockTheme) {
      setRunCubeTheme(patch.blockTheme);
    }
    if (patch.cubePack) {
      setRunCubePack(patch.cubePack);
    }
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const triggerHaptic = useCallback(
    (pattern) => {
      if (!settings.hapticsEnabled) return;
      try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate(pattern);
        }
      } catch {
        // Ignore on unsupported browsers
      }
    },
    [settings.hapticsEnabled]
  );

  const triggerScreenShake = useCallback(
    (intensity) => {
      if (settings.reducedMotion || intensity <= 0) return;
      const start = performance.now();
      const duration = ANIMATION_TIMINGS.SCREEN_SHAKE_MS;

      const step = (now) => {
        const elapsed = now - start;
        if (elapsed >= duration) {
          setScreenShake({ active: false, x: 0, y: 0 });
          return;
        }
        const decay = 1 - elapsed / duration;
        const mag = intensity * decay;
        setScreenShake({
          active: true,
          x: (Math.random() * 2 - 1) * mag,
          y: (Math.random() * 2 - 1) * mag,
        });
        window.requestAnimationFrame(step);
      };
      window.requestAnimationFrame(step);
    },
    [settings.reducedMotion]
  );

  const pushPopup = useCallback(
    (popupData) => {
      const popup = createFloatingPopup(popupData);
      setPopups((prev) => [...prev.slice(-6), popup]);
      registerTimer(() => {
        setPopups((prev) => prev.filter((p) => p.id !== popup.id));
      }, ANIMATION_TIMINGS.POPUP_LIFETIME_MS);
    },
    [registerTimer]
  );

  const showComboCallout = useCallback(
    (banner) => {
      if (!banner) return;
      const stamped = { ...banner, id: `cb_${Date.now()}` };
      setComboBanner(stamped);
      registerTimer(() => {
        setComboBanner((cur) => (cur?.id === stamped.id ? null : cur));
      }, ANIMATION_TIMINGS.COMBO_BANNER_MS);
    },
    [registerTimer]
  );

  const finalizeGameOver = useCallback(
    (finalScore, finalRunStats) => {
      setIsGameOver(true);
      setHasSavedRun(false);
      clearActiveGame();
      SoundManager.playGameOver();

      setStats((prev) => {
        const updated = {
          ...prev,
          bestScore: Math.max(prev.bestScore, finalScore),
          gamesPlayed: prev.gamesPlayed + 1,
          totalScore: prev.totalScore + finalScore,
          bestCombo: Math.max(prev.bestCombo, finalRunStats.maxCombo),
        };
        saveStats(updated);
        return updated;
      });

      if (finalScore > 0 && finalScore >= stats.bestScore) {
        registerTimer(() => {
          particleRef.current?.emitCelebration();
        }, 250);
      }
    },
    [stats.bestScore, registerTimer]
  );

  const startNewGame = useCallback(() => {
    clearAllTimers();
    isResolvingRef.current = false;
    const freshGrid = createEmptyGrid();
    const freshTray = generateBlockBatch(freshGrid);

    setGrid(freshGrid);
    setTray(freshTray);
    setScore(0);
    setCombo(0);
    setRunStats({ ...EMPTY_RUN_STATS });
    setBaselineBest(stats.bestScore);
    setHasBrokenRecord(false);
    setRunCubeTheme(settings.blockTheme);
    setRunCubePack(settings.cubePack || 'gems');
    setPreview(null);
    setDragMeta(null);
    dragSessionRef.current = null;
    setClearingCellsSet(new Set());
    setClearingLines({ rows: [], cols: [] });
    setFreshPlacedSet(new Set());
    setIsMorphingWave(false);
    setShockwaveKey(0);
    setPopups([]);
    setComboBanner(null);
    setThemeShiftToast(null);
    setNewRecordBanner(false);
    setIsGameOver(false);
    setIsPaused(false);
    setShowRestartConfirm(false);
    setHasSavedRun(true);
    setScreen('playing');
  }, [clearAllTimers, stats.bestScore, settings.blockTheme, settings.cubePack]);

  const handleContinueGame = useCallback(() => {
    SoundManager.playClick();
    setIsPaused(false);
    setIsGameOver(false);
    setScreen('playing');
  }, []);

  const commitBlockPlacement = useCallback(
    (block, trayIndex, startRow, startCol) => {
      if (isResolvingRef.current) return;
      isResolvingRef.current = true;

      const currentCubeTheme = settings.autoMorphCubes
        ? runCubeTheme
        : settings.blockTheme;
      const currentCubePack = settings.autoMorphCubes
        ? runCubePack
        : settings.cubePack || 'gems';

      const { nextGrid: placedGrid, placedCells } = placeBlockOnGrid(
        grid,
        block,
        startRow,
        startCol
      );

      const gridRect = gridRef.current?.getBoundingClientRect() || null;

      // Placement bounce & spark
      const freshSet = new Set(placedCells.map((c) => `${c.row},${c.col}`));
      setFreshPlacedSet(freshSet);
      registerTimer(() => setFreshPlacedSet(new Set()), 300);

      SoundManager.playPlace(block.cells.length);
      triggerHaptic(14);
      particleRef.current?.emitPlaceSpark(placedCells, gridRect, currentCubeTheme);

      const remainingTray = tray.map((item, idx) => (idx === trayIndex ? null : item));
      const allUsed = remainingTray.every((item) => item === null);

      const { fullRows, fullCols, clearedCells } = findCompletedLines(placedGrid);
      const linesCleared = fullRows.length + fullCols.length;
      const nextCombo = linesCleared > 0 ? combo + 1 : 0;

      const clearedGrid =
        linesCleared > 0
          ? clearLinesFromGrid(placedGrid, fullRows, fullCols)
          : placedGrid;
      const perfectClear = linesCleared > 0 && isBoardEmpty(clearedGrid);

      const scoreData = computeMoveScore({
        placedCellCount: block.cells.length,
        linesCleared,
        nextCombo,
        perfectClear,
      });

      const nextScore = score + scoreData.totalPoints;
      const nextRunStats = {
        linesCleared: runStats.linesCleared + linesCleared,
        blocksPlaced: runStats.blocksPlaced + 1,
        maxCombo: Math.max(runStats.maxCombo, nextCombo),
        multiLineClears: runStats.multiLineClears + (linesCleared >= 2 ? 1 : 0),
        perfectClears: runStats.perfectClears + (perfectClear ? 1 : 0),
      };

      setStats((prev) => {
        const nextBest = Math.max(prev.bestScore, nextScore);
        const updated = {
          ...prev,
          bestScore: nextBest,
          totalBlocksPlaced: prev.totalBlocksPlaced + 1,
          totalLinesCleared: prev.totalLinesCleared + linesCleared,
          bestCombo: Math.max(prev.bestCombo, nextCombo),
          multiLineClears: prev.multiLineClears + (linesCleared >= 2 ? 1 : 0),
          perfectClears: prev.perfectClears + (perfectClear ? 1 : 0),
        };
        saveStats(updated);
        return updated;
      });

      if (!hasBrokenRecord && baselineBest > 0 && nextScore > baselineBest) {
        setHasBrokenRecord(true);
        setNewRecordBanner(true);
        SoundManager.playNewRecord();
        particleRef.current?.emitCelebration();
        registerTimer(() => setNewRecordBanner(false), 3000);
      }

      let popupX = 50;
      let popupY = 44;
      if (gridRect) {
        const blockCenterRow = startRow + block.height / 2;
        const blockCenterCol = startCol + block.width / 2;
        const px = gridRect.left + (blockCenterCol / GRID_SIZE) * gridRect.width;
        const py = gridRect.top + (blockCenterRow / GRID_SIZE) * gridRect.height;
        popupX = (px / window.innerWidth) * 100;
        popupY = (py / window.innerHeight) * 100;
      }

      setScore(nextScore);
      setCombo(nextCombo);
      setRunStats(nextRunStats);

      if (linesCleared === 0) {
        setGrid(placedGrid);
        const nextTray = allUsed ? generateBlockBatch(placedGrid) : remainingTray;
        setTray(nextTray);

        pushPopup({
          text: `+${scoreData.totalPoints}`,
          xPercent: popupX,
          yPercent: popupY,
          variant: 'score',
        });

        isResolvingRef.current = false;
        if (!canAnyTrayBlockFit(placedGrid, nextTray)) {
          registerTimer(() => finalizeGameOver(nextScore, nextRunStats), 320);
        }
      } else {
        setGrid(placedGrid);
        setTray(remainingTray);

        const clearSet = new Set(clearedCells.map((c) => `${c.row},${c.col}`));
        setClearingCellsSet(clearSet);
        setClearingLines({ rows: fullRows, cols: fullCols });

        SoundManager.playLineClear(linesCleared);
        triggerHaptic(nextCombo >= 2 ? [18, 22, 34] : [16, 20, 24]);
        if (nextCombo >= 2) {
          SoundManager.playCombo(nextCombo);
        }
        if (linesCleared >= 2 || perfectClear) {
          SoundManager.playScoreReward();
        }

        particleRef.current?.emitLineClear(
          clearedCells,
          gridRect,
          currentCubeTheme,
          nextCombo
        );
        if (nextCombo >= 2 || linesCleared >= 2 || perfectClear) {
          particleRef.current?.emitComboCelebration(gridRect, nextCombo);
        }
        setShockwaveKey((k) => k + 1);
        triggerScreenShake(getShakeIntensity(linesCleared, nextCombo));

        const banner = getComboBannerTitle({
          combo: nextCombo,
          linesCleared,
          perfectClear,
          pointsEarned: scoreData.totalPoints,
          cubeColorKey: block.colorKey,
        });
        showComboCallout(banner);

        const clearDelay = settings.reducedMotion
          ? 140
          : ANIMATION_TIMINGS.LINE_CLEAR_MS;

        registerTimer(() => {
          setGrid(clearedGrid);
          setClearingCellsSet(new Set());
          setClearingLines({ rows: [], cols: [] });

          // Evolve cube characters (Cartoons -> Fruits -> Superheroes -> Veggies -> Gems)
          // AND aesthetic cube colors after every single clear!
          if (settings.autoMorphCubes) {
            const nextThemeId = getNextCycledCubeTheme(currentCubeTheme);
            const nextPackId = getNextCycledCubePack(currentCubePack);
            setRunCubeTheme(nextThemeId);
            setRunCubePack(nextPackId);
            setIsMorphingWave(true);
            registerTimer(
              () => setIsMorphingWave(false),
              ANIMATION_TIMINGS.CUBE_MORPH_WAVE_MS + 320
            );

            const themeObj = BLOCK_THEMES[nextThemeId];
            const packObj = CUBE_PACKS[nextPackId];
            if (themeObj && packObj) {
              const toast = {
                id: `mt_${Date.now()}`,
                packName: packObj.name,
                themeName: themeObj.name,
              };
              setThemeShiftToast(toast);
              registerTimer(() => {
                setThemeShiftToast((cur) => (cur?.id === toast.id ? null : cur));
              }, 2000);
            }
          }

          const nextTray = allUsed ? generateBlockBatch(clearedGrid) : remainingTray;
          setTray(nextTray);
          isResolvingRef.current = false;

          if (!canAnyTrayBlockFit(clearedGrid, nextTray)) {
            registerTimer(() => finalizeGameOver(nextScore, nextRunStats), 280);
          }
        }, clearDelay);
      }
    },
    [
      grid,
      tray,
      score,
      combo,
      runStats,
      runCubeTheme,
      runCubePack,
      settings.blockTheme,
      settings.cubePack,
      settings.autoMorphCubes,
      settings.reducedMotion,
      hasBrokenRecord,
      baselineBest,
      registerTimer,
      pushPopup,
      showComboCallout,
      triggerHaptic,
      triggerScreenShake,
      finalizeGameOver,
    ]
  );

  // Measure grid geometry and calculate visual & snapped coordinates
  const computeDragPositions = useCallback((clientX, clientY, session) => {
    const { block, gridRect, cellSize, gap, cellPitch, touchLift } = session;
    const blockW = block.width * cellSize + (block.width - 1) * gap;
    const blockH = block.height * cellSize + (block.height - 1) * gap;

    const visualLeft = clientX - blockW / 2;
    const visualTop = clientY - blockH / 2 - touchLift;

    const centerX = visualLeft + blockW / 2;
    const centerY = visualTop + blockH / 2;

    const margin = cellPitch * 0.75;
    const isOverBoard =
      centerX >= gridRect.left - margin &&
      centerX <= gridRect.right + margin &&
      centerY >= gridRect.top - margin &&
      centerY <= gridRect.bottom + margin;

    const snapRow = Math.round((visualTop - gridRect.top) / cellPitch);
    const snapCol = Math.round((visualLeft - gridRect.left) / cellPitch);

    return {
      visualLeft,
      visualTop,
      snapRow,
      snapCol,
      isOverBoard,
    };
  }, []);

  const handleStartDrag = useCallback(
    (e, block, trayIndex) => {
      if (
        isResolvingRef.current ||
        isPaused ||
        isGameOver ||
        showSettings ||
        showStats ||
        showRestartConfirm ||
        dragSessionRef.current
      ) {
        return;
      }
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      const gridEl = gridRef.current;
      if (!gridEl) return;

      e.preventDefault();
      SoundManager.playPickup();
      triggerHaptic(8);

      const gridRect = gridEl.getBoundingClientRect();
      const computedGap = parseFloat(window.getComputedStyle(gridEl).gap) || 3;
      const cellSize = (gridRect.width - computedGap * (GRID_SIZE - 1)) / GRID_SIZE;
      const cellPitch = cellSize + computedGap;
      const touchLift =
        e.pointerType === 'touch' ? Math.max(58, cellPitch * 1.35) : 0;

      const session = {
        pointerId: e.pointerId,
        block,
        trayIndex,
        gridRect,
        cellSize,
        gap: computedGap,
        cellPitch,
        touchLift,
        lastSnapKey: null,
        lastPreview: null,
        lastIsOverBoard: false,
      };

      const pos = computeDragPositions(e.clientX, e.clientY, session);
      let nextPreview = null;
      if (pos.isOverBoard) {
        nextPreview = getPlacementPreview(grid, block, pos.snapRow, pos.snapCol);
        session.lastSnapKey = `${pos.snapRow},${pos.snapCol}`;
      }
      session.lastPreview = nextPreview;
      session.lastIsOverBoard = pos.isOverBoard;

      dragSessionRef.current = session;
      setPreview(nextPreview);
      setDragMeta({
        block,
        trayIndex,
        initialLeft: pos.visualLeft,
        initialTop: pos.visualTop,
        cellSize,
        gap: computedGap,
        isOverBoard: pos.isOverBoard,
        previewValid: Boolean(nextPreview?.valid),
      });
    },
    [
      isPaused,
      isGameOver,
      showSettings,
      showStats,
      showRestartConfirm,
      grid,
      computeDragPositions,
      triggerHaptic,
    ]
  );

  // Global Pointer Move / Up / Cancel listeners while dragging
  const isDragging = dragMeta !== null;
  useEffect(() => {
    if (!isDragging) return;

    const handlePointerMove = (e) => {
      const session = dragSessionRef.current;
      if (!session || e.pointerId !== session.pointerId) return;

      const pos = computeDragPositions(e.clientX, e.clientY, session);

      if (overlayRef.current) {
        overlayRef.current.style.transform = `translate3d(${pos.visualLeft}px, ${pos.visualTop}px, 0) scale(1.04)`;
      }

      const snapKey = pos.isOverBoard ? `${pos.snapRow},${pos.snapCol}` : 'outside';
      if (
        snapKey !== session.lastSnapKey ||
        pos.isOverBoard !== session.lastIsOverBoard
      ) {
        session.lastSnapKey = snapKey;
        session.lastIsOverBoard = pos.isOverBoard;

        const nextPreview = pos.isOverBoard
          ? getPlacementPreview(grid, session.block, pos.snapRow, pos.snapCol)
          : null;
        session.lastPreview = nextPreview;
        setPreview(nextPreview);

        if (overlayRef.current) {
          const invalid = pos.isOverBoard && !nextPreview?.valid;
          overlayRef.current.classList.toggle('is-drag-invalid', invalid);
        }
      }
    };

    const endDrag = (e, cancelled = false) => {
      const session = dragSessionRef.current;
      if (!session || (e && e.pointerId !== session.pointerId)) return;

      dragSessionRef.current = null;
      const pos =
        !cancelled && e
          ? computeDragPositions(e.clientX, e.clientY, session)
          : null;

      setDragMeta(null);
      setPreview(null);

      if (cancelled || !pos || !pos.isOverBoard) {
        return;
      }

      const finalPreview = getPlacementPreview(
        grid,
        session.block,
        pos.snapRow,
        pos.snapCol
      );

      if (finalPreview.valid) {
        commitBlockPlacement(
          session.block,
          session.trayIndex,
          pos.snapRow,
          pos.snapCol
        );
      } else {
        SoundManager.playInvalid();
        triggerHaptic([20, 28, 20]);
        setInvalidShakeKey((k) => k + 1);
      }
    };

    const handlePointerUp = (e) => endDrag(e, false);
    const handlePointerCancel = (e) => endDrag(e, true);
    const handleBlur = () => endDrag(null, true);
    const handleResize = () => endDrag(null, true);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('resize', handleResize);
    };
  }, [isDragging, grid, computeDragPositions, commitBlockPlacement, triggerHaptic]);

  // Keyboard shortcuts (Esc / P to pause)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (showRestartConfirm) {
          setShowRestartConfirm(false);
        } else if (showSettings) {
          setShowSettings(false);
        } else if (showStats) {
          setShowStats(false);
        } else if (screen === 'playing' && !isGameOver) {
          SoundManager.playClick();
          setIsPaused((p) => !p);
        }
        return;
      }

      if (screen !== 'playing' || isPaused || isGameOver || showSettings || showStats) {
        return;
      }

      if (e.key === 'p' || e.key === 'P') {
        SoundManager.playClick();
        setIsPaused(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, isPaused, isGameOver, showSettings, showStats, showRestartConfirm]);

  const bgTheme = useMemo(
    () =>
      BACKGROUND_THEMES[settings.backgroundTheme] ||
      BACKGROUND_THEMES.deepCosmos,
    [settings.backgroundTheme]
  );

  const activeBlockTheme = settings.autoMorphCubes
    ? runCubeTheme
    : settings.blockTheme;
  const activeCubePack = settings.autoMorphCubes
    ? runCubePack
    : settings.cubePack || 'gems';

  const displayBestScore = Math.max(stats.bestScore, score);
  const isNewRecordActive =
    score > 0 && (hasBrokenRecord || (baselineBest === 0 && isGameOver));

  return (
    <div
      className={`app-shell ${settings.reducedMotion ? 'reduced-motion' : ''}`}
      style={{ background: bgTheme.gradient }}
    >
      {/* Subtle Ambient Background Glowing Orbs (pure radial gradient, 0 blur cost) */}
      <div
        className="ambient-orb ambient-orb-1"
        style={{ background: `radial-gradient(circle, ${bgTheme.orb1} 0%, transparent 68%)` }}
        aria-hidden="true"
      />
      <div
        className="ambient-orb ambient-orb-2"
        style={{ background: `radial-gradient(circle, ${bgTheme.orb2} 0%, transparent 68%)` }}
        aria-hidden="true"
      />
      <div
        className="ambient-orb ambient-orb-3"
        style={{ background: `radial-gradient(circle, ${bgTheme.orb3} 0%, transparent 68%)` }}
        aria-hidden="true"
      />

      {/* HTML5 Canvas Particle Engine */}
      <ParticleEffects
        ref={particleRef}
        reducedMotion={settings.reducedMotion}
      />

      {/* Arcade Celebrations, Combo Starburst & Cube Evolution Toast */}
      <FloatingFeedback
        popups={popups}
        comboBanner={comboBanner}
        newRecordBanner={newRecordBanner}
        themeShiftToast={themeShiftToast}
        blockTheme={activeBlockTheme}
        reducedMotion={settings.reducedMotion}
      />

      {/* Dragging Ghost Overlay */}
      <DragOverlay
        dragMeta={dragMeta}
        overlayRef={overlayRef}
        blockTheme={activeBlockTheme}
        cubePack={activeCubePack}
        reducedMotion={settings.reducedMotion}
      />

      {/* Restored Session Notification */}
      <AnimatePresence>
        {sessionToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            style={{
              position: 'fixed',
              top: '14px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 75,
              padding: '6px 14px',
              borderRadius: '999px',
              background: 'rgba(14, 19, 46, 0.9)',
              border: '1px solid rgba(126, 243, 255, 0.4)',
              color: '#7ef3ff',
              fontSize: '0.78rem',
              fontWeight: 700,
              letterSpacing: '0.06em',
            }}
          >
            Previous Game Restored
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Screens */}
      <AnimatePresence mode="wait">
        {screen === 'menu' ? (
          <MainMenu
            key="main-menu"
            bestScore={stats.bestScore}
            hasSavedGame={hasSavedRun}
            savedScore={score}
            blockTheme={activeBlockTheme}
            cubePack={activeCubePack}
            reducedMotion={settings.reducedMotion}
            onPlayNew={() => {
              SoundManager.playClick();
              startNewGame();
            }}
            onContinue={handleContinueGame}
            onOpenSettings={() => {
              SoundManager.playClick();
              setShowSettings(true);
            }}
            onOpenStats={() => {
              SoundManager.playClick();
              setShowStats(true);
            }}
          />
        ) : (
          <motion.main
            key="gameplay-screen"
            initial={{ opacity: 0, scale: settings.reducedMotion ? 1 : 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="game-viewport"
          >
            <ScorePanel
              score={score}
              bestScore={displayBestScore}
              combo={combo}
              isNewRecord={hasBrokenRecord}
              soundEnabled={settings.soundEnabled}
              reducedMotion={settings.reducedMotion}
              onRestart={() => {
                SoundManager.playClick();
                if (score === 0) {
                  startNewGame();
                } else {
                  setShowRestartConfirm(true);
                }
              }}
              onPause={() => {
                SoundManager.playClick();
                setIsPaused(true);
              }}
              onToggleSound={() => {
                SoundManager.unlock();
                updateSettings({ soundEnabled: !settings.soundEnabled });
              }}
            />

            <GameBoard
              grid={grid}
              gridRef={gridRef}
              blockTheme={activeBlockTheme}
              cubePack={activeCubePack}
              backgroundTheme={settings.backgroundTheme}
              preview={preview}
              clearingCellsSet={clearingCellsSet}
              clearingLines={clearingLines}
              freshPlacedSet={freshPlacedSet}
              isMorphingWave={isMorphingWave}
              shockwaveKey={shockwaveKey}
              invalidShakeKey={invalidShakeKey}
              screenShake={screenShake}
            />

            <BlockTray
              tray={tray}
              grid={grid}
              blockTheme={activeBlockTheme}
              cubePack={activeCubePack}
              draggingTrayIndex={dragMeta ? dragMeta.trayIndex : null}
              disabled={isPaused || isGameOver}
              reducedMotion={settings.reducedMotion}
              onStartDrag={handleStartDrag}
            />
          </motion.main>
        )}
      </AnimatePresence>

      {/* Modals & Overlays */}
      <AnimatePresence>
        {screen === 'playing' && isPaused && !isGameOver && (
          <PauseMenu
            key="pause-menu"
            score={score}
            settings={settings}
            reducedMotion={settings.reducedMotion}
            onResume={() => {
              SoundManager.playClick();
              setIsPaused(false);
            }}
            onRestart={() => {
              SoundManager.playClick();
              startNewGame();
            }}
            onToggleSound={() => {
              SoundManager.unlock();
              updateSettings({ soundEnabled: !settings.soundEnabled });
            }}
            onToggleMusic={() => {
              SoundManager.unlock();
              updateSettings({ musicEnabled: !settings.musicEnabled });
            }}
            onOpenSettings={() => {
              SoundManager.playClick();
              setShowSettings(true);
            }}
            onMainMenu={() => {
              SoundManager.playClick();
              setIsPaused(false);
              setScreen('menu');
            }}
          />
        )}

        {screen === 'playing' && isGameOver && (
          <GameOver
            key="game-over"
            score={score}
            bestScore={displayBestScore}
            isNewRecord={isNewRecordActive}
            runStats={runStats}
            reducedMotion={settings.reducedMotion}
            onReplay={() => {
              SoundManager.playClick();
              startNewGame();
            }}
            onMainMenu={() => {
              SoundManager.playClick();
              setIsGameOver(false);
              setScreen('menu');
            }}
          />
        )}

        {showRestartConfirm && (
          <motion.div
            key="restart-confirm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 88,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
              background: 'rgba(4, 7, 20, 0.84)',
            }}
            onClick={() => setShowRestartConfirm(false)}
          >
            <motion.div
              initial={settings.reducedMotion ? { opacity: 0 } : { scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={settings.reducedMotion ? { opacity: 0 } : { scale: 0.92, opacity: 0 }}
              transition={SPRING_PRESETS.modalPop}
              className="glass-modal"
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '340px',
                borderRadius: '24px',
                padding: '22px 20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                textAlign: 'center',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 900,
                    fontSize: '1.2rem',
                  }}
                >
                  Restart Run?
                </span>
                <button
                  type="button"
                  onClick={() => setShowRestartConfirm(false)}
                  className="btn-secondary-arcade"
                  aria-label="Cancel restart"
                  style={{ width: '34px', height: '34px', borderRadius: '10px' }}
                >
                  <X size={16} />
                </button>
              </div>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Your current score of <strong style={{ color: '#fff' }}>{score.toLocaleString()}</strong> will reset for a fresh board.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowRestartConfirm(false)}
                  className="btn-secondary-arcade"
                  style={{ height: '44px', fontSize: '0.9rem' }}
                >
                  Keep Playing
                </button>
                <button
                  type="button"
                  onClick={() => {
                    SoundManager.playClick();
                    startNewGame();
                  }}
                  className="btn-primary-arcade"
                  style={{ height: '44px', fontSize: '0.9rem' }}
                >
                  <RotateCcw size={16} />
                  <span>Restart</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showSettings && (
          <Settings
            key="settings-modal"
            settings={settings}
            onUpdateSettings={updateSettings}
            onResetStats={() => {
              SoundManager.playClick();
              const fresh = resetAllStats();
              setStats(fresh);
              setBaselineBest(0);
              setHasBrokenRecord(false);
            }}
            onClose={() => {
              SoundManager.playClick();
              setShowSettings(false);
            }}
          />
        )}

        {showStats && (
          <StatsModal
            key="stats-modal"
            stats={stats}
            reducedMotion={settings.reducedMotion}
            onClose={() => {
              SoundManager.playClick();
              setShowStats(false);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
