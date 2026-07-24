# LaForme

A MyFitnessPal-style calorie & fitness tracker built with **Expo (React Native + TypeScript)** and **Firebase**.

Features: email/password accounts, onboarding with a Mifflin-St Jeor calorie/macro plan, a four-meal food diary, Open Food Facts search + barcode scanning, custom foods & recents, MET-based exercise logging, water tracking, weight trend + calorie charts, streaks, and optional daily reminders.

## Setup (one time, ~5 min)

1. **Create a Firebase project** at [console.firebase.google.com](https://console.firebase.google.com) (free Spark plan):
   - **Build → Authentication → Get started → Email/Password → Enable.**
   - **Build → Firestore Database → Create database** (production mode, any region).
   - Firestore → **Rules** tab → paste the contents of [`firestore.rules`](firestore.rules) → Publish.
   - **Project settings (gear) → General → Your apps → Web app (`</>`) → Register.** Copy the config values.
2. **Configure the app:**
   ```sh
   cp .env.example .env   # then paste the Firebase config values into .env
   npm install
   ```

## Run

```sh
npx expo start
```

Scan the QR code with **Expo Go** (iOS/Android) or press `i` / `a` for a simulator/emulator.

> Android note: scheduled notifications don't fire inside Expo Go — use a development build (`npx expo run:android`) if you want reminders on Android. Everything else works in Expo Go.

## Tests

```sh
npm test          # goal engine, streaks, MET formula, food normalization
npx tsc --noEmit  # type check
```

## Architecture

- `src/app/` — Expo Router screens: `(auth)`, `(onboarding)`, `(tabs)` (Dashboard / Diary / Progress / More), plus `food/`, `exercise/`, `weight/`, `settings/` flows.
- `src/logic/` — pure, unit-tested domain logic (goals, streaks, METs).
- `src/api/openFoodFacts.ts` — food search + barcode lookup (no API key needed).
- `src/store/` — zustand stores bridging Firebase (auth/user doc, diary day, foods).
- `src/hooks/` — Firestore-backed live data (day summaries, history, weights).
- Firestore layout: `users/{uid}` (profile + goals) with subcollections `diary/{YYYY-MM-DD}`, `customFoods`, `recentFoods`, `weights/{YYYY-MM-DD}`.
