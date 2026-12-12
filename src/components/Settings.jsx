import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Eye, Music, Palette, Smile, Sparkles, Trash2, Volume2, X } from 'lucide-react';
import {
  BACKGROUND_THEMES,
  BLOCK_THEMES,
  CUBE_PACKS,
  buildTileStyleVars,
  getColorPalette,
} from '../engine/themes';
import { SPRING_PRESETS } from '../engine/AnimationManager';
import { CubeArtwork } from './CubeArtwork';

export function Settings({
  settings,
  onUpdateSettings,
  onResetStats,
  onClose,
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  const toggle = (key) => {
    onUpdateSettings({ [key]: !settings[key] });
  };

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
        initial={settings.reducedMotion ? { opacity: 0 } : { scale: 0.9, opacity: 0, y: 18 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={settings.reducedMotion ? { opacity: 0 } : { scale: 0.92, opacity: 0 }}
        transition={settings.reducedMotion ? { duration: 0.14 } : SPRING_PRESETS.modalPop}
        className="glass-modal modal-scroll"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '440px',
          borderRadius: '26px',
          padding: '22px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px',
        }}
      >
        {/* Header */}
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
            SETTINGS
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary-arcade"
            aria-label="Close settings"
            style={{ width: '36px', height: '36px', borderRadius: '11px' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Audio Section */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <SectionTitle icon={<Volume2 size={15} color="#7ef3ff" />} title="Audio" />

          <ToggleRow
            label="Sound Effects"
            subtitle="Block pickups, clears & combo chimes"
            checked={settings.soundEnabled}
            onToggle={() => toggle('soundEnabled')}
          />

          {settings.soundEnabled && (
            <div style={{ padding: '0 4px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.76rem',
                  color: 'var(--text-secondary)',
                  marginBottom: '6px',
                }}
              >
                <span>SFX Volume</span>
                <span>{Math.round(settings.sfxVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={settings.sfxVolume}
                onChange={(e) =>
                  onUpdateSettings({ sfxVolume: parseFloat(e.target.value) })
                }
                className="arcade-slider"
                aria-label="Sound effects volume"
              />
            </div>
          )}

          <ToggleRow
            icon={<Music size={15} color="#cfa8ff" />}
            label="Ambient Music"
            subtitle="Chill procedural synth soundtrack"
            checked={settings.musicEnabled}
            onToggle={() => toggle('musicEnabled')}
          />

          {settings.musicEnabled && (
            <div style={{ padding: '0 4px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.76rem',
                  color: 'var(--text-secondary)',
                  marginBottom: '6px',
                }}
              >
                <span>Music Volume</span>
                <span>{Math.round(settings.musicVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={settings.musicVolume}
                onChange={(e) =>
                  onUpdateSettings({ musicVolume: parseFloat(e.target.value) })
                }
                className="arcade-slider"
                aria-label="Music volume"
              />
            </div>
          )}
        </section>

        {/* Cube Character Packs (Cartoons, Fruits, Superheroes, Vegetables, Gems) */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <SectionTitle icon={<Smile size={15} color="#ffd447" />} title="Cube Characters & Style" />

          <ToggleRow
            label="Auto-Change Cubes on Clear"
            subtitle="Cycles Cartoons, Fruits, Superheroes, Veggies & Gems"
            checked={settings.autoMorphCubes}
            onToggle={() => toggle('autoMorphCubes')}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            {Object.values(CUBE_PACKS).map((pack) => {
              const active = settings.cubePack === pack.id;
              const previewKeys = ['cyan', 'pink', 'orange', 'green'];
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => onUpdateSettings({ cubePack: pack.id })}
                  style={{
                    textAlign: 'left',
                    padding: '10px 11px',
                    borderRadius: '14px',
                    background: active
                      ? 'rgba(255, 212, 71, 0.14)'
                      : 'rgba(255, 255, 255, 0.05)',
                    border: active
                      ? '1.5px solid rgba(255, 212, 71, 0.85)'
                      : '1px solid rgba(255, 255, 255, 0.1)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontWeight: 700,
                        fontSize: '0.84rem',
                        color: '#ffffff',
                      }}
                    >
                      {pack.name}
                    </span>
                    {active && <Check size={14} color="#ffd447" />}
                  </div>
                  <div style={{ display: 'flex', gap: '5px' }}>
                    {previewKeys.map((k) => {
                      const pal = getColorPalette(settings.blockTheme, k);
                      return (
                        <div
                          key={k}
                          className="prism-tile"
                          style={{
                            ...buildTileStyleVars(pal),
                            width: '24px',
                            height: '24px',
                          }}
                        >
                          <CubeArtwork packId={pack.id} colorKey={k} />
                        </div>
                      );
                    })}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Block Color Palettes */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <SectionTitle icon={<Palette size={15} color="#ff96c9" />} title="Color Palette" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            {Object.values(BLOCK_THEMES).map((theme) => {
              const active = settings.blockTheme === theme.id;
              const swatchKeys = ['cyan', 'purple', 'pink', 'orange', 'yellow', 'green'];
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => onUpdateSettings({ blockTheme: theme.id })}
                  style={{
                    textAlign: 'left',
                    padding: '10px 12px',
                    borderRadius: '14px',
                    background: active
                      ? 'rgba(6, 214, 247, 0.14)'
                      : 'rgba(255, 255, 255, 0.05)',
                    border: active
                      ? '1.5px solid rgba(126, 243, 255, 0.8)'
                      : '1px solid rgba(255, 255, 255, 0.1)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontWeight: 700,
                        fontSize: '0.84rem',
                        color: '#ffffff',
                      }}
                    >
                      {theme.name}
                    </span>
                    {active && <Check size={14} color="#7ef3ff" />}
                  </div>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {swatchKeys.map((k) => (
                      <span
                        key={k}
                        style={{
                          width: '14px',
                          height: '14px',
                          borderRadius: '4px',
                          background: `linear-gradient(145deg, ${theme.colors[k].light}, ${theme.colors[k].main})`,
                          boxShadow: `0 0 6px ${theme.colors[k].glow}`,
                        }}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Background Themes */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <SectionTitle icon={<Sparkles size={15} color="#ffd447" />} title="Atmosphere" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            {Object.values(BACKGROUND_THEMES).map((bg) => {
              const active = settings.backgroundTheme === bg.id;
              return (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => onUpdateSettings({ backgroundTheme: bg.id })}
                  style={{
                    textAlign: 'left',
                    padding: '10px 12px',
                    borderRadius: '14px',
                    background: bg.gradient,
                    border: active
                      ? '1.5px solid rgba(126, 243, 255, 0.85)'
                      : '1px solid rgba(255, 255, 255, 0.14)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    minHeight: '46px',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 700,
                      fontSize: '0.84rem',
                      color: '#ffffff',
                    }}
                  >
                    {bg.name}
                  </span>
                  {active && <Check size={14} color="#7ef3ff" />}
                </button>
              );
            })}
          </div>
        </section>

        {/* Accessibility & Tactile Feedback */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <SectionTitle icon={<Eye size={15} color="#1ce888" />} title="Feel & Accessibility" />
          <ToggleRow
            label="Haptic Vibration"
            subtitle="Subtle mobile vibration on block drops & line clears"
            checked={settings.hapticsEnabled}
            onToggle={() => toggle('hapticsEnabled')}
          />
          <ToggleRow
            label="Reduced Motion"
            subtitle="Minimizes particles, shakes & spring bounce"
            checked={settings.reducedMotion}
            onToggle={() => toggle('reducedMotion')}
          />
        </section>

        {/* Reset Stats */}
        <div
          style={{
            paddingTop: '8px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Reset high score & lifetime statistics
          </span>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="btn-secondary-arcade"
              style={{
                padding: '7px 12px',
                fontSize: '0.78rem',
                color: '#ff96ad',
                borderColor: 'rgba(255, 75, 114, 0.3)',
              }}
            >
              <Trash2 size={14} />
              <span>Reset</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onResetStats();
                setConfirmReset(false);
              }}
              className="btn-secondary-arcade"
              style={{
                padding: '7px 12px',
                fontSize: '0.78rem',
                background: 'rgba(255, 75, 114, 0.25)',
                borderColor: '#ff4b72',
                color: '#ffffff',
              }}
            >
              Confirm Wipe
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function SectionTitle({ icon, title }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '7px',
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize: '0.78rem',
        letterSpacing: '0.12em',
        color: 'var(--text-secondary)',
        textTransform: 'uppercase',
      }}
    >
      {icon}
      <span>{title}</span>
    </div>
  );
}

function ToggleRow({ label, subtitle, checked, onToggle }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        padding: '10px 12px',
        borderRadius: '14px',
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
      }}
    >
      <div>
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '0.92rem',
            color: '#ffffff',
          }}
        >
          {label}
        </div>
        {subtitle && (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            {subtitle}
          </div>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onToggle}
        style={{
          width: '48px',
          height: '28px',
          borderRadius: '999px',
          padding: '3px',
          flexShrink: 0,
          background: checked
            ? 'linear-gradient(135deg, #06d6f7, #6366f1)'
            : 'rgba(255, 255, 255, 0.16)',
          transition: 'background 0.2s ease',
          display: 'flex',
          alignItems: 'center',
          justifyContent: checked ? 'flex-end' : 'flex-start',
        }}
      >
        <span
          style={{
            width: '22px',
            height: '22px',
            borderRadius: '50%',
            background: '#ffffff',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.35)',
          }}
        />
      </button>
    </div>
  );
}
