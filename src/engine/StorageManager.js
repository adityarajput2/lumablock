// LocalStorage Persistence with strict schema validation & safe fallbacks

const KEYS = {
  SETTINGS: 'lumablock_settings_v1',
  STATS: 'lumablock_stats_v1',
  GAME_STATE: 'lumablock_active_game_v1',
};

function detectSystemReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const DEFAULT_SETTINGS = {
  soundEnabled: true,
  musicEnabled: true,
  hapticsEnabled: true,
  sfxVolume: 0.8,
  musicVolume: 0.45,
  blockTheme: 'neonPrism',
  cubePack: 'gems',
  backgroundTheme: 'deepCosmos',
  autoMorphCubes: true,
  reducedMotion: detectSystemReducedMotion(),
};

export const DEFAULT_STATS = {
  bestScore: 0,
  gamesPlayed: 0,
  totalScore: 0,
  totalLinesCleared: 0,
  totalBlocksPlaced: 0,
  bestCombo: 0,
  multiLineClears: 0,
  perfectClears: 0,
};

function isPlainObject(val) {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function sanitizeNumber(val, fallback, min = 0, max = Number.MAX_SAFE_INTEGER) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, val));
}

function sanitizeBoolean(val, fallback) {
  return typeof val === 'boolean' ? val : fallback;
}

function sanitizeString(val, fallback) {
  return typeof val === 'string' && val.length > 0 && val.length <= 40 ? val : fallback;
}

function safeReadJson(key) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(key);
    if (!raw || raw.length > 65536) return null;
    const parsed = JSON.parse(raw);
    return isPlainObject(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function safeWrite(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function validateSettingsObject(parsed) {
  if (!isPlainObject(parsed)) return { ...DEFAULT_SETTINGS };
  return {
    soundEnabled: sanitizeBoolean(parsed.soundEnabled, DEFAULT_SETTINGS.soundEnabled),
    musicEnabled: sanitizeBoolean(parsed.musicEnabled, DEFAULT_SETTINGS.musicEnabled),
    hapticsEnabled: sanitizeBoolean(parsed.hapticsEnabled, DEFAULT_SETTINGS.hapticsEnabled),
    sfxVolume: sanitizeNumber(parsed.sfxVolume, DEFAULT_SETTINGS.sfxVolume, 0, 1),
    musicVolume: sanitizeNumber(parsed.musicVolume, DEFAULT_SETTINGS.musicVolume, 0, 1),
    blockTheme: sanitizeString(parsed.blockTheme, DEFAULT_SETTINGS.blockTheme),
    cubePack: sanitizeString(parsed.cubePack, DEFAULT_SETTINGS.cubePack),
    backgroundTheme: sanitizeString(parsed.backgroundTheme, DEFAULT_SETTINGS.backgroundTheme),
    autoMorphCubes: sanitizeBoolean(parsed.autoMorphCubes, DEFAULT_SETTINGS.autoMorphCubes),
    reducedMotion: sanitizeBoolean(parsed.reducedMotion, DEFAULT_SETTINGS.reducedMotion),
  };
}

export function validateStatsObject(parsed) {
  if (!isPlainObject(parsed)) return { ...DEFAULT_STATS };
  return {
    bestScore: sanitizeNumber(parsed.bestScore, 0),
    gamesPlayed: sanitizeNumber(parsed.gamesPlayed, 0),
    totalScore: sanitizeNumber(parsed.totalScore, 0),
    totalLinesCleared: sanitizeNumber(parsed.totalLinesCleared, 0),
    totalBlocksPlaced: sanitizeNumber(parsed.totalBlocksPlaced, 0),
    bestCombo: sanitizeNumber(parsed.bestCombo, 0),
    multiLineClears: sanitizeNumber(parsed.multiLineClears, 0),
    perfectClears: sanitizeNumber(parsed.perfectClears, 0),
  };
}

function isValidSavedBlock(block) {
  if (block === null) return true;
  if (!isPlainObject(block)) return false;
  if (typeof block.id !== 'string' || typeof block.colorKey !== 'string') return false;
  if (
    typeof block.width !== 'number' ||
    typeof block.height !== 'number' ||
    block.width < 1 ||
    block.width > 8 ||
    block.height < 1 ||
    block.height > 8
  ) {
    return false;
  }
  if (!Array.isArray(block.cells) || block.cells.length === 0 || block.cells.length > 25) {
    return false;
  }
  if (!Array.isArray(block.matrix) || block.matrix.length !== block.height) {
    return false;
  }
  return block.cells.every(
    (c) =>
      isPlainObject(c) &&
      Number.isInteger(c.r) &&
      Number.isInteger(c.c) &&
      c.r >= 0 &&
      c.r < block.height &&
      c.c >= 0 &&
      c.c < block.width
  );
}

export function validateActiveGameObject(parsed) {
  if (!isPlainObject(parsed)) return null;
  if (!Array.isArray(parsed.grid) || parsed.grid.length !== 8) return null;
  for (const row of parsed.grid) {
    if (!Array.isArray(row) || row.length !== 8) return null;
    for (const cell of row) {
      if (cell !== null && (!isPlainObject(cell) || typeof cell.colorKey !== 'string')) {
        return null;
      }
    }
  }

  if (!Array.isArray(parsed.tray) || parsed.tray.length !== 3) return null;
  if (!parsed.tray.every(isValidSavedBlock)) return null;

  return {
    ...parsed,
    score: sanitizeNumber(parsed.score, 0),
    combo: sanitizeNumber(parsed.combo, 0),
    baselineBest: sanitizeNumber(parsed.baselineBest, 0),
    hasBrokenRecord: Boolean(parsed.hasBrokenRecord),
    isGameOver: Boolean(parsed.isGameOver),
    wasPlaying: Boolean(parsed.wasPlaying),
    runStats: isPlainObject(parsed.runStats)
      ? {
          linesCleared: sanitizeNumber(parsed.runStats.linesCleared, 0),
          blocksPlaced: sanitizeNumber(parsed.runStats.blocksPlaced, 0),
          maxCombo: sanitizeNumber(parsed.runStats.maxCombo, 0),
          multiLineClears: sanitizeNumber(parsed.runStats.multiLineClears, 0),
          perfectClears: sanitizeNumber(parsed.runStats.perfectClears, 0),
        }
      : undefined,
  };
}

export function loadSettings() {
  return validateSettingsObject(safeReadJson(KEYS.SETTINGS));
}

export function saveSettings(settings) {
  safeWrite(KEYS.SETTINGS, validateSettingsObject(settings));
}

export function loadStats() {
  return validateStatsObject(safeReadJson(KEYS.STATS));
}

export function saveStats(stats) {
  safeWrite(KEYS.STATS, validateStatsObject(stats));
}

export function resetAllStats() {
  const fresh = { ...DEFAULT_STATS };
  saveStats(fresh);
  return fresh;
}

export function loadActiveGame() {
  return validateActiveGameObject(safeReadJson(KEYS.GAME_STATE));
}

export function saveActiveGame(gameSnapshot) {
  if (!gameSnapshot) {
    clearActiveGame();
    return;
  }
  safeWrite(KEYS.GAME_STATE, gameSnapshot);
}

export function clearActiveGame() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(KEYS.GAME_STATE);
  } catch {
    // Ignore errors
  }
}
