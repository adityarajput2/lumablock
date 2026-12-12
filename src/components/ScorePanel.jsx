import React, { useEffect, useRef, useState } from 'react';
import { Crown, Flame, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

function AnimatedCounter({ value, reducedMotion }) {
  const [display, setDisplay] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    if (reducedMotion || value === currentRef.current) {
      currentRef.current = value;
      setDisplay(value);
      return;
    }

    const startVal = currentRef.current;
    const diff = value - startVal;
    const duration = Math.min(480, Math.max(180, Math.abs(diff) * 1.4));
    const startTime = performance.now();
    let rafId = null;

    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(startVal + diff * eased);
      currentRef.current = next;
      setDisplay(next);
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentRef.current = value;
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [value, reducedMotion]);

  return <span>{display.toLocaleString()}</span>;
}

export function ScorePanel({
  score,
  bestScore,
  combo,
  isNewRecord,
  soundEnabled,
  reducedMotion,
  onRestart,
  onPause,
  onToggleSound,
}) {
  return (
    <header
      style={{
        width: '100%',
        maxWidth: '520px',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        zIndex: 5,
      }}
    >
      {/* Top Action Row (Clean HUD without Hint/Undo) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <BrandLogo size="sm" reducedMotion={reducedMotion} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <IconActionButton
            onClick={onToggleSound}
            label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            title={soundEnabled ? 'Sound On' : 'Sound Off'}
          >
            {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </IconActionButton>

          <IconActionButton
            onClick={onRestart}
            label="Restart game"
            title="Restart Game"
          >
            <RotateCcw size={17} />
          </IconActionButton>

          <IconActionButton
            onClick={onPause}
            label="Pause game (Esc)"
            title="Pause (Esc)"
          >
            <Pause size={17} />
          </IconActionButton>
        </div>
      </div>

      {/* Score & Best Score HUD Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          alignItems: 'stretch',
          gap: '8px',
        }}
      >
        {/* Current Score */}
        <div
          className="glass-panel"
          style={{
            borderRadius: '15px',
            padding: '7px 14px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            minWidth: 0,
          }}
        >
          <span
            style={{
              fontSize: '0.66rem',
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
            }}
          >
            Score
          </span>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: 'clamp(1.3rem, 4.5vw, 1.65rem)',
              lineHeight: 1.1,
              color: '#ffffff',
              textShadow: '0 0 18px rgba(6, 214, 247, 0.35)',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <AnimatedCounter value={score} reducedMotion={reducedMotion} />
          </div>
        </div>

        {/* Combo Pill */}
        <div
          className="glass-panel"
          style={{
            borderRadius: '15px',
            padding: '6px 12px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: '72px',
            borderColor:
              combo >= 2
                ? 'rgba(255, 123, 41, 0.65)'
                : combo === 1
                ? 'rgba(6, 214, 247, 0.45)'
                : undefined,
            boxShadow:
              combo >= 2
                ? '0 0 22px rgba(255, 123, 41, 0.35)'
                : undefined,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '3px',
              fontSize: '0.64rem',
              fontWeight: 800,
              letterSpacing: '0.08em',
              color: combo >= 2 ? '#ffb982' : 'var(--text-secondary)',
              textTransform: 'uppercase',
            }}
          >
            <Flame size={12} color={combo >= 2 ? '#ff7b29' : '#7ef3ff'} />
            Combo
          </div>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: combo === 0 ? '0.88rem' : '1.15rem',
              letterSpacing: combo === 0 ? '0.06em' : undefined,
              color:
                combo >= 2
                  ? '#ffd447'
                  : combo === 1
                  ? '#7ef3ff'
                  : 'var(--text-secondary)',
              lineHeight: 1.2,
            }}
          >
            {combo === 0 ? 'READY' : `×${combo}`}
          </div>
        </div>

        {/* Best Score */}
        <div
          className="glass-panel"
          style={{
            borderRadius: '15px',
            padding: '7px 14px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            justifyContent: 'center',
            minWidth: 0,
            borderColor: isNewRecord ? 'rgba(255, 212, 71, 0.7)' : undefined,
            boxShadow: isNewRecord
              ? '0 0 24px rgba(255, 212, 71, 0.32), inset 0 1px 0 rgba(255, 245, 184, 0.3)'
              : undefined,
          }}
        >
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.66rem',
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: isNewRecord ? '#ffd447' : 'var(--text-secondary)',
              textTransform: 'uppercase',
            }}
          >
            <Crown size={12} color="#ffd447" />
            Best
          </span>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: 'clamp(1.3rem, 4.5vw, 1.65rem)',
              lineHeight: 1.1,
              color: isNewRecord ? '#ffd447' : '#e2e8f0',
              textShadow: isNewRecord ? '0 0 16px rgba(255, 212, 71, 0.55)' : undefined,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <AnimatedCounter value={bestScore} reducedMotion={reducedMotion} />
          </div>
        </div>
      </div>
    </header>
  );
}

function IconActionButton({ children, onClick, label, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={title}
      className="btn-secondary-arcade"
      style={{
        width: '36px',
        height: '36px',
        borderRadius: '11px',
        color: 'var(--text-primary)',
      }}
    >
      {children}
    </button>
  );
}
