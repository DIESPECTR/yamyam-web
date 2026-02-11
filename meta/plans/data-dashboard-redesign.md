---
SECTION_ID: plans.data-dashboard-redesign
TYPE: plan
STATUS: in_progress
PRIORITY: high
---

# ScreenToday → Data Dashboard Redesign

GOAL: Transform ScreenToday from "poster with ring" into compact data dashboard
TIMELINE: This session

## Target Layout

```
┌──────────────────────────────┐
│ △ YAMYAM        10.02  ⚙   │  32px header, mark + inline text
│──────────────────────────────│
│     1240 / 1800 kcal        │  Big numeric progress
│     ████████████░░░░  69%   │  Horizontal progress bar
│──────────────────────────────│
│  P 45g     F 32g     C 120g │  Macros inline
│──────────────────────────────│
│ ☕ Breakfast    320 kcal  >  │  
│ 🍴 Lunch       + ADD     >  │  Vertical tappable list
│ 🍕 Dinner      + ADD     >  │  (not 2x2 grid)
│ 🥕 Snack       + ADD     >  │
└──────────────────────────────┘
```

## Task Checklist

### Phase 1: Logo — New `inline` variant
- [x] 1.1 Add `variant="inline"` to YamYamLogo — single row: split-A mark (28px) + "YAMYAM" text
- [x] 1.2 Verify rendering in browser

### Phase 2: Calorie Progress — Numeric + Bar
- [x] 2.1 Create `CalorieProgressBar` component
  - Big number: `1240 / 1800 kcal`
  - Horizontal bar with purple→pink gradient fill
  - "560 left" or "120 over" label
  - ~80px total height (vs 200px ring)
- [x] 2.2 Verify rendering

### Phase 3: ScreenToday Layout Rewrite
- [x] 3.1 Header: inline logo + date + settings in one row
- [x] 3.2 Replace CalorieProgress ring → CalorieProgressBar
- [x] 3.3 Macros bar — keep but tighten spacing
- [x] 3.4 Meal cards → vertical list with clear add actions
- [x] 3.5 Remove motivation quote
- [x] 3.6 Verify all 4 meals visible without scroll

### Phase 4: Polish
- [x] 4.1 Spacing, typography, colors check
- [x] 4.2 Hover/active states on meal rows
- [x] 4.3 Screenshot & compare with target layout
- [ ] 4.4 Update nwyr25-redesign plan

## Success Criteria
- [ ] All content visible without scroll on 667px viewport
- [ ] Logo takes ≤40px height
- [ ] Calorie info takes ≤80px height
- [ ] All 4 meal types visible and tappable
- [ ] NWYR25 style maintained (B&W, Inter Black, purple→pink accent)
