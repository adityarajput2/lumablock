import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { buildTileStyleVars, getColorPalette } from '../engine/themes';

export function FloatingFeedback({
  popups,
  comboBanner,
  newRecordBanner,
  themeShiftToast,
  blockTheme,
  reducedMotion,
}) {
  const spinPalette = comboBanner
    ? getColorPalette(blockTheme, comboBanner.cubeColorKey || 'purple')
    : null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 58,
        overflow: 'hidden',
      }}
    >
      {/* Floating +10 / +100 / +300 Popups */}
      <AnimatePresence>
        {popups.map((popup) => (
          <motion.div
            key={popup.id}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.65 }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: [0, 1, 1, 0], y: -56, scale: [0.75, 1.15, 1.0, 0.92] }
            }
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.45 : 1.0, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'absolute',
              left: `${popup.xPercent}%`,
              top: `${popup.yPercent}%`,
              transform: 'translate(-50%, -50%)',
              textAlign: 'center',
              whiteSpace: 'nowrap',
            }}
          >
            <div
              className="arcade-pop-score"
              style={{
                fontSize: popup.variant === 'bonus' ? 'clamp(1.5rem, 5vw, 2rem)' : '1.25rem',
                color:
                  popup.variant === 'record'
                    ? '#ffd447'
                    : popup.variant === 'bonus'
                    ? '#ffffff'
                    : '#ffffff',
              }}
            >
              {popup.text}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Arcade Combo & Congratulations / Hurray / Amazing / Unbelievable Celebration */}
      <AnimatePresence>
        {comboBanner && (
          <motion.div
            key={comboBanner.id}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.4, y: 24 }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : {
                    opacity: [0, 1, 1, 0],
                    scale: [0.45, 1.14, 1.02, 0.95],
                    y: [24, -4, -10, -24],
                  }
            }
            exit={{ opacity: 0 }}
            transition={{
              duration: reducedMotion ? 0.55 : comboBanner.isSpecialCombo ? 1.58 : 1.15,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{
              position: 'absolute',
              left: '50%',
              top: '39%',
              transform: 'translate(-50%, -50%)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              whiteSpace: 'nowrap',
            }}
          >
            {/* Large Rotating Translucent 3D Gem Cube Behind Mega Banners (like Unbelievable!) */}
            {comboBanner.showSpinCube && spinPalette && !reducedMotion && (
              <motion.div
                initial={{ scale: 0.3, rotate: -35, opacity: 0 }}
                animate={{ scale: [0.5, 1.08, 0.95], rotate: [12, -16, -24], opacity: [0, 0.65, 0] }}
                transition={{ duration: 1.4, ease: 'easeOut' }}
                className="prism-tile"
                style={{
                  ...buildTileStyleVars(spinPalette),
                  position: 'absolute',
                  width: '108px',
                  height: '108px',
                  zIndex: -1,
                  pointerEvents: 'none',
                }}
              />
            )}

            {/* Aesthetic Kicker Pill (CONGRATULATIONS! / HURRAY!) */}
            {comboBanner.kicker && (
              <div
                style={{
                  marginBottom: '4px',
                  padding: '3px 14px',
                  borderRadius: '999px',
                  background: 'linear-gradient(135deg, rgba(255, 212, 71, 0.3), rgba(6, 214, 247, 0.3))',
                  border: '1.5px solid rgba(255, 232, 117, 0.78)',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 900,
                  fontSize: '0.72rem',
                  letterSpacing: '0.18em',
                  color: '#fff6c2',
                  boxShadow: '0 6px 20px rgba(0, 0, 0, 0.45)',
                }}
              >
                ✦ {comboBanner.kicker} ✦
              </div>
            )}

            {/* Main Bold Slanted Arcade Headline (Amazing! / Unbelievable! / Hurray!) */}
            <div
              className={`arcade-pop-word ${
                comboBanner.styleVariant === 'orange' ? 'is-orange-stroke' : ''
              }`}
              style={{
                fontSize: comboBanner.isSpecialCombo
                  ? 'clamp(2.15rem, 8.2vw, 3.25rem)'
                  : 'clamp(1.85rem, 6.8vw, 2.55rem)',
                lineHeight: 1.02,
                transform: 'rotate(-5deg)',
                color: comboBanner.styleVariant === 'orange' ? '#ffffff' : '#ffea38',
              }}
            >
              {comboBanner.headline}
            </div>

            {/* Score + Combo Starburst Ring Row (like Combo 10 / Combo 38 & +200 / 300) */}
            <div
              style={{
                marginTop: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '14px',
              }}
            >
              {comboBanner.scoreLabel && (
                <div
                  className={`arcade-pop-score ${
                    comboBanner.styleVariant === 'orange' ? 'is-orange-stroke' : ''
                  }`}
                  style={{
                    fontSize: 'clamp(1.5rem, 5.5vw, 2.15rem)',
                    color: '#ffffff',
                    transform: 'rotate(-4deg)',
                  }}
                >
                  {comboBanner.scoreLabel}
                </div>
              )}

              {comboBanner.comboNumber && (
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    transform: 'rotate(-4deg)',
                  }}
                >
                  <span
                    className="arcade-pop-score"
                    style={{
                      fontSize: 'clamp(1.4rem, 5vw, 1.95rem)',
                      color: '#ffffff',
                    }}
                  >
                    Combo
                  </span>

                  <div className="combo-star-ring">
                    {/* Starburst lens flare rays */}
                    {!reducedMotion && (
                      <div
                        style={{
                          position: 'absolute',
                          inset: '-10px',
                          background:
                            'conic-gradient(from 0deg, transparent 0deg, rgba(140,246,255,0.65) 12deg, transparent 36deg, transparent 90deg, rgba(255,255,255,0.65) 102deg, transparent 126deg, transparent 180deg, rgba(140,246,255,0.65) 192deg, transparent 216deg, transparent 270deg, rgba(255,255,255,0.65) 282deg, transparent 306deg)',
                          borderRadius: '50%',
                          animation: 'spinSlow 3s linear infinite',
                          pointerEvents: 'none',
                          zIndex: -1,
                        }}
                      />
                    )}
                    <span
                      className="arcade-pop-score"
                      style={{
                        fontSize: 'clamp(1.65rem, 6vw, 2.3rem)',
                        color: '#ffea38',
                      }}
                    >
                      {comboBanner.comboNumber}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cube Evolution Pill (Cartoons / Fruits / Superheroes / Vegetables) */}
      <AnimatePresence>
        {themeShiftToast && (
          <motion.div
            key={themeShiftToast.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.92 }}
            transition={{ duration: 0.25 }}
            style={{
              position: 'absolute',
              top: newRecordBanner
                ? '58px'
                : 'max(14px, env(safe-area-inset-top))',
              left: '50%',
              transform: 'translateX(-50%)',
              padding: '5px 14px',
              borderRadius: '999px',
              background: 'rgba(13, 18, 44, 0.94)',
              border: '1px solid rgba(209, 166, 255, 0.5)',
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: '0.76rem',
              letterSpacing: '0.07em',
              color: '#e5ccff',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
              whiteSpace: 'nowrap',
            }}
          >
            ✦ Cubes: <strong style={{ color: '#ffd447' }}>{themeShiftToast.packName}</strong>
            {' • '}
            <span style={{ color: '#8cf6ff' }}>{themeShiftToast.themeName}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New High Score Golden Toast */}
      <AnimatePresence>
        {newRecordBanner && (
          <motion.div
            key="new-record-toast"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -36, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -24, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26 }}
            style={{
              position: 'absolute',
              top: 'max(18px, env(safe-area-inset-top))',
              left: '50%',
              transform: 'translateX(-50%)',
              padding: '8px 18px',
              borderRadius: '999px',
              background: 'linear-gradient(135deg, rgba(255, 212, 71, 0.96), rgba(245, 158, 11, 0.96))',
              color: '#1b1100',
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: '0.86rem',
              letterSpacing: '0.08em',
              boxShadow: '0 8px 28px rgba(255, 212, 71, 0.55)',
              whiteSpace: 'nowrap',
            }}
          >
            ★ NEW BEST RECORD! ★
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
