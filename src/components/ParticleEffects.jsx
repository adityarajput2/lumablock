import React, { useCallback, useEffect, useImperativeHandle, useRef } from 'react';
import { getColorPalette } from '../engine/themes';

const MAX_BURST_PARTICLES = 95;

function drawFourPointStar(ctx, radius) {
  ctx.beginPath();
  const inner = radius * 0.34;
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? radius : inner;
    const angle = (i * Math.PI) / 4;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawMini3DCube(ctx, size, color, lightColor) {
  const half = size / 2;
  ctx.fillStyle = color;
  ctx.fillRect(-half, -half, size, size);
  ctx.fillStyle = lightColor || 'rgba(255,255,255,0.45)';
  ctx.fillRect(-half * 0.7, -half * 0.7, size * 0.7, size * 0.28);
}

/**
 * High-performance on-demand HTML5 Canvas particle renderer.
 * Zero background RAF overhead when no burst particles are active.
 */
export const ParticleEffects = React.forwardRef(function ParticleEffects(
  { reducedMotion },
  ref
) {
  const fxCanvasRef = useRef(null);
  const burstParticlesRef = useRef([]);
  const rafIdRef = useRef(null);
  const reducedRef = useRef(reducedMotion);

  useEffect(() => {
    reducedRef.current = reducedMotion;
  }, [reducedMotion]);

  const startLoopIfNeeded = useCallback(() => {
    if (rafIdRef.current !== null) return;
    const fxCanvas = fxCanvasRef.current;
    if (!fxCanvas) return;
    const fxCtx = fxCanvas.getContext('2d');
    if (!fxCtx) return;

    let lastTime = performance.now();

    const frame = (now) => {
      const dt = Math.min(2.5, (now - lastTime) / 16.667);
      lastTime = now;

      const bursts = burstParticlesRef.current;
      const width = window.innerWidth;
      const height = window.innerHeight;
      fxCtx.clearRect(0, 0, width, height);

      if (bursts.length === 0 || document.hidden) {
        if (bursts.length === 0) {
          rafIdRef.current = null;
          return;
        }
        rafIdRef.current = window.requestAnimationFrame(frame);
        return;
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const p = bursts[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        p.vx *= Math.pow(0.984, dt);
        p.rotation += p.vRot * dt;
        p.alpha -= p.decay * dt;

        if (p.alpha <= 0.03) {
          bursts.splice(i, 1);
          continue;
        }

        fxCtx.save();
        fxCtx.globalAlpha = Math.max(0, p.alpha);
        fxCtx.translate(p.x, p.y);
        fxCtx.fillStyle = p.color;

        if (p.shape === 'star') {
          fxCtx.rotate(p.rotation);
          drawFourPointStar(fxCtx, p.size);
        } else if (p.shape === 'cube') {
          fxCtx.rotate(p.rotation);
          drawMini3DCube(fxCtx, p.size, p.color, p.lightColor);
        } else {
          fxCtx.beginPath();
          fxCtx.arc(0, 0, p.size, 0, Math.PI * 2);
          fxCtx.fill();
        }
        fxCtx.restore();
      }

      if (bursts.length > 0) {
        rafIdRef.current = window.requestAnimationFrame(frame);
      } else {
        fxCtx.clearRect(0, 0, width, height);
        rafIdRef.current = null;
      }
    };

    rafIdRef.current = window.requestAnimationFrame(frame);
  }, []);

  const pushParticle = useCallback((particle) => {
    const arr = burstParticlesRef.current;
    if (arr.length >= MAX_BURST_PARTICLES) {
      arr.shift();
    }
    arr.push(particle);
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      emitLineClear(clearedCells, gridRect, blockTheme, combo = 1) {
        if (!gridRect || !clearedCells?.length) return;
        const perCell = reducedRef.current
          ? 2
          : Math.min(5, 3 + Math.floor((combo - 1) * 0.5));
        const cellW = gridRect.width / 8;
        const cellH = gridRect.height / 8;

        for (const cell of clearedCells) {
          const cx = gridRect.left + (cell.col + 0.5) * cellW;
          const cy = gridRect.top + (cell.row + 0.5) * cellH;
          const palette = getColorPalette(blockTheme, cell.colorKey);
          const colors = palette.particle;

          for (let i = 0; i < perCell; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1.8 + Math.random() * 4.8;
            const roll = Math.random();
            const shape = roll < 0.32 ? 'star' : roll < 0.78 ? 'cube' : 'orb';
            pushParticle({
              x: cx + (Math.random() - 0.5) * cellW * 0.4,
              y: cy + (Math.random() - 0.5) * cellH * 0.4,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 1.1,
              size:
                shape === 'cube'
                  ? 7 + Math.random() * 6
                  : shape === 'star'
                  ? 5 + Math.random() * 4.5
                  : 2.5 + Math.random() * 3,
              color: colors[Math.floor(Math.random() * colors.length)],
              lightColor: palette.light,
              alpha: 1,
              decay: 0.024 + Math.random() * 0.018,
              gravity: 0.14,
              rotation: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 0.25,
              shape,
            });
          }
        }
        startLoopIfNeeded();
      },

      emitComboCelebration(gridRect, combo = 2) {
        if (reducedRef.current) return;
        const cx = gridRect
          ? gridRect.left + gridRect.width / 2
          : window.innerWidth / 2;
        const cy = gridRect
          ? gridRect.top + gridRect.height * 0.44
          : window.innerHeight * 0.42;
        const count = Math.min(44, 22 + combo * 6);
        const colors = [
          '#ffd447',
          '#06d6f7',
          '#9b5cff',
          '#ff3b9a',
          '#1ce888',
          '#ff7b29',
        ];

        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2.6 + Math.random() * 7.2;
          const shape = i % 3 === 0 ? 'cube' : i % 3 === 1 ? 'star' : 'orb';
          pushParticle({
            x: cx + (Math.random() - 0.5) * 90,
            y: cy + (Math.random() - 0.5) * 50,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 2.1,
            size:
              shape === 'cube'
                ? 8 + Math.random() * 7
                : shape === 'star'
                ? 6 + Math.random() * 5
                : 3 + Math.random() * 3,
            color: colors[Math.floor(Math.random() * colors.length)],
            lightColor: 'rgba(255,255,255,0.55)',
            alpha: 1,
            decay: 0.017 + Math.random() * 0.012,
            gravity: 0.11,
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.22,
            shape,
          });
        }
        startLoopIfNeeded();
      },

      emitPlaceSpark() {
        // Intentionally lightweight no-op to keep touch drops instant on mobile
      },

      emitCelebration(
        originX = window.innerWidth / 2,
        originY = window.innerHeight * 0.28
      ) {
        const count = reducedRef.current ? 18 : 48;
        const goldColors = [
          '#ffd447',
          '#fff2a6',
          '#06d6f7',
          '#ff3b9a',
          '#1ce888',
          '#cfa8ff',
        ];
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2.2 + Math.random() * 7.4;
          const shape = i % 2 === 0 ? 'star' : 'cube';
          pushParticle({
            x: originX + (Math.random() - 0.5) * 80,
            y: originY + (Math.random() - 0.5) * 30,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 2.4,
            size: shape === 'star' ? 6 + Math.random() * 5 : 7 + Math.random() * 5,
            color: goldColors[Math.floor(Math.random() * goldColors.length)],
            lightColor: 'rgba(255,255,255,0.55)',
            alpha: 1,
            decay: 0.014 + Math.random() * 0.01,
            gravity: 0.11,
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.2,
            shape,
          });
        }
        startLoopIfNeeded();
      },
    }),
    [pushParticle, startLoopIfNeeded]
  );

  useEffect(() => {
    const fxCanvas = fxCanvasRef.current;
    if (!fxCanvas) return;
    const fxCtx = fxCanvas.getContext('2d');
    if (!fxCtx) return;

    const resize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      fxCanvas.width = Math.floor(width * dpr);
      fxCanvas.height = Math.floor(height * dpr);
      fxCanvas.style.width = `${width}px`;
      fxCanvas.style.height = `${height}px`;
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    return () => {
      if (rafIdRef.current) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={fxCanvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 55,
      }}
    />
  );
});
