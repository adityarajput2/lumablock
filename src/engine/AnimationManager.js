// Centralized Animation Timings, Spring Presets, Screen Shake & Arcade Celebration Generators

export const ANIMATION_TIMINGS = {
  LINE_CLEAR_MS: 380,
  INVALID_SHAKE_MS: 360,
  SCREEN_SHAKE_MS: 300,
  POPUP_LIFETIME_MS: 1150,
  COMBO_BANNER_MS: 1650,
  CUBE_MORPH_WAVE_MS: 650,
};

export const SPRING_PRESETS = {
  trayEnter: { type: 'spring', stiffness: 420, damping: 26, mass: 0.75 },
  cellPlace: { type: 'spring', stiffness: 580, damping: 22, mass: 0.65 },
  modalPop: { type: 'spring', stiffness: 360, damping: 28 },
  screenFade: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
};

const CLEAR_WORDS = [
  'Amazing!',
  'Hurray!',
  'Brilliant!',
  'Awesome!',
];

const MEGA_WORDS = [
  'Unbelievable!',
  'Congratulations!',
  'Spectacular!',
  'Fantastic!',
];

export function createFloatingPopup({
  id,
  text,
  subtext = null,
  xPercent,
  yPercent,
  variant = 'score',
}) {
  return {
    id: id || `pop_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    text,
    subtext,
    xPercent,
    yPercent,
    variant, // 'score' | 'bonus' | 'record'
    createdAt: Date.now(),
  };
}

export function getComboBannerTitle({
  combo,
  linesCleared,
  perfectClear,
  pointsEarned,
  cubeColorKey = 'purple',
}) {
  if (perfectClear) {
    return {
      kicker: 'CONGRATULATIONS!',
      headline: 'Unbelievable!',
      scoreLabel: `+${pointsEarned}`,
      comboNumber: combo >= 2 ? combo : null,
      styleVariant: 'orange',
      showSpinCube: true,
      cubeColorKey,
      isSpecialCombo: true,
    };
  }

  if (combo >= 2 && linesCleared >= 2) {
    return {
      kicker: 'HURRAY! • CONGRATS!',
      headline: MEGA_WORDS[(combo + linesCleared) % MEGA_WORDS.length],
      scoreLabel: `+${pointsEarned}`,
      comboNumber: combo,
      styleVariant: 'orange',
      showSpinCube: true,
      cubeColorKey,
      isSpecialCombo: true,
    };
  }

  if (combo >= 2) {
    const headline =
      combo === 2
        ? 'Hurray!'
        : combo === 3
        ? 'Amazing!'
        : combo === 4
        ? 'Congratulations!'
        : MEGA_WORDS[(combo - 2) % MEGA_WORDS.length];

    return {
      kicker: combo >= 3 ? 'CONGRATULATIONS!' : 'HURRAY!',
      headline,
      scoreLabel: `+${pointsEarned}`,
      comboNumber: combo,
      styleVariant: combo >= 4 ? 'orange' : 'blue',
      showSpinCube: combo >= 3,
      cubeColorKey,
      isSpecialCombo: true,
    };
  }

  if (linesCleared >= 3) {
    return {
      kicker: 'CONGRATULATIONS!',
      headline: 'Unbelievable!',
      scoreLabel: `+${pointsEarned}`,
      comboNumber: null,
      styleVariant: 'orange',
      showSpinCube: true,
      cubeColorKey,
      isSpecialCombo: true,
    };
  }

  if (linesCleared === 2) {
    return {
      kicker: 'HURRAY!',
      headline: 'Amazing!',
      scoreLabel: `+${pointsEarned}`,
      comboNumber: null,
      styleVariant: 'blue',
      showSpinCube: false,
      cubeColorKey,
      isSpecialCombo: true,
    };
  }

  return {
    kicker: null,
    headline: CLEAR_WORDS[Math.floor(Math.random() * CLEAR_WORDS.length)],
    scoreLabel: `+${pointsEarned}`,
    comboNumber: null,
    styleVariant: 'blue',
    showSpinCube: false,
    cubeColorKey,
    isSpecialCombo: false,
  };
}

export function getShakeIntensity(linesCleared, combo) {
  if (linesCleared <= 0) return 0;
  return Math.min(14, 3 + linesCleared * 2.2 + Math.max(0, combo - 1) * 1.8);
}
