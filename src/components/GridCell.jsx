import React from 'react';
import { buildTileStyleVars, getColorPalette } from '../engine/themes';
import { CubeArtwork } from './CubeArtwork';

export const GridCell = React.memo(function GridCell({
  colorKey,
  blockTheme,
  cubePack = 'gems',
  emptyBg,
  emptyBorder,
  ghostState, // null | 'valid' | 'invalid'
  isClearing,
  isPlacedFresh,
  isLineAnticipation,
  isMorphingWave,
  morphDelayMs,
}) {
  const palette = colorKey ? getColorPalette(blockTheme, colorKey) : null;
  const tileVars = palette ? buildTileStyleVars(palette) : undefined;
  const showMorph = Boolean(colorKey && isMorphingWave && !isClearing);

  return (
    <div
      className={`cell-slot ${
        !colorKey && isLineAnticipation ? 'line-anticipation-empty' : ''
      }`}
      style={{
        backgroundColor: emptyBg,
        border: `1px solid ${emptyBorder}`,
      }}
    >
      {colorKey && (
        <div
          className={`prism-tile ${isClearing ? 'is-clearing' : ''} ${
            isPlacedFresh && !isClearing && !showMorph ? 'is-placed' : ''
          } ${showMorph ? 'is-cube-morph' : ''} ${
            isLineAnticipation && !isClearing ? 'is-line-anticipation' : ''
          }`}
          style={{
            ...tileVars,
            animationDelay: showMorph ? `${morphDelayMs}ms` : undefined,
          }}
        >
          <CubeArtwork packId={cubePack} colorKey={colorKey} />
        </div>
      )}

      {ghostState === 'valid' && <div className="cell-ghost-valid" />}
      {ghostState === 'invalid' && <div className="cell-ghost-invalid" />}
    </div>
  );
});
