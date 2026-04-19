# SwiftKeys — Design System
### Visual Language Specification · v1.0

> **Prepared for:** Antigravity  
> **Project:** SwiftKeys — Adaptive Typing Speed Game  
> **Status:** Ready for Implementation

---

## 00 · Reference Analysis

Three sites were studied to define SwiftKeys's visual identity. Each contributed a distinct design signal.

| Site | Dominant Signal | What We Borrowed |
|---|---|---|
| **Cryptix (Framer)** | Dark intensity, glowing data, monospace UI, grid micro-texture | Session canvas, live metrics style, DM Mono for passage text |
| **Porsche** | Editorial luxury, condensed display type, red as the single accent, zero decoration | Bebas Neue headlines, 0px border radius, spacing restraint |
| **Barclays Careers** | Structural trust, flat hierarchy, purposeful blue, status indicators | Information layout, tier pill system, label/tag patterns |

### Synthesised Direction

> SwiftKeys inherits **Cryptix's dark intensity** for the active typing session, **Porsche's editorial confidence** in typography and layout, and **Barclays's structural clarity** for information hierarchy. The result: a game that feels like a precision instrument — not a toy, not a corporate tool, but something genuinely calibrated.

**The core rule:** the UI shell is light and editorial. The moment you start typing, the screen collapses to Obsidian. The mode shift *is* the design.

---

## 01 · Colour System

### Palette

| Token | Hex | Role |
|---|---|---|
| `--obsidian` | `#0A0A0A` | Active typing canvas. Session background. Primary dark surfaces. |
| `--swift-red` | `#D4380D` | Brand accent. Error highlights. Timer urgency. Primary CTAs. |
| `--ember` | `#FF6B35` | Level-up toasts. Warm highlights on dark canvas. Tier indicators. |
| `--correct` | `#1D6A36` | Correctly typed characters. Accuracy high states. Success signals. |
| `--error` | `#C0392B` | Mistyped character background fill. Never used for text colour alone. |
| `--parchment` | `#F0EDE8` | Light mode page background. Card surfaces. UI shell base. |
| `--parchment-2` | `#E8E4DD` | Borders, dividers, surface 2 on light. |
| `--steel` | `#2C3E50` | Structural tone for tier labels and data context. Barclays-derived. |
| `--gold` | `#B8860B` | Master tier only. Top-end achievement. Never used decoratively. |
| `--ink` | `#1A1A1A` | Body text on light surfaces. |
| `--mid` | `#5A5A5A` | Secondary body text. Descriptions. |
| `--faint` | `#999999` | Labels, hints, meta. DM Mono text at small sizes. |

### Usage Ratio

```
Obsidian    ████████████████████████████████████████████  45%
Parchment   ████████████████████  20%
SwiftRed    ████████████  12%
Correct     ████████  8%
Error       ████████  8%
Ember       ███████  7%
```

### Colour Rules

- **SwiftRed appears once per screen.** It is the sharpest visual signal — scatter it and it loses power.
- **Never combine SwiftRed and Ember at the same visual weight.** One leads, one supports.
- **Gold is tier-locked.** It appears only on the Master (Tier 6) indicator. No other use.
- **Error red is background-only.** The character inside renders white on `--error` bg — never red text on a light surface.
- **Dark canvas only uses 4 colours:** Obsidian, white text, Correct green, Error red. Ember enters only for WPM display and tier-up toasts.

---

## 02 · Typography

### Type Stack

```css
/* Display — Bebas Neue */
/* Source: Google Fonts */
font-family: 'Bebas Neue', sans-serif;

/* Passage & Data — DM Mono */
/* Source: Google Fonts */
font-family: 'DM Mono', monospace;

/* UI Body — Inter */
/* Source: Google Fonts */
font-family: 'Inter', sans-serif;
```

### Type Scale

| Role | Font | Size | Weight | Tracking | Usage |
|---|---|---|---|---|---|
| Hero / Game Title | Bebas Neue | 72–96px | 400 | +0.02em | Landing page title, results headline |
| Section Heading | Bebas Neue | 36–48px | 400 | +0.02em | Timer display, WPM number, accuracy % |
| Sub-heading | Inter | 18–20px | 500 | -0.01em | Settings panels, results breakdown labels |
| Label / Tag | DM Mono | 10px | 600 | +0.15em | `WPM · LIVE`, tier names, metadata — always uppercase |
| Body Copy | Inter | 13–14px | 400 | 0 | Descriptions, onboarding, results context |
| Passage Text | DM Mono | 16–18px | 500 | +0.05em | The typing surface — monospace for character precision |

### Typography Rules

- **Bebas Neue is for numbers and performance data.** Every metric that matters (WPM, accuracy %, timer) uses it. It communicates precision without decoration.
- **DM Mono is the passage font.** Monospace ensures each character occupies identical width — no layout shift as characters change state.
- **Inter is the connective tissue.** Body text, descriptions, button labels (when not DM Mono). Never use it for metrics.
- **Labels are always DM Mono, uppercase, 10px, tracking +0.15em.** This is the Barclays-derived structural signal.
- **No system fonts anywhere visible.** Not `-apple-system`, not `Arial`. If Google Fonts fails to load, fallback chain: `'DM Mono', 'Courier New', monospace` for passage; `'Inter', 'Helvetica Neue', sans-serif` for UI.

---

## 03 · Spacing System

Base unit: **8px**

| Token | Value | Use |
|---|---|---|
| `--space-micro` | 4px | Icon-to-label gap, inner padding on pills |
| `--space-xs` | 8px | Between related elements (char states legend) |
| `--space-sm` | 12px | Button internal padding (vertical), card inner gaps |
| `--space-md` | 16px | Component-to-component default gap |
| `--space-lg` | 24px | Section internal padding |
| `--space-xl` | 32px | Between major UI blocks |
| `--space-2xl` | 48px | Section padding top/bottom |
| `--space-3xl` | 64px | Hero vertical breathing room |

### Layout Widths

| Context | Max Width |
|---|---|
| Page shell | 1200px |
| Typing canvas | 900px |
| Passage text column | 600px |
| Modals / overlays | 480px |

### Breakpoints

| Name | Width | Behaviour |
|---|---|---|
| Mobile | 375px | Stats stack below text area, timer shrinks to 36px |
| Tablet | 768px | Side panel appears alongside canvas |
| Desktop | 1024px | Full layout — metrics flanking the passage |
| Wide | 1200px | Max content width reached, canvas centred |

---

## 04 · Component Specification

### 4.1 Timer Display

```
Font:       Bebas Neue 48px
Colour:     #FFFFFF on Obsidian background
Format:     M:SS (e.g. 0:57, 1:00)
Normal:     Obsidian background
≤10s:       Amber border pulse animation (200ms ease-in transition)
≤5s:        SwiftRed background flash (pulsing at 500ms)
Colon:      Blinks at 0.8s step-end (classic caret rhythm)
```

**Timer states:**

| Remaining | Background | Text | Border |
|---|---|---|---|
| 60s – 11s | `#0A0A0A` | `#FFFFFF` | None |
| 10s – 6s | `#0A0A0A` | `#FFFFFF` | 1px `#B8860B` pulsing |
| 5s – 0s | `#D4380D` | `#FFFFFF` | None |

---

### 4.2 Live Metrics (WPM / Accuracy / Errors)

```
Container:  Flat, no card border — sits directly on canvas
WPM:        Bebas Neue 28px, colour --ember (#FF6B35) on dark canvas
Accuracy:   Bebas Neue 28px, colour --correct (#1D6A36) when ≥85%, --error when <70%
Errors:     Bebas Neue 28px, colour --swift-red (#D4380D)
Label:      DM Mono 9px, uppercase, tracking +0.1em, colour --faint
Update:     Every keystroke (debounce 50ms)
```

---

### 4.3 Passage Text — Character States

Each character in the passage is an individual `<span>`. States:

| State | Text Colour | Background | Notes |
|---|---|---|---|
| **Pending** | `#D8D3CA` | None | Characters not yet reached |
| **Correct** | `#1D6A36` | None | 80ms ease colour transition |
| **Error** | `#FFFFFF` | `#C0392B` | White on error red bg — never red text |
| **Corrected** | `#D8D3CA` | None | Reverted to pending after backspace |
| **Cursor** | — | — | 2px left border in `--swift-red`, animated blink 0.8s |

**Past lines:** Fade to 40% opacity. The current active line is always at full opacity, centred in viewport.

---

### 4.4 Buttons

```
Border radius:  0px — always. No exceptions. (Porsche rule)
Font:           DM Mono 11px, uppercase, tracking +0.08em
Padding:        10px 20px
Transition:     background 120ms ease
```

| Variant | Background | Text | Border | Use |
|---|---|---|---|---|
| **Primary** | `#0A0A0A` | `#FFFFFF` | None | Main action (Play Again, Start) |
| **Ghost** | Transparent | `#0A0A0A` | 1px `#0A0A0A` | Secondary actions (Settings, Share) |
| **Danger** | `#D4380D` | `#FFFFFF` | None | Destructive / high-urgency (New Game) |
| **Disabled** | `#E8E4DD` | `#999` | None | Inactive state |

**Hover:** Primary darkens to `#1A1A1A`. Ghost fills to `#F0EDE8`. Danger lightens to `#E04010`. Transition 120ms.

---

### 4.5 Difficulty Tier Indicator

6 tiers displayed as a horizontal strip.

| Tier | Label | Numeral Colour | Active State |
|---|---|---|---|
| 1 | Beginner | `#5A5A5A` | Obsidian bg, Ember numeral |
| 2 | Elementary | `#2C3E50` | ↑ |
| 3 | Intermediate | `#2C3E50` | ↑ |
| 4 | Advanced | `#2C3E50` | ↑ |
| 5 | Expert | `#2C3E50` | ↑ |
| 6 | Master | `#B8860B` | Gold numeral always |

- Active tier: Obsidian background, Ember numeral, DM Mono 9px label in dark grey
- Locked tiers: `#F0EDE8` background, `#5A5A5A` numeral
- Master (Tier 6) always shows Gold numeral regardless of active state

---

### 4.6 Progress Bar (Timer)

```
Track:    3px height, #1A1A1A on dark canvas
Fill:     Starts full-width (--swift-red), depletes left-to-right
Radius:   1px
Transition: width linear, synced to timer (1s intervals)
```

---

### 4.7 Level-Up Toast

```
Position:   Top-centre, 24px from top edge — never over the typing area
Font:       DM Mono 11px, uppercase
Background: #0A0A0A
Text:       --ember (#FF6B35)
Border:     1px left border --swift-red, 3px width
Padding:    10px 20px
Duration:   2s total — visible for 1.6s, fade-out 0.4s
Animation:  Slide down 8px on appear, fade on exit
```

Example content: `LEVEL UP · TIER 4 UNLOCKED`

---

### 4.8 Results Overlay

```
Trigger:    Timer reaches 0:00 — keyboard input immediately blocked
Entry:      Slides up from bottom, 300ms ease-out
Background: #0A0A0A at 96% opacity (slight canvas bleed visible)
Border:     1px top --swift-red
```

**Results layout (top to bottom):**
1. `ROUND COMPLETE` — DM Mono label, Ember
2. Final WPM — Bebas Neue 72px, white
3. Accuracy % — Bebas Neue 48px, Correct green or Error red based on score
4. Tier change badge — `↑ LEVEL UP`, `→ TIER HELD`, or `↓ DROPPED` in respective colours
5. Secondary stats — Words typed, errors made (Inter 14px, --mid)
6. WPM sparkline — 60s session sampled every 10s
7. Action buttons — `PLAY AGAIN` (Primary) + `NEXT CHALLENGE` (Ghost)

---

## 05 · Background & Surface Treatment

### Dark Canvas (Session Mode)

```css
background-color: #0A0A0A;
background-image:
  linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
  linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
background-size: 24px 24px;
```

This is the Cryptix-derived grid texture. Opacity must stay at 0.03 — any stronger and it competes with the text.

### Light UI Shell (Lobby / Settings / Results)

```css
background-color: #F0EDE8; /* --parchment */
```

No texture on light surfaces. Clean, Porsche-level clarity.

### Card Surfaces (Light Mode)

```css
background: #FFFFFF;
border: 1px solid #E8E4DD;
border-radius: 0px; /* No rounding — Porsche rule */
```

---

## 06 · Motion & Animation

All animations must be wrapped in `@media (prefers-reduced-motion: no-preference)` — respect system-level motion settings.

| Element | Duration | Easing | Notes |
|---|---|---|---|
| Keystroke character highlight | 80ms | `ease` | Must feel instant — faster than perception |
| Cursor blink | 0.8s | `step-end` | Classic caret — no easing on the transition itself |
| Text scroll (line advance) | 300ms | `ease-out` | Smooth upward glide. Never a jump. |
| Timer colour shift | 200ms | `ease-in` | Obsidian → Amber → SwiftRed |
| Results overlay entry | 300ms | `ease-out` | Slides up from bottom. Single axis. No bounce. |
| Toast appear | 150ms | `ease-out` | Slides down 8px |
| Toast dismiss | 400ms | `ease-in` | Fades to opacity 0 |
| WPM counter update | 200ms | `ease-out` | Count-up effect on the Bebas Neue numeral |
| Level-up badge | 200ms | `ease-out` | Same as toast |

**Prohibited animations:** bounce, spring physics, rotation on interactive elements, anything exceeding 300ms during an active typing session.

---

## 07 · Iconography & Visual Language

- **No decorative icons.** The text and numbers are the visual language. An icon of a keyboard or speedometer adds nothing.
- **Status is communicated through colour and typography alone.** Correct = Green. Wrong = Red. No checkmarks or X marks needed.
- **Tier numbers are the icons.** The numeral `6` styled in Gold communicates Master status more precisely than any trophy icon.
- **The only graphic element permitted on the session canvas** is the grid texture (Section 05). No illustrations, no abstract shapes.

---

## 08 · Design Rules Summary

### Do ✓

- Use Obsidian as the session canvas — it collapses distractions and creates focus
- Sharp corners (0px radius) on every interactive element without exception
- Bebas Neue for every number that matters: WPM, timer, accuracy, error count
- DM Mono for all passage text and all data labels — monospace discipline
- Grid texture at exactly 3% opacity — only on dark surfaces
- SwiftRed used once per screen, decisively
- Generous whitespace in the light shell — Porsche-level breathing room
- Communicate accuracy state through colour transitions on existing elements

### Don't ✗

- Rounded buttons or rounded cards — they communicate softness, not precision
- Gradients on interactive elements — flat fills only
- System fonts anywhere visible to the user
- More than two accent colours active at the same visual weight simultaneously
- Animations longer than 300ms during an active typing session
- Purple, teal, or blue accents — they compete with the SwiftRed brand identity
- Decorative icons or illustrations on the typing canvas
- Shadows (box-shadow) except for focus rings on form elements (accessibility)

---

## 09 · CSS Custom Properties Reference

Paste this into your root stylesheet as the single source of truth.

```css
:root {
  /* Colours */
  --obsidian:        #0A0A0A;
  --ink:             #1A1A1A;
  --mid:             #5A5A5A;
  --faint:           #999999;
  --parchment:       #F0EDE8;
  --parchment-2:     #E8E4DD;
  --parchment-3:     #D8D3CA;
  --steel:           #2C3E50;
  --swift-red:       #D4380D;
  --ember:           #FF6B35;
  --gold:            #B8860B;
  --correct:         #1D6A36;
  --error:           #C0392B;

  /* Typography */
  --font-display:    'Bebas Neue', sans-serif;
  --font-mono:       'DM Mono', monospace;
  --font-ui:         'Inter', sans-serif;

  /* Spacing */
  --space-micro:     4px;
  --space-xs:        8px;
  --space-sm:        12px;
  --space-md:        16px;
  --space-lg:        24px;
  --space-xl:        32px;
  --space-2xl:       48px;
  --space-3xl:       64px;

  /* Layout */
  --max-page:        1200px;
  --max-canvas:      900px;
  --max-passage:     600px;
  --max-modal:       480px;

  /* Motion */
  --t-instant:       80ms;
  --t-fast:          150ms;
  --t-base:          200ms;
  --t-medium:        300ms;
  --t-slow:          400ms;

  /* Borders */
  --radius:          0px; /* No rounding — zero exceptions */
  --border-light:    1px solid var(--parchment-2);
  --border-dark:     1px solid #222222;
}
```

---

## 10 · Google Fonts Import

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Mono:wght@400;500&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
```

Load order matters — place this in `<head>` before any stylesheets. Use `font-display: swap` to avoid invisible text during font load.

---

*SwiftKeys Design System · v1.0 · Prepared for Antigravity*
