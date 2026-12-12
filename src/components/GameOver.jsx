import React from 'react';
import { motion } from 'framer-motion';
import { Crown, Flame, Home, Layers, RotateCcw, Trophy } from 'lucide-react';
import { SPRING_PRESETS } from '../engine/AnimationManager';

export function GameOver({
  score,
  bestScore,
  isNewRecord,
  runStats,
  reducedMotion,
  onReplay,
  onMainMenu,
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 85,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        background: 'rgba(4, 7, 20, 0.86)',
      }}
    >
      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { scale: 0.84, opacity: 0, y: 24 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={reducedMotion ? { opacity: 0 } : { scale: 0.92, opacity: 0 }}
        transition={reducedMotion ? { duration: 0.16 } : SPRING_PRESETS.modalPop}
        className="glass-modal"
        style={{
          width: '100%',
          maxWidth: '390px',
          borderRadius: '28px',
          padding: '26px 22px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '18px',
          borderColor: isNewRecord
            ? 'rgba(255, 212, 71, 0.6)'
            : 'rgba(148, 163, 255, 0.3)',
          boxShadow: isNewRecord
            ? '0 24px 64px rgba(0,0,0,0.7), 0 0 42px rgba(255, 212, 71, 0.25)'
            : undefined,
        }}
      >
        {isNewRecord ? (
          <motion.div
            initial={reducedMotion ? false : { scale: 0.7, rotate: -8 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 18 }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '6px 14px',
              borderRadius: '999px',
              background: 'linear-gradient(135deg, #ffd447, #f59e0b)',
              color: '#1b1100',
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: '0.8rem',
              letterSpacing: '0.1em',
              boxShadow: '0 6px 20px rgba(255, 212, 71, 0.45)',
            }}
          >
            <Trophy size={15} />
            <span>NEW BEST RECORD!</span>
          </motion.div>
        ) : (
          <div
            style={{
              padding: '5px 12px',
              borderRadius: '999px',
              background: 'rgba(255, 75, 114, 0.15)',
              border: '1px solid rgba(255, 75, 114, 0.38)',
              color: '#ff96ad',
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: '0.75rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}
          >
            No Valid Moves Left
          </div>
        )}

        <div style={{ textAlign: 'center' }}>
          <h2
            style={{
              margin: 0,
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: '1.9rem',
              letterSpacing: '0.04em',
              color: '#ffffff',
            }}
          >
            GAME OVER
          </h2>
          <div
            style={{
              marginTop: '10px',
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: 'clamp(2.4rem, 9vw, 3.1rem)',
              lineHeight: 1,
              background: isNewRecord
                ? 'linear-gradient(135deg, #fff5b8, #ffd447, #ff7b29)'
                : 'linear-gradient(135deg, #ffffff, #7ef3ff)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {score.toLocaleString()}
          </div>
          <div
            style={{
              marginTop: '6px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.88rem',
              color: 'var(--text-secondary)',
            }}
          >
            <Crown size={15} color="#ffd447" />
            <span>
              Best Score: <strong style={{ color: '#ffd447' }}>{bestScore.toLocaleString()}</strong>
            </span>
          </div>
        </div>

        {/* Run Summary Grid */}
        <div
          style={{
            width: '100%',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '8px',
          }}
        >
          <StatBox
            icon={<Layers size={15} color="#7ef3ff" />}
            label="Lines"
            value={runStats.linesCleared}
          />
          <StatBox
            icon={<Flame size={15} color="#ff7b29" />}
            label="Max Combo"
            value={`×${Math.max(1, runStats.maxCombo)}`}
          />
          <StatBox
            icon={<Trophy size={15} color="#1ce888" />}
            label="Blocks"
            value={runStats.blocksPlaced}
          />
        </div>

        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button
            type="button"
            onClick={onReplay}
            className="btn-primary-arcade"
            style={{ width: '100%', height: '54px', fontSize: '1.08rem' }}
          >
            <RotateCcw size={19} />
            <span>PLAY AGAIN</span>
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="btn-secondary-arcade"
            style={{ width: '100%', height: '46px', fontSize: '0.94rem' }}
          >
            <Home size={17} />
            <span>Main Menu</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function StatBox({ icon, label, value }) {
  return (
    <div
      style={{
        borderRadius: '14px',
        padding: '10px 8px',
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '4px',
      }}
    >
      {icon}
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: '1.05rem',
          color: '#ffffff',
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontSize: '0.68rem',
          color: 'var(--text-secondary)',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
        }}
      >
        {label}
      </div>
    </div>
  );
}
