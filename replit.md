# ABG Analyzer

## Overview

ABG Analyzer is a cross-platform clinical mobile application for evaluating arterial blood gas (ABG) values. It helps healthcare professionals quickly analyze ABG results to determine primary acid-base disorders (acidosis vs alkalosis), disorder type (respiratory vs metabolic), compensation status, mixed disorder detection, and provides clinical interpretation guidance.

The application runs on iOS, Android, and Web using Expo and React Native, with a separate React + Vite web implementation for browser-based usage.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Mobile (React Native + Expo)**
- Entry point: `client/index.js` registers the main App component
- Navigation: Stack-only navigation via `@react-navigation/native-stack` (no tab navigation)
- Screen flow: Calculator → Results → Reference/Settings/History/Education (modals)
- State management: React Query for server state, local React state for forms
- Styling: StyleSheet API with theme constants in `client/constants/theme.ts`
- Animations: React Native Reanimated for gesture-based animations
- Keyboard handling: `react-native-keyboard-controller` for smooth keyboard interactions

**Web (React + Vite)**
- Separate implementation in `client/src/` directory
- Entry point: `client/src/main.tsx` with React Router for navigation
- CSS Modules for component styling with shared design tokens in `client/src/styles/index.css`
- Same feature set as mobile but using web-native patterns

**Shared Logic**
- ABG analysis algorithm in `client/lib/abg-analyzer.ts` (mobile) and `client/src/lib/abgAnalyzer.ts` (web)
- Calculates primary disorders, compensation status, anion gap, delta ratio
- Validates input ranges and provides clinical interpretations

### Backend Architecture

**Express Server**
- Located in `server/` directory
- Minimal API server with CORS handling for Replit domains
- Routes registered in `server/routes.ts`
- Currently serves as infrastructure for potential future API features

**Database Schema (Drizzle ORM)**
- Schema defined in `shared/schema.ts`
- PostgreSQL database configured via `drizzle.config.ts`
- Basic users table with id, username, password fields
- In-memory storage implementation available in `server/storage.ts`

### Data Storage

**Client-Side Persistence**
- AsyncStorage (mobile) / localStorage (web) for:
  - Analysis history (up to 50 entries)
  - Learner mode preference
- No authentication required - single-user clinical utility tool

### Design System

**Theme Structure**
- Light/dark mode support with automatic system detection
- Color tokens: primary (blue), secondary (teal), success, warning, error
- Spacing scale: xs (4px) through 4xl (40px)
- Typography: system fonts with monospace for numeric values
- Border radius: xs (8px) through lg (24px)

## External Dependencies

**Core Framework**
- Expo SDK 54 with New Architecture enabled
- React 19.1 / React Native 0.81.5
- React Navigation 7.x for mobile navigation
- React Router 7.x for web routing

**UI/UX Libraries**
- react-native-reanimated: Gesture animations
- react-native-gesture-handler: Touch handling
- react-native-keyboard-controller: Keyboard management
- expo-haptics: Haptic feedback on mobile
- expo-clipboard: Clipboard access for sharing results
- @expo/vector-icons (Feather): Icon set

**Data Layer**
- @tanstack/react-query: Server state management
- drizzle-orm: Database ORM (PostgreSQL)
- @react-native-async-storage/async-storage: Mobile local storage
- zod: Schema validation via drizzle-zod

**Build Tools**
- Vite 7.x: Web bundler
- Metro: React Native bundler (via Expo)
- esbuild: Server build
- TypeScript with strict mode

**Development**
- ESLint with Expo config
- Prettier for formatting
- Path aliases: `@/` → `client/`, `@shared/` → `shared/`