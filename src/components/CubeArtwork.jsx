import React from 'react';

/**
 * Custom crisp SVG artwork rendered on top of 3D beveled cubes
 * for Cartoon, Fruit, Superhero, and Vegetable cube packs.
 */
export const CubeArtwork = React.memo(function CubeArtwork({ packId, colorKey }) {
  if (!packId || packId === 'gems') return null;

  return (
    <svg
      viewBox="0 0 64 64"
      width="58%"
      height="58%"
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 2,
        pointerEvents: 'none',
      }}
    >
      {packId === 'cartoons' && renderCartoon(colorKey)}
      {packId === 'fruits' && renderFruit(colorKey)}
      {packId === 'superheroes' && renderSuperhero(colorKey)}
      {packId === 'vegetables' && renderVegetable(colorKey)}
    </svg>
  );
});

function renderCartoon(colorKey) {
  switch (colorKey) {
    case 'cyan':
      // Cheerful winking kawaii face with rosy cheeks
      return (
        <g>
          <ellipse cx="20" cy="36" rx="5.5" ry="3.5" fill="#ff7eb6" opacity="0.75" />
          <ellipse cx="44" cy="36" rx="5.5" ry="3.5" fill="#ff7eb6" opacity="0.75" />
          <circle cx="22" cy="26" r="4.5" fill="#131936" />
          <circle cx="20.8" cy="24.5" r="1.6" fill="#ffffff" />
          <path d="M37 26 Q42 21 47 26" stroke="#131936" strokeWidth="3.8" strokeLinecap="round" fill="none" />
          <path d="M23 37 Q32 46 41 37" stroke="#131936" strokeWidth="3.8" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'purple':
      // Cool boss block with sunglasses & golden crown
      return (
        <g>
          <path d="M20 17 L24 9 L32 14 L40 9 L44 17 Z" fill="#ffd447" stroke="#1b1438" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="12" y="23" width="17" height="11" rx="3.5" fill="#131936" />
          <rect x="35" y="23" width="17" height="11" rx="3.5" fill="#131936" />
          <rect x="29" y="26" width="6" height="3.2" fill="#131936" />
          <line x1="15" y1="26" x2="22" y2="26" stroke="#8cf6ff" strokeWidth="2" strokeLinecap="round" />
          <line x1="38" y1="26" x2="45" y2="26" stroke="#8cf6ff" strokeWidth="2" strokeLinecap="round" />
          <path d="M25 43 Q33 47 41 41" stroke="#131936" strokeWidth="3.6" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'pink':
      // Star-struck excited cartoon face
      return (
        <g>
          <ellipse cx="17" cy="39" rx="5" ry="3" fill="#ffe0ea" opacity="0.7" />
          <ellipse cx="47" cy="39" rx="5" ry="3" fill="#ffe0ea" opacity="0.7" />
          <path d="M22 18 L24 24 L30 24 L25 28 L27 33 L22 30 L17 33 L19 28 L14 24 L20 24 Z" fill="#fff3a8" stroke="#2c0b23" strokeWidth="1.8" />
          <path d="M42 18 L44 24 L50 24 L45 28 L47 33 L42 30 L37 33 L39 28 L34 24 L40 24 Z" fill="#fff3a8" stroke="#2c0b23" strokeWidth="1.8" />
          <path d="M24 39 Q32 49 40 39 Z" fill="#2c0b23" />
          <path d="M28 43 Q32 46 36 43" stroke="#ff7eb6" strokeWidth="3" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'orange':
      // Playful cheeky tongue-out grin
      return (
        <g>
          <circle cx="22" cy="25" r="5.2" fill="#ffffff" stroke="#261306" strokeWidth="2.2" />
          <circle cx="42" cy="25" r="5.2" fill="#ffffff" stroke="#261306" strokeWidth="2.2" />
          <circle cx="23" cy="25" r="2.6" fill="#261306" />
          <circle cx="41" cy="25" r="2.6" fill="#261306" />
          <path d="M20 36 Q32 40 44 36" stroke="#261306" strokeWidth="3.6" strokeLinecap="round" fill="none" />
          <path d="M28 38 L28 46 A4 4 0 0 0 36 46 L36 38 Z" fill="#ff4d79" stroke="#261306" strokeWidth="2" />
        </g>
      );
    case 'yellow':
      // Big beaming cartoon smile
      return (
        <g>
          <circle cx="21" cy="24" r="5.6" fill="#ffffff" stroke="#2b1e00" strokeWidth="2.2" />
          <circle cx="43" cy="24" r="5.6" fill="#ffffff" stroke="#2b1e00" strokeWidth="2.2" />
          <circle cx="22" cy="24" r="2.8" fill="#2b1e00" />
          <circle cx="42" cy="24" r="2.8" fill="#2b1e00" />
          <path d="M19 36 Q32 50 45 36 Z" fill="#2b1e00" />
          <path d="M23 37 L41 37" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    default:
      // Chill green sprout buddy
      return (
        <g>
          <path d="M32 16 Q32 8 24 8 Q26 15 32 16 Z" fill="#d9ffe8" stroke="#063d21" strokeWidth="1.8" />
          <path d="M32 16 Q34 8 41 10 Q38 16 32 16 Z" fill="#88ffc2" stroke="#063d21" strokeWidth="1.8" />
          <path d="M17 29 Q22 23 27 29" stroke="#063d21" strokeWidth="3.8" strokeLinecap="round" fill="none" />
          <path d="M37 29 Q42 23 47 29" stroke="#063d21" strokeWidth="3.8" strokeLinecap="round" fill="none" />
          <path d="M25 39 Q32 45 39 39" stroke="#063d21" strokeWidth="3.6" strokeLinecap="round" fill="none" />
        </g>
      );
  }
}

function renderFruit(colorKey) {
  switch (colorKey) {
    case 'cyan':
      // Glossy Blueberries
      return (
        <g>
          <path d="M28 16 Q34 9 43 13 Q37 21 28 16 Z" fill="#34d399" stroke="#064e3b" strokeWidth="2" />
          <circle cx="25" cy="36" r="13" fill="#2563eb" stroke="#1e1b4b" strokeWidth="2.5" />
          <circle cx="40" cy="33" r="12" fill="#3b82f6" stroke="#1e1b4b" strokeWidth="2.5" />
          <circle cx="21" cy="31" r="3.5" fill="#93c5fd" opacity="0.85" />
          <circle cx="36" cy="28" r="3.2" fill="#bfdbfe" opacity="0.85" />
          <path d="M38 22 L40 19 L43 22" stroke="#1e1b4b" strokeWidth="2" fill="none" />
        </g>
      );
    case 'purple':
      // Juicy Grapes Bunch
      return (
        <g>
          <path d="M32 11 L32 19" stroke="#451a03" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M32 15 Q42 10 46 17 Q38 21 32 15 Z" fill="#4ade80" stroke="#064e3b" strokeWidth="1.8" />
          <circle cx="24" cy="27" r="7" fill="#a855f7" stroke="#2e1065" strokeWidth="2.2" />
          <circle cx="33" cy="26" r="7" fill="#c084fc" stroke="#2e1065" strokeWidth="2.2" />
          <circle cx="41" cy="28" r="7" fill="#9333ea" stroke="#2e1065" strokeWidth="2.2" />
          <circle cx="28" cy="37" r="7" fill="#c084fc" stroke="#2e1065" strokeWidth="2.2" />
          <circle cx="37" cy="38" r="7" fill="#a855f7" stroke="#2e1065" strokeWidth="2.2" />
          <circle cx="32" cy="47" r="6.8" fill="#9333ea" stroke="#2e1065" strokeWidth="2.2" />
        </g>
      );
    case 'pink':
      // Sweet Strawberry
      return (
        <g>
          <path d="M21 19 Q32 24 43 19 Q41 13 32 16 Q23 13 21 19 Z" fill="#22c55e" stroke="#064e3b" strokeWidth="2.2" />
          <path d="M18 24 C17 38 25 51 32 52 C39 51 47 38 46 24 C45 19 19 19 18 24 Z" fill="#ff2e63" stroke="#4c0519" strokeWidth="2.5" />
          <circle cx="26" cy="29" r="1.7" fill="#fde047" />
          <circle cx="34" cy="28" r="1.7" fill="#fde047" />
          <circle cx="39" cy="34" r="1.7" fill="#fde047" />
          <circle cx="24" cy="37" r="1.7" fill="#fde047" />
          <circle cx="32" cy="38" r="1.7" fill="#fde047" />
          <circle cx="32" cy="45" r="1.7" fill="#fde047" />
        </g>
      );
    case 'orange':
      // Bright Orange with Leaf
      return (
        <g>
          <path d="M32 16 Q40 9 47 14 Q40 21 32 16 Z" fill="#22c55e" stroke="#064e3b" strokeWidth="2" />
          <circle cx="32" cy="35" r="17" fill="#ff7b00" stroke="#431407" strokeWidth="2.5" />
          <path d="M22 27 A12 12 0 0 1 34 22" stroke="#ffd8a8" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <circle cx="32" cy="18" r="2.2" fill="#431407" />
        </g>
      );
    case 'yellow':
      // Sunny Pineapple
      return (
        <g>
          <path d="M32 8 L27 20 L21 13 L25 23 L39 23 L43 13 L37 20 Z" fill="#22c55e" stroke="#064e3b" strokeWidth="2" strokeLinejoin="round" />
          <rect x="20" y="21" width="24" height="30" rx="11" fill="#facc15" stroke="#422006" strokeWidth="2.5" />
          <path d="M22 28 L42 42 M22 39 L36 49 M28 23 L42 33" stroke="#ca8a04" strokeWidth="2" />
          <path d="M42 28 L22 42 M42 39 L28 49 M36 23 L22 33" stroke="#ca8a04" strokeWidth="2" />
        </g>
      );
    default:
      // Juicy Watermelon Slice
      return (
        <g>
          <path d="M12 24 A22 22 0 0 0 52 24 Z" fill="#16a34a" stroke="#052e16" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M16 24 A18 18 0 0 0 48 24 Z" fill="#ef4444" stroke="#f0fdf4" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="25" cy="30" r="1.8" fill="#1c1917" />
          <circle cx="32" cy="34" r="1.8" fill="#1c1917" />
          <circle cx="39" cy="30" r="1.8" fill="#1c1917" />
        </g>
      );
  }
}

function renderSuperhero(colorKey) {
  switch (colorKey) {
    case 'cyan':
      // Lightning Volt Hero Crest
      return (
        <g>
          <circle cx="32" cy="32" r="20" fill="#0f172a" stroke="#e0f2fe" strokeWidth="2.6" />
          <path d="M35 14 L20 34 L31 34 L27 50 L44 29 L33 29 Z" fill="#ffd447" stroke="#ffffff" strokeWidth="1.6" strokeLinejoin="round" />
        </g>
      );
    case 'purple':
      // Cosmic Star Shield Hero
      return (
        <g>
          <path d="M15 17 L32 11 L49 17 L47 36 C46 46 32 53 32 53 C32 53 18 46 17 36 Z" fill="#312e81" stroke="#e9d5ff" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M32 20 L35 28 L44 28 L37 33 L39 42 L32 37 L25 42 L27 33 L20 28 L29 28 Z" fill="#ffd447" />
        </g>
      );
    case 'pink':
      // Heroic Masked Visor & Power Star
      return (
        <g>
          <path d="M11 26 Q22 18 32 25 Q42 18 53 26 L50 39 Q40 42 32 35 Q24 42 14 39 Z" fill="#1e1b4b" stroke="#fff1f2" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M17 29 L27 31 L20 35 Z" fill="#ffffff" />
          <path d="M47 29 L37 31 L44 35 Z" fill="#ffffff" />
          <path d="M32 41 L34 46 L39 46 L35 49 L36 54 L32 51 L28 54 L29 49 L25 46 L30 46 Z" fill="#ffd447" />
        </g>
      );
    case 'orange':
      // Blaze Flame Hero Emblem
      return (
        <g>
          <circle cx="32" cy="32" r="20" fill="#270e04" stroke="#ffedd5" strokeWidth="2.6" />
          <path d="M33 13 C39 22 44 26 44 35 C44 43 38 49 32 49 C25 49 20 43 20 35 C20 29 24 24 27 21 C27 26 30 28 32 26 C31 21 31 17 33 13 Z" fill="#ff7b29" stroke="#fde047" strokeWidth="2" />
          <path d="M32 31 C35 35 36 39 32 44 C28 41 28 36 32 31 Z" fill="#fff3b0" />
        </g>
      );
    case 'yellow':
      // Winged Solar Emblem
      return (
        <g>
          <path d="M10 26 L24 29 L20 38 L13 36 Z" fill="#ffffff" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round" />
          <path d="M54 26 L40 29 L44 38 L51 36 Z" fill="#ffffff" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="33" r="13" fill="#0f172a" stroke="#ffffff" strokeWidth="2.4" />
          <path d="M32 23 L35 30 L42 30 L36 35 L38 42 L32 38 L26 42 L28 35 L22 30 L29 30 Z" fill="#ffd447" />
        </g>
      );
    default:
      // Emerald Power Lantern Ring Crest
      return (
        <g>
          <circle cx="32" cy="32" r="20" fill="#052e16" stroke="#d1fae5" strokeWidth="2.6" />
          <rect x="20" y="19" width="24" height="5" rx="2" fill="#88ffc2" />
          <rect x="20" y="40" width="24" height="5" rx="2" fill="#88ffc2" />
          <circle cx="32" cy="32" r="8.5" fill="none" stroke="#ffffff" strokeWidth="4" />
        </g>
      );
  }
}

function renderVegetable(colorKey) {
  switch (colorKey) {
    case 'cyan':
      // Cute Fresh Turnip / Radish
      return (
        <g>
          <path d="M27 21 Q22 10 29 12 Q32 8 35 12 Q42 10 37 21 Z" fill="#22c55e" stroke="#064e3b" strokeWidth="2" />
          <path d="M19 30 C19 20 45 20 45 30 C45 41 35 47 32 53 C29 47 19 41 19 30 Z" fill="#f8fafc" stroke="#3b0764" strokeWidth="2.4" />
          <path d="M20 28 C23 22 41 22 44 28 C41 33 23 33 20 28 Z" fill="#e879f9" opacity="0.85" />
        </g>
      );
    case 'purple':
      // Glossy Purple Eggplant
      return (
        <g>
          <path d="M29 13 C31 9 35 9 36 14 L34 19 L30 19 Z" fill="#16a34a" stroke="#052e16" strokeWidth="2" />
          <path d="M24 20 Q32 25 40 20 Q39 15 32 16 Q25 15 24 20 Z" fill="#22c55e" stroke="#052e16" strokeWidth="2" />
          <path d="M24 21 C20 28 19 44 27 50 C34 55 44 48 43 35 C42 26 39 21 32 21 Z" fill="#7e22ce" stroke="#2e1065" strokeWidth="2.5" />
          <path d="M26 28 Q24 36 27 42" stroke="#d8b4fe" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'pink':
      // Plump Red Tomato
      return (
        <g>
          <circle cx="32" cy="35" r="16" fill="#ef4444" stroke="#450a0a" strokeWidth="2.5" />
          <path d="M22 22 L32 25 L42 22 L36 19 L39 14 L32 18 L25 14 L28 19 Z" fill="#22c55e" stroke="#052e16" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M21 31 A11 11 0 0 1 28 24" stroke="#fecaca" strokeWidth="3" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'orange':
      // Crisp Crunchy Carrot
      return (
        <g>
          <path d="M38 14 L46 10 M41 18 L51 15 M42 22 L50 23" stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M35 17 C41 21 43 27 38 33 L21 49 C17 52 13 48 16 44 L29 22 C31 18 33 16 35 17 Z" fill="#fb923c" stroke="#431407" strokeWidth="2.4" />
          <line x1="29" y1="27" x2="34" y2="31" stroke="#c2410c" strokeWidth="2" strokeLinecap="round" />
          <line x1="23" y1="35" x2="27" y2="39" stroke="#c2410c" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'yellow':
      // Golden Sweet Corn
      return (
        <g>
          <rect x="24" y="12" width="16" height="34" rx="8" fill="#facc15" stroke="#422006" strokeWidth="2.4" />
          <line x1="25" y1="20" x2="39" y2="20" stroke="#ca8a04" strokeWidth="1.8" />
          <line x1="24" y1="27" x2="40" y2="27" stroke="#ca8a04" strokeWidth="1.8" />
          <line x1="25" y1="34" x2="39" y2="34" stroke="#ca8a04" strokeWidth="1.8" />
          <line x1="32" y1="13" x2="32" y2="40" stroke="#ca8a04" strokeWidth="1.8" />
          <path d="M21 27 Q19 46 32 51 Q28 38 21 27 Z" fill="#22c55e" stroke="#052e16" strokeWidth="2" strokeLinejoin="round" />
          <path d="M43 27 Q45 46 32 51 Q36 38 43 27 Z" fill="#4ade80" stroke="#052e16" strokeWidth="2" strokeLinejoin="round" />
        </g>
      );
    default:
      // Fluffy Green Broccoli
      return (
        <g>
          <path d="M27 35 L25 51 L39 51 L37 35 Z" fill="#86efac" stroke="#052e16" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="22" cy="27" r="9" fill="#16a34a" stroke="#052e16" strokeWidth="2.2" />
          <circle cx="42" cy="27" r="9" fill="#16a34a" stroke="#052e16" strokeWidth="2.2" />
          <circle cx="32" cy="20" r="10.5" fill="#22c55e" stroke="#052e16" strokeWidth="2.2" />
          <circle cx="31" cy="29" r="8" fill="#22c55e" />
        </g>
      );
  }
}
