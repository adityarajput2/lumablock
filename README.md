# LUMABLOCK — Prism Puzzle Arcade

A complete, responsive 8×8 block puzzle game built with React, Vite, HTML5 Canvas, Framer Motion, Web Audio API, PWA (`vite-plugin-pwa`), and Capacitor Android.

## Play & Install as a Mobile App

### 1. Instant Mobile App (PWA — Offline Ready)
Open the deployed app URL in Chrome (Android) or Safari (iOS) and tap **Install App** / **Add to Home Screen** to launch full-screen with an app icon and offline support.

### 2. Native Android APK (Capacitor)
The native Android project is already generated and synced inside [`android/`](./android).

To build an `.apk` locally with Android Studio / JDK 17+:

```bash
npm install
npm run cap:sync
npx cap open android
```

In Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)** (or run `./gradlew assembleDebug` inside `android/`).

## Features

- **8×8 Puzzle Grid**: Smooth mouse & touch drag-and-drop with ghost placement preview (green valid / red invalid), line-clear anticipation highlights, automatic horizontal/vertical/simultaneous line clearing, and game-over detection.
- **Dynamic 3D Cubes**: Chamfered 3D prism blocks that evolve across character packs (**Classic Gems**, **Cute Cartoons**, **Juicy Fruits**, **Superheroes**, **Fresh Veggies**) and 8 aesthetic color palettes after every clear.
- **Arcade Celebration Effects**: Outlined arcade combo banners (`Amazing!`, `Hurray!`, `Unbelievable!`, `Congratulations!`), starburst combo aura rings, shockwave pulses, and on-demand HTML5 Canvas mini-cube & star particle bursts.
- **Synthesized Web Audio & Ambient Music**: Zero external audio files — procedural Web Audio SFX and ambient synth music with independent volume toggles.
- **Persistence & Accessibility**: Auto-save and session restoration, lifetime statistics, haptic vibration toggle on supported mobile devices, and Reduced Motion support.

## Scripts

- `npm run dev` — Start Vite development server
- `npm run build` — Build production web & PWA bundle to `dist/`
- `npm run cap:sync` — Build `dist/` and sync web assets to Capacitor `android/`
- `npm run lint` — Run `oxlint`
