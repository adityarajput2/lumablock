import { BLOCK_COLORS, SHAPE_CATALOG, buildBlockFromShape } from './shapes.js';

export const GRID_SIZE = 8;

let uidCounter = 1;
function nextUid() {
  uidCounter = (uidCounter + 1) % 1000000;
  return `blk_${Date.now().toString(36)}_${uidCounter}_${Math.random().toString(36).slice(2, 6)}`;
}

export function createEmptyGrid() {
  return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null));
}

export function cloneGrid(grid) {
  return grid.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

export function canPlaceBlock(grid, block, startRow, startCol) {
  if (!block || !Array.isArray(block.cells)) return false;
  for (let i = 0; i < block.cells.length; i++) {
    const r = startRow + block.cells[i].r;
    const c = startCol + block.cells[i].c;
    if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) {
      return false;
    }
    if (grid[r][c] !== null) {
      return false;
    }
  }
  return true;
}

/**
 * Computes ghost preview data even when partially out of bounds or overlapping.
 */
export function getPlacementPreview(grid, block, startRow, startCol) {
  if (!block) {
    return {
      valid: false,
      targetCells: [],
      previewClearRows: [],
      previewClearCols: [],
    };
  }

  const targetCells = [];
  let valid = true;

  for (let i = 0; i < block.cells.length; i++) {
    const row = startRow + block.cells[i].r;
    const col = startCol + block.cells[i].c;
    const inBounds = row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE;
    if (!inBounds) {
      valid = false;
    } else {
      const occupied = grid[row][col] !== null;
      if (occupied) {
        valid = false;
      }
      targetCells.push({ row, col, occupied });
    }
  }

  if (!valid) {
    return {
      valid: false,
      targetCells,
      previewClearRows: [],
      previewClearCols: [],
    };
  }

  // Simulate placement to determine which lines would clear
  const tempGrid = cloneGrid(grid);
  for (let i = 0; i < targetCells.length; i++) {
    const { row, col } = targetCells[i];
    tempGrid[row][col] = { colorKey: block.colorKey };
  }

  const { fullRows, fullCols } = findCompletedLines(tempGrid);

  return {
    valid: true,
    targetCells,
    previewClearRows: fullRows,
    previewClearCols: fullCols,
  };
}

export function placeBlockOnGrid(grid, block, startRow, startCol) {
  const nextGrid = cloneGrid(grid);
  const placedCells = [];
  const timestamp = Date.now();
  for (let i = 0; i < block.cells.length; i++) {
    const row = startRow + block.cells[i].r;
    const col = startCol + block.cells[i].c;
    nextGrid[row][col] = {
      colorKey: block.colorKey,
      placedAt: timestamp,
    };
    placedCells.push({ row, col, colorKey: block.colorKey });
  }
  return { nextGrid, placedCells };
}

export function findCompletedLines(grid) {
  const fullRows = [];
  const fullCols = [];

  for (let r = 0; r < GRID_SIZE; r++) {
    let rowFull = true;
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === null) {
        rowFull = false;
        break;
      }
    }
    if (rowFull) fullRows.push(r);
  }

  for (let c = 0; c < GRID_SIZE; c++) {
    let colFull = true;
    for (let r = 0; r < GRID_SIZE; r++) {
      if (grid[r][c] === null) {
        colFull = false;
        break;
      }
    }
    if (colFull) fullCols.push(c);
  }

  const seen = new Set();
  const clearedCells = [];

  for (const r of fullRows) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const key = `${r},${c}`;
      if (!seen.has(key)) {
        seen.add(key);
        clearedCells.push({
          row: r,
          col: c,
          colorKey: grid[r][c]?.colorKey || 'cyan',
        });
      }
    }
  }

  for (const c of fullCols) {
    for (let r = 0; r < GRID_SIZE; r++) {
      const key = `${r},${c}`;
      if (!seen.has(key)) {
        seen.add(key);
        clearedCells.push({
          row: r,
          col: c,
          colorKey: grid[r][c]?.colorKey || 'cyan',
        });
      }
    }
  }

  return { fullRows, fullCols, clearedCells };
}

export function clearLinesFromGrid(grid, fullRows, fullCols) {
  if (fullRows.length === 0 && fullCols.length === 0) {
    return grid;
  }
  const rowSet = new Set(fullRows);
  const colSet = new Set(fullCols);
  const nextGrid = cloneGrid(grid);

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (rowSet.has(r) || colSet.has(c)) {
        nextGrid[r][c] = null;
      }
    }
  }
  return nextGrid;
}

export function isBoardEmpty(grid) {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] !== null) return false;
    }
  }
  return true;
}

export function computeMoveScore({
  placedCellCount,
  linesCleared,
  nextCombo,
  perfectClear,
}) {
  const placementPoints = placedCellCount * 10;
  let clearPoints = 0;
  let comboMultiplier = 1;

  if (linesCleared > 0) {
    const baseLinePoints =
      linesCleared * 100 +
      (linesCleared > 1 ? (linesCleared - 1) * linesCleared * 50 : 0);
    comboMultiplier = Math.max(1, nextCombo);
    clearPoints = baseLinePoints * comboMultiplier;
  }

  const perfectClearBonus = perfectClear ? 500 : 0;
  const totalPoints = placementPoints + clearPoints + perfectClearBonus;

  return {
    totalPoints,
    placementPoints,
    clearPoints,
    perfectClearBonus,
    comboMultiplier,
  };
}

function pickWeightedShape(catalog) {
  const totalWeight = catalog.reduce((sum, s) => sum + s.weight, 0);
  let r = Math.random() * totalWeight;
  for (const shape of catalog) {
    r -= shape.weight;
    if (r <= 0) return shape;
  }
  return catalog[catalog.length - 1];
}

function pickColor(excludeColors = []) {
  const available = BLOCK_COLORS.filter((c) => !excludeColors.includes(c));
  const pool = available.length > 0 ? available : BLOCK_COLORS;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function canBlockFitAnywhere(grid, block) {
  if (!block) return false;
  const maxR = GRID_SIZE - block.height;
  const maxC = GRID_SIZE - block.width;
  for (let r = 0; r <= maxR; r++) {
    for (let c = 0; c <= maxC; c++) {
      if (canPlaceBlock(grid, block, r, c)) {
        return true;
      }
    }
  }
  return false;
}

export function canAnyTrayBlockFit(grid, tray) {
  if (!Array.isArray(tray)) return false;
  for (let i = 0; i < tray.length; i++) {
    if (tray[i] && canBlockFitAnywhere(grid, tray[i])) {
      return true;
    }
  }
  return false;
}

/**
 * Generates 3 balanced, distinct polyomino blocks.
 * Ensures at most one very large shape per batch and avoids duplicate identical shapes in the same hand.
 */
export function generateBlockBatch(grid = null) {
  const batch = [];
  const usedShapeIds = new Set();
  const usedColors = [];
  let largeCount = 0;

  for (let i = 0; i < 3; i++) {
    const filteredCatalog = SHAPE_CATALOG.filter((shape) => {
      if (usedShapeIds.has(shape.id)) return false;
      const cellCount = shape.matrix.flat().reduce((a, b) => a + b, 0);
      if (largeCount >= 1 && cellCount >= 6) return false;
      return true;
    });

    const pool = filteredCatalog.length > 0 ? filteredCatalog : SHAPE_CATALOG;
    const shape = pickWeightedShape(pool);
    const cellCount = shape.matrix.flat().reduce((a, b) => a + b, 0);
    if (cellCount >= 6) largeCount += 1;

    usedShapeIds.add(shape.id);
    const colorKey = pickColor(usedColors);
    usedColors.push(colorKey);

    batch.push(buildBlockFromShape(shape, colorKey, nextUid()));
  }

  // If the board is provided and currently has space for smaller pieces, ensure opening fairness
  // by making sure at least one piece fits if the board isn't completely locked up for all small shapes
  if (grid && !canAnyTrayBlockFit(grid, batch)) {
    const fittingShapes = SHAPE_CATALOG.filter((shape) => {
      const candidate = buildBlockFromShape(shape, 'cyan', 'probe');
      return canBlockFitAnywhere(grid, candidate);
    });
    if (fittingShapes.length > 0) {
      // Only rescue 50% of the time if only 1x1 fits so tight boards still naturally end,
      // or rescue reliably if 2+ cell pieces fit to keep gameplay strategic and fair.
      const multiCellFit = fittingShapes.filter(
        (s) => s.matrix.flat().reduce((a, b) => a + b, 0) >= 2
      );
      const rescuePool = multiCellFit.length > 0 ? multiCellFit : fittingShapes;
      if (multiCellFit.length > 0 || Math.random() < 0.45) {
        const chosen = pickWeightedShape(rescuePool);
        const replaceIdx = Math.floor(Math.random() * 3);
        batch[replaceIdx] = buildBlockFromShape(
          chosen,
          pickColor(usedColors),
          nextUid()
        );
      }
    }
  }

  return batch;
}

/**
 * Evaluates all valid placements for all blocks currently in the tray
 * and returns the strongest tactical placement for the Hint system.
 */
export function findBestHintMove(grid, tray) {
  let bestMove = null;
  let bestHeuristic = -Infinity;

  for (let trayIndex = 0; trayIndex < tray.length; trayIndex++) {
    const block = tray[trayIndex];
    if (!block) continue;

    const maxR = GRID_SIZE - block.height;
    const maxC = GRID_SIZE - block.width;

    for (let row = 0; row <= maxR; row++) {
      for (let col = 0; col <= maxC; col++) {
        if (!canPlaceBlock(grid, block, row, col)) continue;

        const { nextGrid, placedCells } = placeBlockOnGrid(grid, block, row, col);
        const { fullRows, fullCols } = findCompletedLines(nextGrid);
        const linesCleared = fullRows.length + fullCols.length;
        const clearedGrid = clearLinesFromGrid(nextGrid, fullRows, fullCols);
        const boardCleared = isBoardEmpty(clearedGrid);

        // Heuristic: prioritize line clears, perfect clears, adjacency, and open center space
        let score = linesCleared * 1200 + (boardCleared ? 5000 : 0);

        // Adjacency bonus (touching existing cells or board edges keeps board tidy)
        let contacts = 0;
        for (const cell of placedCells) {
          const neighbors = [
            [cell.row - 1, cell.col],
            [cell.row + 1, cell.col],
            [cell.row, cell.col - 1],
            [cell.row, cell.col + 1],
          ];
          for (const [nr, nc] of neighbors) {
            if (nr < 0 || nr >= GRID_SIZE || nc < 0 || nc >= GRID_SIZE) {
              contacts += 0.6;
            } else if (grid[nr][nc] !== null) {
              contacts += 1.2;
            }
          }
        }
        score += contacts * 12;

        // Near-complete lines bonus
        for (let r = 0; r < GRID_SIZE; r++) {
          let filled = 0;
          for (let c = 0; c < GRID_SIZE; c++) {
            if (clearedGrid[r][c] !== null) filled++;
          }
          if (filled >= 6) score += filled * 8;
        }
        for (let c = 0; c < GRID_SIZE; c++) {
          let filled = 0;
          for (let r = 0; r < GRID_SIZE; r++) {
            if (clearedGrid[r][c] !== null) filled++;
          }
          if (filled >= 6) score += filled * 8;
        }

        // Slight penalty for isolated empty 1x1 pockets created
        let isolatedHoles = 0;
        for (let r = 0; r < GRID_SIZE; r++) {
          for (let c = 0; c < GRID_SIZE; c++) {
            if (clearedGrid[r][c] !== null) continue;
            const up = r === 0 || clearedGrid[r - 1][c] !== null;
            const down = r === GRID_SIZE - 1 || clearedGrid[r + 1][c] !== null;
            const left = c === 0 || clearedGrid[r][c - 1] !== null;
            const right = c === GRID_SIZE - 1 || clearedGrid[r][c + 1] !== null;
            if (up && down && left && right) isolatedHoles++;
          }
        }
        score -= isolatedHoles * 45;

        // Larger blocks placed cleanly break ties favorably
        score += block.cells.length * 4;

        if (score > bestHeuristic) {
          bestHeuristic = score;
          bestMove = {
            trayIndex,
            block,
            row,
            col,
            linesCleared,
          };
        }
      }
    }
  }

  return bestMove;
}
