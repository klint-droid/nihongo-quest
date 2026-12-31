# Nihongo Quest

A playful, gamified Japanese language learning mobile application built with **React Native**, **Expo (SDK 58)**, **TypeScript**, and **Expo Router**.

> Target platform: **Android first**, with iOS compatibility maintained.

## Getting Started

### Prerequisites

- Node.js 20+ (tested on v22)
- npm 10+
- Android Studio with an Android Virtual Device (AVD) or a physical Android device with Expo Go / development build

### Installation

```bash
cd nihongo-quest
npm install
```

### Startup Commands

```bash
# Start Metro bundler
npm start

# Launch on Android emulator / connected device
npm run android

# Launch on iOS simulator (macOS)
npm run ios

# TypeScript strict check
npx tsc --noEmit
```

> **Note on React Native Skia (`@shopify/react-native-skia`)**: The handwriting canvas uses Skia's native renderer on Android/iOS and displays a lightweight preview notice on web.

## Project Structure

This project uses the Expo SDK 58 convention with Expo Router routes in `src/app/` (path alias `@/*` maps to `./src/*`).

```text
nihongo-quest/
├── assets/                   # Images, icons, splash assets
├── src/
│   ├── app/                  # Expo Router screens and layouts
│   │   ├── (tabs)/           # 5 primary bottom tabs (Home, Learn, Practice, Speaking, Profile)
│   │   ├── (auth)/           # Login, Register, Onboarding
│   │   ├── lesson/           # Lesson details, interactive exercise runner, results
│   │   ├── writing/          # Interactive Skia kana handwriting practice
│   │   ├── vocabulary/       # Vocabulary flashcards
│   │   ├── grammar/          # Bite-sized N5 grammar lessons
│   │   ├── listening/        # Listening comprehension exercises
│   │   ├── achievements.tsx  # User achievements & badge progress
│   │   └── settings.tsx      # Display, audio, offline, and API configuration
│   ├── components/
│   │   ├── ui/               # Reusable design system (Button, Card, Input, ProgressBar, Badge, MochiMascot, etc.)
│   │   └── feedback/         # AnswerBanner feedback sheet for exercises
│   ├── features/             # 9 modular feature folders (auth, learning, writing, vocabulary, grammar, speaking, gamification, progress, profile)
│   ├── services/
│   │   ├── api/              # Environment-aware Axios client + Spring Boot service interfaces
│   │   ├── storage/          # Expo SecureStore (JWT tokens) + Expo SQLite (offline schema & sync queue)
│   │   └── mock/             # Clearly separated demo repositories for UI development
│   ├── stores/               # Zustand client-side stores
│   ├── hooks/                # Reusable hooks (theme, Expo Audio playback)
│   ├── types/                # Strict TypeScript domain models
│   ├── constants/            # Design system tokens & environment config
│   └── utils/                # Formatting and error helpers
├── app.json
├── package.json
└── tsconfig.json
```

## Backend Integration Readiness

- `src/services/api/config.ts` resolves environment-specific base URLs via `EXPO_PUBLIC_APP_ENV` and `EXPO_PUBLIC_API_BASE_URL` (defaulting to `http://10.0.2.2:8080/api/v1` for the Android emulator).
- `src/services/api/client.ts` configures Axios with bearer JWT injection from **Expo SecureStore** and normalized error handling.
- `src/services/api/contracts.ts` defines TypeScript interfaces matching the future **Spring Boot + Spring Security + JWT + JPA + MySQL** backend.
- Sample UI data lives strictly in `src/services/mock/` and can be replaced per-repository without refactoring screen components.

## Offline Architecture

`src/services/storage/database.ts` and `src/services/storage/offlineRepository.ts` initialize **Expo SQLite** tables for:

- `downloaded_lessons`
- `offline_vocabulary`
- `local_lesson_progress`
- `pending_sync_operations`
