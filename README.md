# LUMABLOCK — Prism Puzzle Arcade

A complete, responsive 8×8 block puzzle game built with React, Vite, HTML5 Canvas, Framer Motion, Web Audio API, and `localStorage`.

## Features

- **8×8 Puzzle Grid**: Smooth mouse & touch drag-and-drop with ghost placement preview (green valid / red invalid), line-clear anticipation highlights, automatic horizontal/vertical/simultaneous line clearing, and accurate game-over detection.
- **Dynamic 3D Cubes**: Chamfered 3D prism blocks that evolve across character packs (**Classic Gems**, **Cute Cartoons**, **Juicy Fruits**, **Superheroes**, **Fresh Veggies**) and 8 aesthetic color palettes after every clear.
- **Arcade Celebration Effects**: Outlined arcade combo banners (`Amazing!`, `Hurray!`, `Unbelievable!`, `Congratulations!`), starburst combo aura rings, shockwave pulses, and on-demand HTML5 Canvas mini-cube & star particle bursts.
- **Synthesized Web Audio & Ambient Music**: Zero external audio files — procedural Web Audio SFX (`pickup`, `place`, `invalid`, `clear`, `combo`, `new record`, `game over`) and ambient synth music with independent volume toggles.
- **Persistence & Accessibility**: Auto-save and session restoration, lifetime statistics, haptic vibration toggle on supported mobile devices, and Reduced Motion support.

## Run Locally

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start Vite development server
- `npm run build` — Build production bundle to `dist/`
- `npm run lint` — Run `oxlint`
