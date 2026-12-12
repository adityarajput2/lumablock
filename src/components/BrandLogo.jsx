import React from 'react';
import { motion } from 'framer-motion';

export function BrandLogo({ size = 'lg', reducedMotion = false }) {
  const isSmall = size === 'sm';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: isSmall ? 'row' : 'column',
        alignItems: 'center',
        gap: isSmall ? '10px' : '12px',
      }}
    >
      {/* Original 3D Prism Cluster Emblem */}
      <motion.div
        initial={reducedMotion ? false : { scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        style={{
          width: isSmall ? 36 : 86,
          height: isSmall ? 36 : 86,
          position: 'relative',
          filter: isSmall
            ? 'drop-shadow(0 4px 10px rgba(6, 214, 247, 0.35))'
            : 'drop-shadow(0 12px 28px rgba(99, 102, 241, 0.48))',
        }}
      >
        <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">
          <defs>
            <linearGradient id="lb-cyan" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#94f7ff" />
              <stop offset="50%" stopColor="#06d6f7" />
              <stop offset="100%" stopColor="#0072a3" />
            </linearGradient>
            <linearGradient id="lb-purple" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#dec4ff" />
              <stop offset="50%" stopColor="#9b5cff" />
              <stop offset="100%" stopColor="#4c1d95" />
            </linearGradient>
            <linearGradient id="lb-pink" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffb3d9" />
              <stop offset="50%" stopColor="#ff3b9a" />
              <stop offset="100%" stopColor="#9d0d54" />
            </linearGradient>
            <linearGradient id="lb-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff0a6" />
              <stop offset="50%" stopColor="#ffcf24" />
              <stop offset="100%" stopColor="#b87d00" />
            </linearGradient>
            <linearGradient id="lb-green" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#a6ffd4" />
              <stop offset="50%" stopColor="#1ce888" />
              <stop offset="100%" stopColor="#047a42" />
            </linearGradient>
          </defs>

          {/* Outer dark prism frame */}
          <rect
            x="6"
            y="6"
            width="88"
            height="88"
            rx="24"
            fill="rgba(12, 16, 40, 0.85)"
            stroke="rgba(148, 163, 255, 0.35)"
            strokeWidth="2.5"
          />

          {/* Interlocking L + Square Prism Silhouette */}
          <rect x="17" y="17" width="20" height="20" rx="5.5" fill="url(#lb-cyan)" />
          <rect x="20" y="20" width="10" height="4" rx="2" fill="rgba(255,255,255,0.5)" />

          <rect x="40" y="17" width="20" height="20" rx="5.5" fill="url(#lb-purple)" />
          <rect x="43" y="20" width="10" height="4" rx="2" fill="rgba(255,255,255,0.45)" />

          <rect x="63" y="17" width="20" height="20" rx="5.5" fill="url(#lb-pink)" />
          <rect x="66" y="20" width="10" height="4" rx="2" fill="rgba(255,255,255,0.45)" />

          <rect x="17" y="40" width="20" height="20" rx="5.5" fill="url(#lb-cyan)" />
          <rect x="20" y="43" width="10" height="4" rx="2" fill="rgba(255,255,255,0.45)" />

          <rect x="40" y="40" width="20" height="20" rx="5.5" fill="url(#lb-gold)" />
          <rect x="43" y="43" width="10" height="4" rx="2" fill="rgba(255,255,255,0.55)" />

          <rect x="17" y="63" width="20" height="20" rx="5.5" fill="url(#lb-green)" />
          <rect x="20" y="66" width="10" height="4" rx="2" fill="rgba(255,255,255,0.45)" />

          <rect x="63" y="63" width="20" height="20" rx="5.5" fill="url(#lb-purple)" />
          <rect x="66" y="66" width="10" height="4" rx="2" fill="rgba(255,255,255,0.45)" />

          {/* Glowing center jewel accent */}
          <circle cx="73" cy="50" r="5" fill="#7ef3ff" opacity="0.9" />
        </svg>
      </motion.div>

      <div style={{ textAlign: isSmall ? 'left' : 'center' }}>
        <h1
          style={{
            margin: 0,
            fontFamily: 'var(--font-display)',
            fontWeight: 900,
            fontSize: isSmall ? '1.15rem' : 'clamp(2.2rem, 7vw, 3.1rem)',
            lineHeight: 1,
            letterSpacing: isSmall ? '0.06em' : '0.08em',
            background:
              'linear-gradient(135deg, #ffffff 10%, #7ef3ff 45%, #cfa8ff 72%, #ff96c9 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: '0 0 32px rgba(6, 214, 247, 0.25)',
          }}
        >
          LUMABLOCK
        </h1>
        {!isSmall && (
          <div
            style={{
              marginTop: 6,
              fontFamily: 'var(--font-display)',
              fontSize: '0.78rem',
              fontWeight: 700,
              letterSpacing: '0.28em',
              color: 'rgba(165, 180, 214, 0.85)',
              textTransform: 'uppercase',
            }}
          >
            Prism Puzzle Arcade
          </div>
        )}
      </div>
    </div>
  );
}
