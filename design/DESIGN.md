---
name: "Split with Friends"
description: "Warm, dark-first group trip expense tracker with dusty slate-blue, terracotta-peach, and sage accents, rounded pill controls, and crisp tabular rupee typography."
---

## Overview

**Split with Friends** is a mobile-first group trip expense web app built for friends travelling together across India. Inspired by modern tactile fintech interfaces, it pairs deep matte charcoal surfaces with soft, friendly pastel-muted cards—dusty slate blue, warm terracotta peach, and sage green—so money conversations feel calm, transparent, and effortless rather than transactional.

Every screen prioritizes one-handed phone ergonomics: generous rounded corners (`20px–28px`), pill-shaped action buttons with large `48px+` tap targets, and tabular rupee (`₹`) figures that scan cleanly at a glance.

## Colors

The palette draws directly from a muted nocturnal fintech mood: deep charcoal-obsidian canvases paired with dusty slate blue (`primary`), warm terracotta peach (`secondary`), and soft sage green (`tertiary`) for positive balances and settled states. A warm off-white light mode (`light:`) supports sunlit outdoor readability.

- **Primary (Dusty Slate Blue):** Anchors hero balance cards and primary interactive states.
- **Secondary (Terracotta Peach):** Highlights spending breakdowns, owed amounts, and warm callouts.
- **Tertiary (Sage Green):** Signals positive balances ("is owed") and settled states.
- **Indigo Pill:** A muted slate-violet accent (`#5B5D8C`) for prominent pill CTAs.

```yaml
colors:
  indigo-pill: "#5B5D8C"
  on-indigo-pill: "#FFFFFF"
  slate-hero: "#566B85"
  on-slate-hero: "#FFFFFF"
  terracotta-hero: "#E3A997"
  on-terracotta-hero: "#2A150E"
  sage-badge: "#74B48B"
  on-sage-badge: "#0A2816"
  light:
    primary: "#3E536C"
    on-primary: "#FFFFFF"
    primary-container: "#566B85"
    on-primary-container: "#DEEBFF"
    secondary: "#815344"
    on-secondary: "#FFFFFF"
    secondary-container: "#FEC1AE"
    on-secondary-container: "#4B261A"
    tertiary: "#1B5C3A"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#94D5AA"
    on-tertiary-container: "#00391F"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FBF8FE"
    on-background: "#1B1B1F"
    surface: "#FBF8FE"
    surface-dim: "#DCD9DF"
    surface-bright: "#FBF8FE"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F6F2F8"
    surface-container: "#F0EDF2"
    surface-container-high: "#EAE7ED"
    surface-container-highest: "#E4E1E7"
    on-surface: "#1B1B1F"
    surface-variant: "#E0E2EA"
    on-surface-variant: "#43474D"
    outline: "#74777E"
    outline-variant: "#C4C6CD"
    inverse-surface: "#303034"
    inverse-on-surface: "#F3EFF5"
    inverse-primary: "#B3C8E6"
  dark:
    primary: "#B3C8E6"
    on-primary: "#1C3249"
    primary-container: "#566B85"
    on-primary-container: "#DEEBFF"
    secondary: "#F5B9A6"
    on-secondary: "#4B261A"
    secondary-container: "#663C2E"
    on-secondary-container: "#FFDBD0"
    tertiary: "#94D5AA"
    on-tertiary: "#00391F"
    tertiary-container: "#367551"
    on-tertiary-container: "#B6F9CC"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#131317"
    on-background: "#E4E1E7"
    surface: "#131317"
    surface-dim: "#131317"
    surface-bright: "#39393D"
    surface-container-lowest: "#0E0E12"
    surface-container-low: "#1B1B1F"
    surface-container: "#1F1F23"
    surface-container-high: "#2A292E"
    surface-container-highest: "#353439"
    on-surface: "#E4E1E7"
    surface-variant: "#43474D"
    on-surface-variant: "#C4C6CD"
    outline: "#8E9197"
    outline-variant: "#43474D"
    inverse-surface: "#E4E1E7"
    inverse-on-surface: "#303034"
    inverse-primary: "#4B6079"
```

## Typography

**Marcellus** for headings and large totals (one weight only, never bold it). **Montserrat** (400, 500, 600) for body copy, names, labels and buttons. All currency figures use `tabular-nums`.

Chosen on 13 Dec 2026 as free stand-ins for **Rosan** (headings) and **Mont Regular** (body), which need paid web licences. Swap them only if licensed web font files are provided.

```yaml
typography:
  display-lg:
    fontFamily: "Marcellus"
    fontSize: 40px
    fontWeight: 400
    lineHeight: 48px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Marcellus"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Marcellus"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Marcellus"
    fontSize: 22px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Montserrat"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Montserrat"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Montserrat"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Montserrat"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Montserrat"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Montserrat"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Montserrat"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.3px
```

## Layout & Spacing

Mobile-first single-column layout (`390px` base) built on a strict `4px` / `8px` spacing scale. Page margins are `20px` (`gutter-lg` / `page-margin`), card internal padding is `20px`, and vertical section gaps are `20px–24px`. Interactive rows and buttons maintain a minimum `48px` tap height.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 20px
  section: 24px
  page-margin: 20px
```

## Elevation & Depth

Hierarchy relies on **tonal layering** rather than heavy drop shadows. On dark surfaces, cards step cleanly from `dark-surface` (`#131317`) to `dark-surface-container` (`#1F1F23`) and `dark-surface-container-high` (`#2A292E`), punctuated by saturated matte hero cards (`slate-hero`, `terracotta-hero`). Floating bottom action docks use subtle surface separation without glassmorphism blur.

## Shapes

Generous, friendly curvature defines the tactile feel: `24px` (`xl`) for hero summary cards and floating docks, `16px–20px` (`lg`) for expense list rows, and `9999px` (`full`) for primary CTA pills, friend avatar badges, and status chips.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  2xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel immediate and buoyant without being flashy. Button presses and row taps settle in `120ms`, while sheet or card transitions enter over `240ms` with a smooth deceleration curve.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Warm, clear, and conversational—never robotic or bank-jargon heavy.
- **Capitalisation:** Sentence case for headings, buttons, and expense titles (`Add expense`, `Goa Roadtrip '26`, `Gets back ₹1,450`, `Owes ₹620`).
- **Numbers & Currency:** Indian numbering format with rupee symbol (`₹18,450`, `₹1,240`), zero decimals for whole rupee splits, and `tabular-nums` everywhere.

## Screens

The HTML files in `design/` are pictures of the design only. Never copy their code into the app.

- `create-trip.html`, `trip-home.html`, `add-expense.html`, `settle-up.html`
- `empty.html`: a trip with no expenses yet
- `error-trip-not-found.html`, `error-no-internet.html`
- `explored/terracotta-ledger.html`: **the chosen look for the trip screen** (13 Dec 2026). Summary cards on every screen are peach with dark text. Where it differs from `trip-home.html`, follow this one.
- **Dark background** is charcoal grey `#222529` (cards `#2C3035`), not near-black.
- **Bars on peach cards:** deep teal `#176675` fill on a pale `#FBE6DE` track with a `#94513F` outline. Never black.
- **No lilac or indigo:** avatars and accents that used `#5B5D8C` are deep teal `#176675`. Initials are set in Marcellus.
- **Main buttons and selected states** are aqua blue `#A9DCE3` with dark text (chosen 13 Dec 2026). This replaces the indigo pill.
- other files in `explored/`: looks that were tried; do not follow them
