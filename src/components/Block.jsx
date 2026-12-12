import React from 'react';
import { buildTileStyleVars, getColorPalette } from '../engine/themes';
import { CubeArtwork } from './CubeArtwork';

/**
 * Renders any polyomino block using exact pixel cellSize and gap.
 * Used in the tray, in the floating drag overlay, and in menu/settings previews.
 */
export const Block = React.memo(function Block({
  block,
  blockTheme,
  cubePack = 'gems',
  cellSize = 26,
  gap = 3,
  isInvalid = false,
  className = '',
  style = {},
}) {
  if (!block) return null;
  const palette = getColorPalette(blockTheme, block.colorKey);
  const tileVars = buildTileStyleVars(palette);

  const totalWidth = block.width * cellSize + (block.width - 1) * gap;
  const totalHeight = block.height * cellSize + (block.height - 1) * gap;

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: totalWidth,
        height: totalHeight,
        display: 'grid',
        gridTemplateColumns: `repeat(${block.width}, ${cellSize}px)`,
        gridTemplateRows: `repeat(${block.height}, ${cellSize}px)`,
        gap: `${gap}px`,
        pointerEvents: 'none',
        filter: isInvalid
          ? 'drop-shadow(0 0 12px rgba(255, 75, 114, 0.85)) saturate(0.7)'
          : undefined,
        ...style,
      }}
    >
      {block.matrix.map((rowArr, r) =>
        rowArr.map((filled, c) =>
          filled ? (
            <div
              key={`${r}-${c}`}
              className="prism-tile"
              style={{
                ...tileVars,
                border: isInvalid ? '1.5px solid rgba(255, 125, 152, 0.95)' : undefined,
              }}
            >
              <CubeArtwork packId={cubePack} colorKey={block.colorKey} />
            </div>
          ) : (
            <div key={`${r}-${c}`} />
          )
        )
      )}
    </div>
  );
});
