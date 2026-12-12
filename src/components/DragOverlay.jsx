import React, { useLayoutEffect, useRef } from 'react';
import { Block } from './Block';

export function DragOverlay({
  dragMeta,
  overlayRef,
  blockTheme,
  cubePack,
}) {
  const prevDragIdRef = useRef(null);

  useLayoutEffect(() => {
    if (!dragMeta || !overlayRef.current) {
      prevDragIdRef.current = null;
      return;
    }
    if (prevDragIdRef.current !== dragMeta.block.id) {
      prevDragIdRef.current = dragMeta.block.id;
      overlayRef.current.style.transform = `translate3d(${dragMeta.initialLeft}px, ${dragMeta.initialTop}px, 0) scale(1.04)`;
      overlayRef.current.classList.toggle(
        'is-drag-invalid',
        Boolean(dragMeta.isOverBoard && !dragMeta.previewValid)
      );
    }
  }, [dragMeta, overlayRef]);

  if (!dragMeta) return null;

  const { block, cellSize, gap } = dragMeta;

  return (
    <div ref={overlayRef} className="drag-overlay-shell">
      <Block
        block={block}
        blockTheme={blockTheme}
        cubePack={cubePack}
        cellSize={cellSize}
        gap={gap}
      />
    </div>
  );
}
