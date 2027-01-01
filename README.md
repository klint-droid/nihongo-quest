# Nihongo Quest

A gamified Japanese language learning mobile application built with **React Native**, **Expo (SDK 58)**, **TypeScript**, and **Expo Router**.

Learn Hiragana, Katakana, vocabulary, grammar, and everyday spoken Japanese through bite-sized lessons, daily streaks, writing practice, and pronunciation feedback.

> Target platform: **Android first**, with iOS compatibility maintained.

## Download (Android)

Grab the latest Android APK from **[GitHub Releases](../../releases)** and install it on your device (`arm64-v8a`). Allow **"Install from unknown apps"** if prompted by Android.

## Features

- **Welcome & Onboarding** — 4-step introduction with customizable local daily study reminders (`expo-notifications`).
- **Home Dashboard** — Personalized greeting, daily streak tracker, XP progress, tap-to-adjust daily goal card, and live weekly activity chart.
- **Guided Learning Path** — Connected unit and lesson nodes with sequential unlocking, audio playback, exercises, and completion results.
- **Practice Modes** — Vocabulary flashcards with spaced review, kana handwriting canvas (`@shopify/react-native-skia` with a lightweight fallback), and N5 grammar guides.
- **Speaking Studio** — Native Japanese voice playback (`expo-speech`), microphone recording (`expo-audio`), and AI pronunciation feedback.
- **Profile & Achievements** — Learning statistics, achievement badges, weekly history, profile editing, and study reminder settings.
- **Authentication** — Email/password JWT authentication and **native Google Sign-In** (`@react-native-google-signin/google-signin`), backed by **Expo SecureStore**.
- **Offline Support** — Local **Expo SQLite** storage for preferences, cached content, and queued progress sync operations.

## Tech Stack

- **Framework:** React Native 0.88 + Expo SDK 58 + Expo Router
- **Language:** TypeScript (strict mode)
- **State & Networking:** Zustand, TanStack Query, Axios
- **Forms & Validation:** React Hook Form + Zod
- **UI & Animation:** React Native Reanimated, Nunito typography, Expo Haptics
- **Audio & Graphics:** `expo-audio`, `expo-speech`, `@shopify/react-native-skia`
- **Storage & Auth:** `expo-sqlite`, `expo-secure-store`, `@react-native-google-signin/google-signin`
- **Backend:** Java Spring Boot, Spring Security (JWT), Flyway, MySQL (separate repository: [`nihongo-quest-backend`](https://github.com/klint-droid/nihongo-quest-backend))

## Project Structure

```text
nihongo-quest/
├── .github/workflows/        # Automated Android APK build & GitHub Release workflow
├── assets/                   # App icons, splash screen, and visual assets
├── src/
│   ├── app/                  # Expo Router screens and layouts
│   │   ├── (auth)/           # Welcome, onboarding, login, and register
│   │   ├── (tabs)/           # Home, Learn, Practice, Speaking, Profile
│   │   ├── auth/callback.tsx # OAuth deep-link fallback route
│   │   ├── lesson/           # Lesson details, exercise runner, results
│   │   ├── vocabulary/       # Vocabulary flashcards
│   │   ├── writing.tsx       # Kana handwriting canvas
│   │   ├── grammar.tsx       # Grammar lessons
│   │   ├── listening.tsx     # Listening practice
│   │   ├── achievements.tsx  # Achievements & badges
│   │   ├── notifications.tsx # Reminders & notifications
│   │   └── settings.tsx      # Audio, reminders, and account settings
│   ├── components/           # Shared UI primitives, bottom tab bar, onboarding components
│   ├── features/             # Modular feature folders (auth, learning, writing, vocabulary, grammar, speaking, gamification, progress, profile)
│   ├── hooks/                # Theme, audio playback, recording, Google Sign-In
│   ├── services/             # API client, notifications, SQLite & SecureStore storage
│   ├── stores/               # Zustand stores
│   ├── types/                # TypeScript domain models
│   ├── constants/            # Design tokens and app configuration
│   └── utils/                # Formatting, haptics, and safe error helpers
├── app.json                  # Base Expo app configuration
├── app.config.js             # Dynamic config (arm64-v8a on dev/preview, all ABIs on prod)
├── eas.json                  # EAS Build & EAS Update profiles
└── package.json
```

## Local Development

### Prerequisites

- Node.js 20+ (tested on Node 22)
- npm 10+
- Expo Go (for basic UI work) or an EAS **development build** (for native Google Sign-In & Skia)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your own values (never commit `.env`):

```bash
cp .env.example .env
```

Required variables:

| Variable | Description |
|---|---|
| `EXPO_PUBLIC_API_BASE_URL` | Base URL of your API (including `/api/v1`) |
| `EXPO_PUBLIC_APP_ENV` | `development`, `staging`, or `production` |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Google Cloud Web OAuth Client ID |

### 3. Run the app

```bash
# Start Metro (Expo Go)
npx expo start -c

# Start Metro for your installed Development Build
npx expo start --dev-client

# TypeScript strict check
npx tsc --noEmit
```

## Builds & Updates

- **Fast OTA updates (JS/UI only):**
  ```bash
  npx eas-cli update --branch preview --environment preview --platform android --message "Describe change"
  ```
- **Automated Android APK + GitHub Release:**
  Push a version tag (`git tag v1.0.0 && git push origin v1.0.0`). The workflow in `.github/workflows/android-apk.yml` builds an `arm64-v8a` release APK and attaches it to the release.
- **EAS Build profiles (`eas.json`):**
  - `development` — custom dev client APK (`arm64-v8a`)
  - `preview` — internal test APK (`arm64-v8a`)
  - `production` — Google Play App Bundle (`.aab`, all architectures)

## Security Notes

- Never commit `.env`, `credentials.json`, `credentials/`, `*.jks`, or `*.apk` files.
- API errors are sanitized before display so users only see safe, friendly messages (e.g., connection prompts) instead of server internals or stack traces.
