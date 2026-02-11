---
SECTION_ID: plans.premium-monochrome-upgrade
TYPE: plan
STATUS: planned
PRIORITY: high
---

# Premium Monochrome UI Upgrade Plan

GOAL: Elevate YamYam from "clean monochrome" to "premium monochrome" — the kind of UI that makes people screenshot it and share
REFERENCE: NWYR25 poster aesthetic + Nutrio UI Kit + Apple Health depth language

---

## Current State Analysis

### What's Working ✅
- Monochrome palette — no cheap colors
- Lucide icons — consistent, clean
- Gradient ring as single accent — strong brand element
- JetBrains Mono for metadata — nice data aesthetic
- Basic layered shadows (shadow-premium)

### What's Missing ❌ (Gap to Premium)

#### 1. DEPTH & DIMENSION
- **Cards feel flat** — shadow-premium is too subtle, cards blend into bg
- **No elevation hierarchy** — hero, cards, sparkline all at same visual depth
- **Icon wells too faint** — inset shadow barely visible
- **Ring track needs more depth** — looks like a flat gray circle

#### 2. TYPOGRAPHY
- **Numbers lack presence** — 42px calorie number needs more weight/contrast
- **Label hierarchy weak** — "PROTEIN" / "FAT" / "CARBS" same weight as "This Week"
- **Meal labels too small** — 14px font-bold doesn't command attention
- **No typographic contrast** — everything is Inter, no size drama

#### 3. SPACING & RHYTHM
- **Cards too close together** — gap-2.5 feels cramped
- **Hero section needs more breathing room** — ring is squeezed
- **Macros row too tight** — needs more vertical padding
- **Weekly sparkline cramped** — bars too short, labels too close

#### 4. MICRO-INTERACTIONS & ANIMATION
- **Stagger animation too fast** — 50ms delay barely noticeable
- **No hover feedback on macros** — dead zone
- **Ring has no entrance animation** — just appears
- **Sparkline bars don't animate in** — static
- **No press feedback beyond scale** — needs shadow change too

#### 5. PREMIUM DETAILS
- **No subtle texture/noise** — bg is flat #F8F8FA
- **Pill badge looks basic** — needs more refinement
- **Bottom nav too plain** — no active indicator beyond bold
- **Settings icon generic** — no premium touch
- **No dividers or separators** — sections run together

---

## Improvement Plan (Prioritized)

### Phase 1: Shadows & Depth System (HIGH IMPACT)
- [ ] 1.1 Create 4-tier elevation system in CSS:
  - `shadow-elevated-0` — flush (macros inset)
  - `shadow-elevated-1` — subtle lift (meal cards)
  - `shadow-elevated-2` — medium lift (hero section, sparkline)
  - `shadow-elevated-3` — high lift (modals, active states)
- [ ] 1.2 Hero section: stronger bottom shadow + subtle inner radial gradient
- [ ] 1.3 Meal cards: upgrade to 3-layer shadow with 1px border-bottom highlight
- [ ] 1.4 Icon wells: stronger inset with visible depth
- [ ] 1.5 Ring track: SVG inner shadow filter (feGaussianBlur + feOffset)

### Phase 2: Typography Upgrade (HIGH IMPACT)
- [ ] 2.1 Calorie number: bump to 48px, add subtle letter-spacing -0.05em
- [ ] 2.2 Meal labels: bump to 15px font-extrabold
- [ ] 2.3 Macro values: add tabular-nums, slight text-shadow
- [ ] 2.4 Section headers: "THIS WEEK" → larger tracking (0.15em), bolder
- [ ] 2.5 "kcal" units: switch to JetBrains Mono for data aesthetic
- [ ] 2.6 Remaining pill: font-mono for the number, semibold for text

### Phase 3: Spacing & Layout Polish (MEDIUM IMPACT)
- [ ] 3.1 Meal cards gap: 2.5 → 3 (12px)
- [ ] 3.2 Hero section: add pt-2 pb-6 for breathing room
- [ ] 3.3 Macros: increase py-3 → py-3.5, add subtle top border
- [ ] 3.4 Sparkline: h-12 → h-14, wider bars
- [ ] 3.5 Overall page padding: px-4 → px-5 for meal section
- [ ] 3.6 Bottom nav: add subtle top shadow instead of border

### Phase 4: Animations & Micro-interactions (MEDIUM IMPACT)
- [ ] 4.1 Ring entrance: animate stroke-dashoffset from full to target (1.2s ease-out)
- [ ] 4.2 Stagger delays: 50ms → 80ms for more visible cascade
- [ ] 4.3 Sparkline bars: animate height from 0 with stagger
- [ ] 4.4 Meal card press: shadow shrinks + slight inset feel
- [ ] 4.5 Number count-up: add subtle scale pulse at end (countPulse)
- [ ] 4.6 Macro cards: subtle hover scale(1.02) + shadow lift

### Phase 5: Premium Details & Polish (REFINEMENT)
- [ ] 5.1 Background: add 1% noise texture overlay (CSS only, no image)
- [ ] 5.2 Hero section: subtle gradient border-bottom (1px gradient line)
- [ ] 5.3 Bottom nav: active tab gets dot indicator or underline bar
- [ ] 5.4 Meal cards: thin left accent line (2px gradient) when has food
- [ ] 5.5 Sparkline today bar: add subtle glow shadow
- [ ] 5.6 Settings gear: subtle ring on hover
- [ ] 5.7 Empty state "Tap to add": animate opacity pulse subtly

---

## CSS Token System (New)

```css
/* Elevation system */
--shadow-0: inset 0 1px 3px rgba(0,0,0,0.06), inset 0 0 0 1px rgba(0,0,0,0.02);
--shadow-1: 0 1px 3px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.04), 0 0 0 1px rgba(0,0,0,0.02);
--shadow-2: 0 2px 4px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06), 0 0 0 1px rgba(0,0,0,0.03);
--shadow-3: 0 4px 8px rgba(0,0,0,0.06), 0 16px 48px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.04);

/* Spacing rhythm */
--space-card-gap: 12px;
--space-section-gap: 20px;
--space-page-x: 20px;

/* Typography scale */
--text-hero: 48px / font-black / -0.05em
--text-value: 22px / font-black / -0.02em
--text-label: 15px / font-extrabold / -0.01em
--text-meta: 10px / font-mono / 0.12em
--text-unit: 9px / font-mono / 0.05em
```

## Files to Modify
1. `frontend/src/index.css` — new shadow system, animations, noise texture
2. `frontend/src/components/shared/CalorieProgressBar.jsx` — ring entrance, bigger number
3. `frontend/src/components/screens/ScreenToday.jsx` — all layout/spacing/shadow changes
4. `frontend/src/App.jsx` — bottom nav upgrade
5. `frontend/tailwind.config.js` — extend shadow tokens

## Execution Order
Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5
(Each phase builds on previous, screenshot & compare after each)
