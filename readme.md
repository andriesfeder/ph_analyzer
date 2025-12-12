# ABG Analyzer

A clinical web application for evaluating patient acid-base status from arterial blood gas (ABG) values.

## Overview

This app helps clinicians quickly analyze ABG results to determine:
- Primary acid-base disorder (acidosis vs alkalosis)
- Disorder type (respiratory vs metabolic)
- Compensation status (none, partial, complete)
- Mixed disorder detection
- Clinical interpretation and guidance

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Routing**: React Router DOM v7
- **State Management**: TanStack React Query
- **Styling**: CSS Modules with CSS custom properties
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL with Drizzle ORM

## Project Structure

```
client/
├── src/
│   ├── components/       # Reusable UI components
│   │   ├── Card.tsx      # Elevated card component
│   │   ├── FlowDiagram.tsx # Visual diagnostic flow for learner mode
│   │   └── Navigation.tsx
│   ├── lib/
│   │   ├── abgAnalyzer.ts # Core ABG analysis logic
│   │   └── query-client.ts
│   ├── pages/
│   │   ├── Calculator.tsx # Main input screen
│   │   ├── Results.tsx    # Analysis results with flow diagram
│   │   ├── Reference.tsx  # Reference guide
│   │   ├── Settings.tsx   # App settings
│   │   ├── History.tsx    # Past analyses
│   │   └── Education.tsx  # Educational content
│   ├── App.tsx
│   └── main.tsx
├── index.html
└── vite.config.ts

server/
├── index.ts              # Express server entry
├── routes.ts             # API routes
└── storage.ts            # Data persistence

shared/
└── schema.ts             # Database schema (Drizzle)
```

## Key Features

### ABG Analysis Algorithm
Located in `client/src/lib/abgAnalyzer.ts`:
- Determines primary disorder based on pH, PaCO2, and HCO3
- Uses Winter's formula for metabolic acidosis compensation
- Detects mixed acid-base disorders
- Calculates anion gap and delta ratio
- Provides clinical interpretation text
- Generates formula metadata for learner mode display

### Learner Mode
Toggle in Settings to enable educational features:
- **Diagnostic Flow Diagram**: Visual 4-stage flowchart showing:
  1. Value Ranges - Color-coded chips for each parameter
  2. Formula Selection - Compensation formulas used
  3. Compensation Check - Expected vs Not Expected lanes
  4. Final Diagnosis - Summary of findings
- **Formulas Used Card**: Displays calculation details with clinical context

### Normal Ranges
- pH: 7.35 - 7.45
- PaCO2: 35 - 45 mmHg
- HCO3: 22 - 26 mEq/L
- Anion Gap: 9 - 16 mEq/L

## Development

### Running the App
```bash
npm run all:dev
```

The Express server runs on port 5000 and serves the Vite-built frontend.

### Building for Production
```bash
npm run expo:static:build
npm run server:prod
```

## Design System

Medical-professional theme with:
- Primary: Clinical Blue (#0066CC)
- Secondary: Teal (#00A896) for compensation indicators
- Success: Green (#28A745) for normal values
- Warning: Amber (#FFC107) for borderline values
- Error: Red (#DC3545) for abnormal values

## User Preferences
- Supports system light/dark mode
- Learner mode toggle for educational features
- No authentication required - single-user utility tool

## Recent Changes
- Converted from Expo/React Native to Vite web-only app (December 2024)
- Added Diagnostic Flow Diagram for learner mode
- Full ABG analysis with compensation detection
- Reference guide with normal ranges and formulas
