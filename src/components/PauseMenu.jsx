import React from 'react';
import { motion } from 'framer-motion';
import { Home, Music, Play, RotateCcw, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { SPRING_PRESETS } from '../engine/AnimationManager';

export function PauseMenu({
  score,
  settings,
  reducedMotion,
  onResume,
  onRestart,
  onToggleSound,
  onToggleMusic,
  onOpenSettings,
  onMainMenu,
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        background: 'rgba(4, 7, 20, 0.84)',
      }}
      onClick={onResume}
    >
      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { scale: 0.88, opacity: 0, y: 16 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={reducedMotion ? { opacity: 0 } : { scale: 0.92, opacity: 0, y: 10 }}
        transition={reducedMotion ? { duration: 0.15 } : SPRING_PRESETS.modalPop}
        className="glass-modal"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '370px',
          borderRadius: '26px',
          padding: '24px 22px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <h2
            style={{
              margin: 0,
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: '1.65rem',
              letterSpacing: '0.06em',
              color: '#ffffff',
            }}
          >
            PAUSED
          </h2>
          <p
            style={{
              margin: '4px 0 0',
              fontSize: '0.88rem',
              color: 'var(--text-secondary)',
            }}
          >
            Current Score: <strong style={{ color: '#7ef3ff' }}>{score.toLocaleString()}</strong>
          </p>
        </div>

        {/* Quick Sound & Music Toggles */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '10px',
          }}
        >
          <button
            type="button"
            onClick={onToggleSound}
            className="btn-secondary-arcade"
            style={{
              height: '46px',
              fontSize: '0.88rem',
              borderColor: settings.soundEnabled
                ? 'rgba(6, 214, 247, 0.45)'
                : 'rgba(255, 255, 255, 0.12)',
              background: settings.soundEnabled
                ? 'rgba(6, 214, 247, 0.12)'
                : 'rgba(255, 255, 255, 0.05)',
            }}
          >
            {settings.soundEnabled ? (
              <Volume2 size={17} color="#7ef3ff" />
            ) : (
              <VolumeX size={17} color="#94a3b8" />
            )}
            <span>SFX: {settings.soundEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMusic}
            className="btn-secondary-arcade"
            style={{
              height: '46px',
              fontSize: '0.88rem',
              borderColor: settings.musicEnabled
                ? 'rgba(155, 92, 255, 0.48)'
                : 'rgba(255, 255, 255, 0.12)',
              background: settings.musicEnabled
                ? 'rgba(155, 92, 255, 0.14)'
                : 'rgba(255, 255, 255, 0.05)',
            }}
          >
            <Music size={17} color={settings.musicEnabled ? '#cfa8ff' : '#94a3b8'} />
            <span>Music: {settings.musicEnabled ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button
            type="button"
            onClick={onResume}
            className="btn-primary-arcade"
            style={{ height: '52px', fontSize: '1.05rem' }}
          >
            <Play size={19} fill="currentColor" />
            <span>RESUME</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="btn-secondary-arcade"
            style={{ height: '46px', fontSize: '0.94rem' }}
          >
            <RotateCcw size={17} />
            <span>Restart Run</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="btn-secondary-arcade"
            style={{ height: '46px', fontSize: '0.94rem' }}
          >
            <SlidersHorizontal size={17} color="#7ef3ff" />
            <span>Themes & Preferences</span>
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="btn-secondary-arcade"
            style={{ height: '46px', fontSize: '0.94rem', color: 'var(--text-secondary)' }}
          >
            <Home size={17} />
            <span>Main Menu</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
