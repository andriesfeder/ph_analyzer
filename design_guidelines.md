# Acid-Base Status Evaluator - Design Guidelines

## Architecture Decisions

### Authentication
**No authentication required.** This is a single-user clinical utility tool for immediate calculations.
- Include a Settings screen accessible via header button with:
  - Display name field (default: "Dr. [Name]")
  - Theme preference (Light/Dark)
  - Default units toggle (if applicable)
  - About section with medical disclaimers

### Navigation
**Stack-Only Navigation** - This is a focused clinical tool optimized for speed.

**Screen Flow:**
1. **Calculator Screen** (Home/Main) - Primary input interface
2. **Results Screen** - Detailed interpretation (pushed onto stack)
3. **Reference Guide Screen** - Modal overlay with normal ranges and interpretation rules
4. **Settings Screen** - Modal overlay

**Header Specifications:**
- Calculator Screen: Transparent header with "Settings" gear icon (right) and "Reference" info icon (left)
- Results Screen: Default navigation header with back button, "Share Results" icon (right)
- Reference/Settings: Modal presentation with close button

### Screen Specifications

#### Calculator Screen (Main)
**Purpose:** Fast data entry for arterial blood gas values

**Layout:**
- Header: Transparent with left info button, right settings button
- Root view: Scrollable form with safe area insets (top: headerHeight + Spacing.xl, bottom: insets.bottom + Spacing.xl)
- Floating action button for "Calculate" at bottom

**Components:**
- Input cards for each ABG parameter:
  - pH (range indicator: 7.35-7.45)
  - PaCO2 in mmHg (range: 35-45)
  - HCO3 in mEq/L (range: 22-26)
  - PaO2 in mmHg (range: 80-100)
- Each input shows: Label, numeric keypad input, unit label, normal range hint
- Visual indicator (subtle color) when value is out of normal range
- Clear all button (text button, top right of form area)
- Large floating "Calculate" button with shadow (shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2)

#### Results Screen
**Purpose:** Display comprehensive acid-base analysis

**Layout:**
- Header: Default with back button, share icon right
- Root view: Scrollable with safe area insets (top: Spacing.xl, bottom: insets.bottom + Spacing.xl)

**Components:**
- Status card (prominent, top):
  - Primary disorder badge (e.g., "Metabolic Acidosis")
  - pH status with directional indicator
- Analysis sections (cards):
  - Primary Disorder (Respiratory/Metabolic)
  - Compensation Status (None/Partial/Complete)
  - Mixed Disorder Detection (if applicable)
- Input values summary (collapsible)
- Clinical interpretation text area
- "New Calculation" button at bottom

#### Reference Guide (Modal)
**Purpose:** Quick lookup of normal values and interpretation logic

**Layout:**
- Modal presentation (75% screen height)
- Scrollable content with sections:
  - Normal ABG ranges table
  - Decision tree graphic (text-based flowchart)
  - Compensation formulas
  - Common causes by disorder type

#### Settings Screen (Modal)
**Purpose:** User preferences and app information

**Layout:**
- Modal presentation
- Grouped list sections:
  - User profile (name display)
  - Preferences (theme, units)
  - About (version, medical disclaimer, contact)

## Design System

### Color Palette
**Medical Professional Theme:**
- Primary: Clinical Blue (#0066CC) - For CTAs and key information
- Secondary: Teal (#00A896) - For compensation indicators
- Success: Green (#28A745) - Normal range indicators
- Warning: Amber (#FFC107) - Borderline values
- Error: Red (#DC3545) - Abnormal values, critical
- Background: White (#FFFFFF) / Dark (#1A1A1A) based on theme
- Surface: Light Gray (#F5F5F5) / Dark Surface (#2A2A2A)
- Text Primary: Charcoal (#212529) / White (#FFFFFF)
- Text Secondary: Gray (#6C757D) / Light Gray (#AAAAAA)

### Typography
- **Headers:** SF Pro Display (iOS) / Roboto (Android)
  - Screen titles: 28pt, Bold
  - Section headers: 20pt, Semibold
  - Card titles: 17pt, Semibold
- **Body:** SF Pro Text (iOS) / Roboto (Android)
  - Primary text: 16pt, Regular
  - Secondary text: 14pt, Regular
  - Input labels: 14pt, Medium
- **Medical Data:** SF Mono (iOS) / Roboto Mono (Android)
  - Numeric values: 24pt, Medium
  - Units: 14pt, Regular

### Visual Design Principles
- **Clinical Clarity:** High contrast, legible text, clear data hierarchy
- **Efficiency First:** Minimal taps to result, large touch targets (minimum 44pt)
- **Professional Aesthetic:** Clean, uncluttered, medical-grade appearance
- **Color-Coded Status:** Consistent color system for normal/abnormal values
- **No Emojis:** Use Feather icons for all UI elements (activity, settings, info, share, x-circle for errors, check-circle for normal)

### Component Specifications

**Input Cards:**
- White background with subtle border (1px, #E0E0E0)
- 16pt padding, 8pt border radius
- Label above input, unit and range hint below
- Active input: Primary color border
- Error state: Error color border with shake animation

**Floating Calculate Button:**
- Height: 56pt, Full-width minus 32pt margin
- Primary color background with white text
- Position: Fixed to bottom with safe area (bottom: insets.bottom + Spacing.xl)
- Shadow: shadowOffset {width: 0, height: 2}, shadowOpacity 0.10, shadowRadius 2
- Press feedback: Slight scale down (0.98) with reduced opacity (0.8)

**Result Cards:**
- Surface color background
- 16pt padding, 12pt border radius
- Left border accent (4pt width) color-coded by status
- Margin between cards: 12pt

**Status Badge:**
- Pill-shaped, inline with text
- Background opacity 0.15 of status color
- Text: Status color, 14pt semibold
- Padding: 6pt vertical, 12pt horizontal

### Interaction Design
- All touchable elements: Scale to 0.95 on press with 0.8 opacity
- Input focus: Smooth keyboard appearance with form scroll to keep input visible
- Screen transitions: Standard push/modal animations (iOS: slide from right, Android: slide up for modal)
- Loading state: Spinner during calculation (should be near-instant, but include for completeness)
- Haptic feedback: Light impact on successful calculation, error notification on invalid input

### Accessibility
- All inputs have clear labels and hints
- Color is NOT the only indicator (use icons + text for status)
- Minimum touch target: 44pt × 44pt
- Support Dynamic Type for text scaling
- VoiceOver labels for all interactive elements
- High contrast mode support for critical medical data

### Critical Assets
**None required.** Use system icons exclusively:
- Settings: gear icon (Feather "settings")
- Reference: info icon (Feather "info")
- Share: share icon (Feather "share-2")
- Clear: x-circle icon (Feather "x-circle")
- Success/Normal: check-circle (Feather "check-circle")
- Warning: alert-circle (Feather "alert-circle")
- Error: alert-triangle (Feather "alert-triangle")

All medical content is text and calculation-based. No decorative imagery needed to maintain professional clinical focus.