# ABG Analyzer

A clinical mobile application for evaluating patient acid-base status from arterial blood gas (ABG) values.

## Overview

This app helps clinicians quickly analyze ABG results to determine:
- Primary acid-base disorder (acidosis vs alkalosis)
- Disorder type (respiratory vs metabolic)
- Compensation status (none, partial, complete)
- Mixed disorder detection
- Clinical interpretation and guidance

## Project Structure

```
client/
├── components/         # Reusable UI components
│   ├── ABGInput.tsx    # Input field for ABG parameters
│   ├── Button.tsx      # Animated button component
│   ├── Card.tsx        # Elevated card component
│   ├── ErrorBoundary.tsx
│   ├── HeaderTitle.tsx # App branding in header
│   ├── KeyboardAwareScrollViewCompat.tsx
│   ├── ResultCard.tsx  # Result display card
│   ├── StatusBadge.tsx # Status indicator badges
│   ├── ThemedText.tsx
│   └── ThemedView.tsx
├── constants/
│   └── theme.ts        # Design tokens (colors, spacing, typography)
├── hooks/
│   ├── useColorScheme.ts
│   ├── useScreenOptions.ts
│   └── useTheme.ts
├── lib/
│   ├── abg-analyzer.ts # Core ABG analysis logic
│   └── query-client.ts
├── navigation/
│   └── RootStackNavigator.tsx  # Stack-only navigation
├── screens/
│   ├── CalculatorScreen.tsx    # Main input screen
│   ├── ResultsScreen.tsx       # Analysis results
│   ├── ReferenceScreen.tsx     # Reference guide modal
│   └── SettingsScreen.tsx      # App settings modal
└── App.tsx
```

## Key Features

### ABG Analysis Algorithm
Located in `client/lib/abg-analyzer.ts`:
- Determines primary disorder based on pH, PaCO2, and HCO3
- Uses Winter's formula for metabolic acidosis compensation
- Detects mixed acid-base disorders
- Provides clinical interpretation text
- Generates formula metadata for learner mode display

### Learner Mode
Toggle in Settings to show/hide medical formulas:
- Storage utilities in `client/lib/storage.ts` (AsyncStorage-based)
- When enabled, Results page shows "Formulas Used" card with:
  - Winter's Formula (metabolic acidosis)
  - Respiratory compensation formulas
  - Anion gap calculation
  - Delta-delta ratio
- Each formula displays: label, expression, calculated result, and clinical context

### Navigation Structure
Stack-only navigation optimized for clinical efficiency:
1. Calculator (main) - ABG value input
2. Results - Detailed analysis display
3. Reference (modal) - Quick reference guide
4. Settings (modal) - App info and disclaimer

## Design System

Medical-professional theme with:
- Primary: Clinical Blue (#0066CC)
- Secondary: Teal (#00A896) for compensation indicators
- Success: Green (#28A745) for normal values
- Warning: Amber (#FFC107) for borderline values
- Error: Red (#DC3545) for abnormal values

## Development

### Running the App
The Expo development server runs on port 8081, Express server on port 5000.

```bash
npm run dev
```

### Testing
Scan QR code in Expo Go to test on physical device.

## User Preferences
- Supports system light/dark mode
- No authentication required - single-user utility tool

## Recent Changes
- Initial MVP implementation (December 2024)
- Stack-only navigation for clinical efficiency
- Full ABG analysis with compensation detection
- Reference guide with normal ranges and formulas
- Added Learner Mode feature (December 2024):
  - Toggle in Settings to show/hide formulas
  - Formulas Used card on Results page with clinical formulas
  - Persists preference across app sessions
