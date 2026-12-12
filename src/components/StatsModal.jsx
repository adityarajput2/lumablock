import React from 'react';
import { motion } from 'framer-motion';
import { Award, Crown, Flame, Gamepad2, Grid3x3, Layers, Sparkles, X } from 'lucide-react';
import { SPRING_PRESETS } from '../engine/AnimationManager';

export function StatsModal({ stats, reducedMotion, onClose }) {
  const items = [
    {
      icon: <Crown size={18} color="#ffd447" />,
      label: 'Best Score',
      value: stats.bestScore.toLocaleString(),
      accent: '#ffd447',
    },
    {
      icon: <Gamepad2 size={18} color="#7ef3ff" />,
      label: 'Games Played',
      value: stats.gamesPlayed.toLocaleString(),
    },
    {
      icon: <Award size={18} color="#cfa8ff" />,
      label: 'Total Points',
      value: stats.totalScore.toLocaleString(),
    },
    {
      icon: <Layers size={18} color="#1ce888" />,
      label: 'Lines Cleared',
      value: stats.totalLinesCleared.toLocaleString(),
    },
    {
      icon: <Flame size={18} color="#ff7b29" />,
      label: 'Best Combo',
      value: `×${Math.max(1, stats.bestCombo)}`,
    },
    {
      icon: <Grid3x3 size={18} color="#ff96c9" />,
      label: 'Blocks Placed',
      value: stats.totalBlocksPlaced.toLocaleString(),
    },
    {
      icon: <Sparkles size={18} color="#7ef3ff" />,
      label: 'Multi-Line Clears',
      value: stats.multiLineClears.toLocaleString(),
    },
    {
      icon: <Crown size={18} color="#1ce888" />,
      label: 'Perfect Clears',
      value: stats.perfectClears.toLocaleString(),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 90,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        background: 'rgba(4, 7, 20, 0.86)',
      }}
      onClick={onClose}
    >
      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { scale: 0.9, opacity: 0, y: 18 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={reducedMotion ? { opacity: 0 } : { scale: 0.92, opacity: 0 }}
        transition={reducedMotion ? { duration: 0.14 } : SPRING_PRESETS.modalPop}
        className="glass-modal modal-scroll"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '410px',
          borderRadius: '26px',
          padding: '22px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <h2
            style={{
              margin: 0,
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: '1.4rem',
              color: '#ffffff',
            }}
          >
            PLAYER STATS
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary-arcade"
            aria-label="Close statistics"
            style={{ width: '36px', height: '36px', borderRadius: '11px' }}
          >
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '10px',
          }}
        >
          {items.map((item) => (
            <div
              key={item.label}
              style={{
                padding: '12px 14px',
                borderRadius: '16px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.09)',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {item.icon}
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: 'var(--text-secondary)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                  }}
                >
                  {item.label}
                </span>
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 900,
                  fontSize: '1.35rem',
                  color: item.accent || '#ffffff',
                }}
              >
                {item.value}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="btn-primary-arcade"
          style={{ width: '100%', height: '48px', fontSize: '0.98rem' }}
        >
          Done
        </button>
      </motion.div>
    </motion.div>
  );
}
