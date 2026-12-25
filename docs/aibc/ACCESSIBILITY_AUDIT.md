# Accessibility (WCAG 2.2 AA Target) Audit (`docs/aibc/ACCESSIBILITY_AUDIT.md`)

**Execution Date:** 2026-12-25 (Measured Post-Edit on Live `https://learnescape.web.app/`)

---

## 1. Automated Live Accessibility Inspection Results

Executed directly via Chromium Playwright across 7 primary routes (desktop `1280x800` & mobile `390x844`):

| Route | Single `<h1>` | `<main>` Landmark | `<header>` Landmark | `<img>` Missing `alt` | Unlabeled Inputs (`<input>`/`<select>`) | Mobile `390px` Horizontal Overflow | Status |
|---|---|---|---|---|---|---|---|
| `/` | Yes (1) | Yes | Yes | **0** | **0** (`0` inputs) | **0 px** | **PASS** |
| `/docs` | Yes (1) | Yes | Yes | **0** | **0** (`1` input labeled) | **0 px** | **PASS** |
| `/demo` | Yes (1) | Yes | Yes | **0** | **0** (`0` inputs) | **0 px** | **PASS** |
| `/data` | Yes (1) | Yes | Yes | **0** | **0** *(fixed in Phase 5)* | **0 px** | **PASS** |
| `/security` | Yes (1) | Yes | Yes | **0** | **0** *(fixed in Phase 5)* | **0 px** | **PASS** |
| `/signup` | Yes (1) | Yes | Yes | **0** | **0** (`4` inputs labeled) | **0 px** | **PASS** |
| `/presentation` | Yes (1) | Yes | Yes | **0** | **0** (`0` inputs) | **0 px** | **PASS** |

- **Keyboard Focus Check (`/`):** Pressing `Tab` successfully focused interactive element `<A>` cleanly (`CONSOLE_ERRORS = 0`).
- **Motion Sensitivity:** `src/components/shared/MotionPrimitives.tsx` and `HomeView.tsx` respect Framer Motion `useReducedMotion()`.
- **Bangla Typography Integrity:** Loads `Hind Siliguri` & `Noto Sans Bengali` in `src/app/layout.tsx` (`lang="bn"`).
- **Adaptive Timing Inclusion:** `computeContextualLatencyBounds` adds reading-time and `1.5x` extended-time accommodations so slower readers or motor-assistive users are not downgraded unfairly.

## 2. Honest Testing Limitations
- Full Lighthouse CLI automated contrast ratios and manual NVDA/JAWS screen-reader walkthroughs across the dynamic HTML overlay inside Three.js (`/app/escape/phy-c9-ch01`) remain recommended before school district procurement.
