# UI/UX Design System & Anti-Slop Specification
## Learnescape - AI-Native Gamified EdTech SaaS
**Target Domain:** learnescape.com  
**Developed by:** Sandipta Karmakar Barno  
**Track:** LearnSphere AI (AI Teacher), International AI Builders Congress 2026  

---

## 1. Design Philosophy
Learnescape combines the tactical, adrenaline-filled aesthetics of competitive mobile gaming (Free Fire, tactical HUDs) with the clinical clarity of high-end educational software. It rejects cheap gamification tricks in favor of high-craft typography, authentic physical tactile feedback, and crisp micro-interactions.

---

## 2. Color Palette (Strict Tokens)

### Light Mode (Botanical Sage Canvas)
- **Primary Deep Sage (`#659287`):** Primary action buttons, active navigation indicators, key status headers.
- **Secondary Meadow Mint (`#88BDA4`):** Interactive hover states, progress meters, badge backgrounds, secondary highlights.
- **Soft Sage Tint (`#B1D3B9`):** Card borders, divider lines, subtle containment boxes, unlocked door frames.
- **Light Botanical Mist (`#E6F2DD`):** Root canvas background, clean surface fills, subtle badge fills.
- **Pure White Surface (`#FFFFFF`):** Elevated cards, interactive game modules, modal dialogs, input fields.
- **Typography Tokens:**
  - Deep Forest Slate (`#162622`): Primary headings and body copy (WCAG AAA contrast on light surfaces).
  - Muted Pine (`#435E57`): Secondary labels, timestamps, metadata, helper text.
  - Off-White (`#F4F9F1`): Button text on Deep Sage (`#659287`) containers.

### Dark Mode (Deep Obsidian Forest)
- **Deep Obsidian Canvas (`#0E1916`):** Root application canvas.
- **Forest Card Surface (`#162622`):** Elevated cards and panels.
- **Forest Border (`#223933`):** Card outlines and subtle borders.
- **Primary Mint Accent (`#88BDA4`):** Buttons, active icons, glowing chamber indicators.
- **Botanical Text (`#E6F2DD`):** Primary headings and body copy.
- **Muted Sage Text (`#8FA89E`):** Secondary metadata and labels.

---

## 3. Typography Rules

### Font Families
- **English Typography:** `'Poppins', -apple-system, BlinkMacSystemFont, sans-serif`
  - Weights: 400 (Regular), 500 (Medium), 600 (Semi-Bold), 700 (Bold).
  - Used for English UI strings, numbers, metric counters, badges, and brand titles.
- **Bengali Typography:** `'Hind Siliguri', -apple-system, BlinkMacSystemFont, sans-serif`
  - Weights: 400 (Regular), 500 (Medium), 600 (Semi-Bold), 700 (Bold).
  - Dynamically applied whenever Bengali language (`bn`) is active or Bengali textbook passages are rendered.

### Global Language Toggle
- Persistent toggle located in the primary navigation: `[বাংলা | EN]`.
- Immediate state update across all headings, cards, chamber briefings, and AI feedback with zero page refresh.

---

## 4. Anti-Slop Specification (Zero Tolerance Rules)

1. **NO EM-DASHES (`-`):**
   - The em-dash character (`-`) is strictly forbidden across all UI strings, headings, descriptions, tooltips, and AI-generated outputs.
   - Permitted substitutes: standard hyphens (`-`), colons (`:`), commas, or clean sentences ending in periods.

2. **NO GENERIC AI EMOJIS:**
   - Strictly forbidden: rocket, sparkle, brain, robot, graduation cap, fire emojis in headings, buttons, or badge elements.
   - Permitted: crisp, thin-stroke `lucide-react` vector icons (e.g., `Shield`, `Terminal`, `Lock`, `Unlock`, `FileText`, `Camera`, `CheckCircle2`, `Award`, `Zap`, `Users`, `BarChart3`).

3. **CLEAN COPY & AUTHORITATIVE TONE:**
   - No hyperbolic marketing buzzwords ("Revolutionize your learning journey with our magical cutting-edge AI!").
   - Crisp, confident, technical, and educational copy tailored for Bangladesh students, teachers, and international congress judges.

---

## 5. Game Engine UI Patterns

### Chamber Lock Status Indicators
- **Locked Chamber:** Solid Soft Sage border, padlock icon, muted title, countdown timer frozen.
- **Active Chamber:** Deep Sage glow, pulsing border, live countdown timer, interactive puzzle inputs.
- **Completed Chamber:** Checkmark icon, Meadow Mint border, time taken badge, door unlocked graphic transition.

### Handwritten Khata Submission Modal
- High-contrast camera preview or drag-and-drop zone.
- Visual scanning grid overlay simulating the AI Vision Grader analysis.
- Instant breakdown showing recognized formulas, verified steps, and chamber unlock clearance.
