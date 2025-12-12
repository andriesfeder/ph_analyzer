# ABG Analyzer

## Overview

ABG Analyzer is a clinical mobile/web application for evaluating patient acid-base status from arterial blood gas (ABG) values. The app helps clinicians quickly analyze ABG results to determine primary acid-base disorders (acidosis vs alkalosis), disorder type (respiratory vs metabolic), compensation status, mixed disorder detection, and clinical interpretation guidance.

This is a single-user clinical utility tool designed for immediate calculations without authentication requirements.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, using Vite as the build tool
- **Routing**: React Router DOM for client-side navigation
- **State Management**: React Query (TanStack Query) for server state, React useState/useEffect for local state
- **Styling**: CSS Modules with CSS custom properties (design tokens) for theming
- **Path Aliases**: `@/` maps to `./client/src/`, `@shared/` maps to `./shared/`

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
- **No server-side persistence required**: This is a client-side calculation tool

### Backend Architecture
- **Express.js** server with TypeScript
- **Purpose**: Serves the static frontend in production, provides API structure for future extensions
- **Database**: PostgreSQL with Drizzle ORM (schema defined in `shared/schema.ts`)
- **Current Usage**: Basic user schema exists but authentication is not implemented per design requirements

### Build System
- **Development**: Vite dev server for frontend, tsx for backend
- **Production**: Vite builds to `dist/` folder, esbuild compiles server to `server_dist/`
- **Scripts**:
  - `npm run all:dev` - Run both Expo and server in development
  - `npm run expo:static:build` - Build web app for production
  - `npm run server:prod` - Run production server

## External Dependencies

### Core Libraries
- **React 19.1** with React DOM for web rendering
- **React Router DOM 7.x** for client-side routing
- **TanStack React Query 5.x** for async state management

### Database & ORM
- **Drizzle ORM** with PostgreSQL dialect
- **drizzle-zod** for schema validation
- **pg** (node-postgres) driver
- Database URL provided via `DATABASE_URL` environment variable

### Backend
- **Express 4.x** for HTTP server
- **http-proxy-middleware** for development proxying

### Build Tools
- **Vite 7.x** with React plugin for frontend bundling
- **esbuild** for server compilation
- **tsx** for TypeScript execution in development

### Mobile/Expo (Available but not primary)
- Expo SDK 54 with various Expo modules configured
- React Native and related navigation libraries present for potential mobile builds