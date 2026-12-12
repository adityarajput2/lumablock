import React from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Crown, Play, RotateCcw, Settings as SettingsIcon, Sparkles } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Block } from './Block';
import { buildBlockFromShape, SHAPE_CATALOG } from '../engine/shapes';

const SHOWCASE_BLOCKS = [
  buildBlockFromShape(SHAPE_CATALOG.find((s) => s.id === 't_up'), 'cyan', 'menu_1'),
  buildBlockFromShape(SHAPE_CATALOG.find((s) => s.id === 'corner_tl'), 'pink', 'menu_2'),
  buildBlockFromShape(SHAPE_CATALOG.find((s) => s.id === 'square_2'), 'purple', 'menu_3'),
];

export function MainMenu({
  bestScore,
  hasSavedGame,
  savedScore,
  blockTheme,
  cubePack,
  reducedMotion,
  onPlayNew,
  onContinue,
  onOpenSettings,
  onOpenStats,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: reducedMotion ? 0 : 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: reducedMotion ? 0 : -16 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      style={{
        position: 'relative',
        zIndex: 4,
        width: '100%',
        maxWidth: '430px',
        padding: '24px 20px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '22px',
      }}
    >
      <BrandLogo size="lg" reducedMotion={reducedMotion} />

      {/* Decorative Floating Glossy Block Trio */}
      <div
        className="glass-panel"
        style={{
          width: '100%',
          borderRadius: '22px',
          padding: '16px 18px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '14px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '20px',
            padding: '4px 0',
          }}
        >
          {SHOWCASE_BLOCKS.map((blk, i) => (
            <motion.div
              key={blk.id}
              animate={
                reducedMotion
                  ? undefined
                  : { y: [0, i % 2 === 0 ? -5 : 4, 0] }
              }
              transition={
                reducedMotion
                  ? undefined
                  : {
                      duration: 3 + i * 0.4,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }
              }
            >
              <Block
                block={blk}
                blockTheme={blockTheme}
                cubePack={cubePack}
                cellSize={22}
                gap={3}
              />
            </motion.div>
          ))}
        </div>

        {/* Best Score Highlight */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 14px',
            borderRadius: '14px',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 212, 71, 0.25)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Crown size={18} color="#ffd447" />
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '0.88rem',
                letterSpacing: '0.06em',
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
              }}
            >
              Best Score
            </span>
          </div>
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: '1.35rem',
              color: '#ffd447',
              textShadow: '0 0 14px rgba(255, 212, 71, 0.4)',
            }}
          >
            {bestScore.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Primary Play Actions */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        {hasSavedGame ? (
          <>
            <button
              type="button"
              onClick={onContinue}
              className="btn-primary-arcade"
              style={{ width: '100%', height: '58px', fontSize: '1.15rem' }}
            >
              <Play size={22} fill="currentColor" />
              <span>CONTINUE GAME</span>
              <span
                style={{
                  marginLeft: '4px',
                  padding: '2px 9px',
                  borderRadius: '999px',
                  background: 'rgba(0, 0, 0, 0.28)',
                  fontSize: '0.82rem',
                  fontWeight: 800,
                }}
              >
                {savedScore.toLocaleString()}
              </span>
            </button>

            <button
              type="button"
              onClick={onPlayNew}
              className="btn-secondary-arcade"
              style={{ width: '100%', height: '48px', fontSize: '0.98rem' }}
            >
              <RotateCcw size={18} />
              <span>New Classic Run</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onPlayNew}
            className="btn-primary-arcade"
            style={{ width: '100%', height: '60px', fontSize: '1.22rem' }}
          >
            <Play size={22} fill="currentColor" />
            <span>PLAY CLASSIC</span>
          </button>
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '10px',
            marginTop: '2px',
          }}
        >
          <button
            type="button"
            onClick={onOpenStats}
            className="btn-secondary-arcade"
            style={{ height: '48px', fontSize: '0.92rem' }}
          >
            <BarChart3 size={18} color="#7ef3ff" />
            <span>Stats</span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="btn-secondary-arcade"
            style={{ height: '48px', fontSize: '0.92rem' }}
          >
            <SettingsIcon size={18} color="#cfa8ff" />
            <span>Settings</span>
          </button>
        </div>
      </div>

      {/* Subtle Footer Hint */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '0.78rem',
          color: 'var(--text-muted)',
        }}
      >
        <Sparkles size={14} color="#7ef3ff" />
        <span>Drag blocks to clear rows & columns on the 8×8 grid</span>
      </div>
    </motion.div>
  );
}
