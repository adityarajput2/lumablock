import React, { useMemo } from 'react';
import { GridCell } from './GridCell';
import { GRID_SIZE } from '../engine/GameLogic';
import { BACKGROUND_THEMES } from '../engine/themes';

export function GameBoard({
  grid,
  gridRef,
  blockTheme,
  cubePack,
  backgroundTheme,
  preview, // { valid, targetCells, previewClearRows, previewClearCols } | null
  clearingCellsSet, // Set of "r,c"
  clearingLines, // { rows: number[], cols: number[] }
  freshPlacedSet, // Set of "r,c"
  isMorphingWave,
  shockwaveKey,
  invalidShakeKey,
  screenShake, // { x, y, active }
}) {
  const bgTheme =
    BACKGROUND_THEMES[backgroundTheme] || BACKGROUND_THEMES.deepCosmos;

  const ghostLookup = useMemo(() => {
    const map = new Map();
    if (!preview || !preview.targetCells) return map;
    const state = preview.valid ? 'valid' : 'invalid';
    for (const cell of preview.targetCells) {
      map.set(`${cell.row},${cell.col}`, state);
    }
    return map;
  }, [preview]);

  const anticipationRows = useMemo(
    () => new Set(preview?.valid ? preview.previewClearRows : []),
    [preview]
  );
  const anticipationCols = useMemo(
    () => new Set(preview?.valid ? preview.previewClearCols : []),
    [preview]
  );

  return (
    <div className="board-wrapper">
      <div
        key={invalidShakeKey ? `shake-${invalidShakeKey}` : 'board-steady'}
        className={`board-square-frame glass-panel ${
          invalidShakeKey ? 'board-shake-invalid' : ''
        }`}
        style={{
          background: bgTheme.boardBg,
          borderColor:
            preview &&
            preview.valid &&
            (preview.previewClearRows.length > 0 ||
              preview.previewClearCols.length > 0)
              ? 'rgba(34, 245, 158, 0.55)'
              : bgTheme.boardBorder,
          transform: screenShake?.active
            ? `translate3d(${screenShake.x}px, ${screenShake.y}px, 0)`
            : undefined,
          boxShadow:
            preview &&
            preview.valid &&
            (preview.previewClearRows.length > 0 ||
              preview.previewClearCols.length > 0)
              ? '0 0 34px rgba(34, 245, 158, 0.25), 0 18px 46px rgba(0, 0, 0, 0.55)'
              : '0 18px 46px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
        }}
      >
        <div
          ref={gridRef}
          className="board-grid"
          role="grid"
          aria-label="8 by 8 puzzle board"
        >
          {grid.map((rowArr, r) =>
            rowArr.map((cell, c) => {
              const key = `${r},${c}`;
              const ghostState = ghostLookup.get(key) || null;
              const isClearing = clearingCellsSet.has(key);
              const isPlacedFresh = freshPlacedSet.has(key);
              const isLineAnticipation =
                anticipationRows.has(r) || anticipationCols.has(c);

              return (
                <GridCell
                  key={key}
                  colorKey={cell ? cell.colorKey : null}
                  blockTheme={blockTheme}
                  cubePack={cubePack}
                  emptyBg={bgTheme.cellEmpty}
                  emptyBorder={bgTheme.cellEmptyBorder}
                  ghostState={ghostState}
                  isClearing={isClearing}
                  isPlacedFresh={isPlacedFresh}
                  isLineAnticipation={isLineAnticipation}
                  isMorphingWave={isMorphingWave}
                  morphDelayMs={(r + c) * 20}
                />
              );
            })
          )}

          {/* Anticipated Row & Column Clear Highlight Bars */}
          {preview?.valid &&
            preview.previewClearRows.map((r) => (
              <div
                key={`ant-row-${r}`}
                className="line-anticipation-bar"
                style={{
                  left: 0,
                  right: 0,
                  top: `${(r / GRID_SIZE) * 100}%`,
                  height: `${100 / GRID_SIZE}%`,
                }}
              />
            ))}
          {preview?.valid &&
            preview.previewClearCols.map((c) => (
              <div
                key={`ant-col-${c}`}
                className="line-anticipation-bar"
                style={{
                  top: 0,
                  bottom: 0,
                  left: `${(c / GRID_SIZE) * 100}%`,
                  width: `${100 / GRID_SIZE}%`,
                }}
              />
            ))}

          {/* Bright Flash Sweep Bars for Clearing Lines */}
          {clearingLines.rows.map((r) => (
            <div
              key={`flash-row-${r}`}
              className="line-flash-bar"
              style={{
                left: 0,
                right: 0,
                top: `${(r / GRID_SIZE) * 100}%`,
                height: `${100 / GRID_SIZE}%`,
              }}
            />
          ))}
          {clearingLines.cols.map((c) => (
            <div
              key={`flash-col-${c}`}
              className="line-flash-bar"
              style={{
                top: 0,
                bottom: 0,
                left: `${(c / GRID_SIZE) * 100}%`,
                width: `${100 / GRID_SIZE}%`,
                background:
                  'linear-gradient(180deg, rgba(255,255,255,0.1), rgba(255,255,255,0.92), rgba(255,255,255,0.1))',
              }}
            />
          ))}

          {/* Expanding Prism Shockwave Ring on Line Clear / Combo */}
          {shockwaveKey > 0 && (
            <div
              key={`shockwave-${shockwaveKey}`}
              className="combo-shockwave-ring"
            />
          )}
        </div>
      </div>
    </div>
  );
}
