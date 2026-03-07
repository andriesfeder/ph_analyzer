# ABG Analyzer

## Overview

ABG Analyzer is a clinical web application for evaluating patient acid-base status from arterial blood gas (ABG) values. The app helps clinicians quickly analyze ABG results to determine primary acid-base disorders (acidosis vs alkalosis), disorder type (respiratory vs metabolic), compensation status, mixed disorder detection, and clinical interpretation guidance.

This is a single-user clinical utility tool designed for immediate calculations without authentication requirements.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 19 with TypeScript, using Vite as the build tool
- **Routing**: React Router DOM for client-side navigation
- **Styling**: CSS Modules with CSS custom properties (design tokens) for theming
- **Path Aliases**: `@/` maps to `./client/src/`

### Application Structure
The app uses a stack-only navigation pattern optimized for clinical speed:
1. **Calculator Screen** (Home) - Primary ABG input interface
2. **Results Screen** - Detailed acid-base analysis interpretation
3. **Reference Screen** - Normal ranges and interpretation rules
4. **Settings Screen** - Theme preference and learner mode toggle
5. **History Screen** - Past analysis records
6. **Education Screen** - Educational content about acid-base disorders

### Core Logic
- **ABG Analysis Engine** (`client/src/lib/abgAnalyzer.ts`): Contains all medical calculation logic including:
  - Primary disorder detection
  - Compensation analysis
  - Anion gap calculations
  - Delta ratio analysis
  - Formula information generation

### Data Persistence
- **Local Storage**: Used for storing analysis history, learner mode preference, and theme preference
- **No server-side persistence**: This is a client-side calculation tool

### Backend Architecture
- **Express.js** server with TypeScript
- **Purpose**: Serves the static frontend in production, provides contact form API
- **Resend integration**: Used for sending contact form emails

### Build System
- **Development**: `npm run dev` — tsx runs the Express server which serves the Vite-built frontend
- **Production Build**: `npm run build` — Vite builds client to `dist/`
- **Server Build**: `npm run server:build` — esbuild compiles server to `server_dist/`
- **Production Server**: `npm run server:prod` — runs the compiled server

## External Dependencies

### Core Libraries
- **React 19.1** with React DOM for web rendering
- **React Router DOM 7.x** for client-side routing

### Backend
- **Express 4.x** for HTTP server
- **Resend** for contact form email delivery

### Build Tools
- **Vite 7.x** with React plugin for frontend bundling
- **esbuild** for server compilation
- **tsx** for TypeScript execution in development
