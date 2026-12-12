import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Block } from './Block';
import { canBlockFitAnywhere } from '../engine/GameLogic';
import { SPRING_PRESETS } from '../engine/AnimationManager';

export function BlockTray({
  tray,
  grid,
  blockTheme,
  cubePack,
  draggingTrayIndex,
  disabled,
  reducedMotion,
  onStartDrag,
}) {
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 440
  );

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isCompactPhone = viewportWidth < 395;

  return (
    <div className="tray-container glass-panel" aria-label="Available blocks tray">
      {tray.map((block, index) => {
        const isBeingDragged = draggingTrayIndex === index;
        const fits = block ? canBlockFitAnywhere(grid, block) : false;

        const maxDim = block ? Math.max(block.width, block.height) : 3;
        const trayCellSize = isCompactPhone
          ? maxDim >= 5
            ? 16
            : maxDim === 4
            ? 19
            : maxDim === 3
            ? 24
            : 29
          : maxDim >= 5
          ? 20
          : maxDim === 4
          ? 24
          : maxDim === 3
          ? 28
          : 33;
        const trayGap = maxDim >= 4 ? 2 : 3;

        return (
          <div
            key={`slot-${index}`}
            className="tray-slot"
            onPointerDown={(e) => {
              if (!block || disabled || isBeingDragged) return;
              onStartDrag(e, block, index);
            }}
            style={{
              cursor: block && !disabled ? 'grab' : 'default',
              opacity: block && !fits ? 0.45 : 1,
            }}
          >
            <AnimatePresence mode="popLayout">
              {block && !isBeingDragged && (
                <motion.div
                  key={block.id}
                  initial={
                    reducedMotion
                      ? { opacity: 0 }
                      : { scale: 0.65, opacity: 0 }
                  }
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={
                    reducedMotion
                      ? { duration: 0.1 }
                      : { ...SPRING_PRESETS.trayEnter, delay: index * 0.035 }
                  }
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    pointerEvents: 'none',
                  }}
                >
                  <Block
                    block={block}
                    blockTheme={blockTheme}
                    cubePack={cubePack}
                    cellSize={trayCellSize}
                    gap={trayGap}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
