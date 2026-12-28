# Phase 1 Report — Interactive Store Overview

**Status:** Complete
**Scope:** Store Overview page with a 2.5D isometric multi-floor store model, floor selection, floor overview state and demonstration store configurations.
**Delivered by later phases:** Floor Exploration (Phase 2, `/store/floors/:floorId`), Product Discovery (Phase 3, `/inventory`), Store Builder (Phase 4, `/store-builder`) and Franchise overview (Phase 5, `/franchise`). Backend data and authentication remain out of scope. Other future-sprint sidebar modules stay clearly labelled placeholders.

*Snapshot note: this report describes Phase 1 at completion. Final Sprint 1 verification is in `docs/sprint-reports/sprint-1.md` section 14.*

All store layouts and inventory figures are demonstration data from local fixtures. The frontend does not call a backend.

## Screenshots

Captured from the production build (`npm run build` + `npm run preview`) with headless Chrome and device emulation.

### Desktop (1440px)

![My Store overview with three-floor supermarket model](../screenshots/phase-1/desktop-overview.png)

![Mezzanine floor selected, with departments and floor details](../screenshots/phase-1/desktop-floor-selected.png)

![Clothing store configuration with two floors](../screenshots/phase-1/desktop-clothing-store.png)

![Electronics store configuration with four floors](../screenshots/phase-1/desktop-electronics-four-floors.png)

### Tablet (768px)

![Tablet layout with Ground Floor selected](../screenshots/phase-1/tablet-floor-selected.png)

### Mobile (390px)

![Mobile overview](../screenshots/phase-1/mobile-overview.png)

![Mobile selected floor state](../screenshots/phase-1/mobile-floor-selected.png)

## 1. Skill usage

The installed **UI UX Pro Max** skill (`.agents/skills/ui-ux-pro-max/`) was used before design and coding:

1. Loaded `SKILL.md` through the skill loader and confirmed the skill is installed and its search script runs.
2. Read `references/quick-reference.md` (all rule categories) and `references/pro-rules.md` (pre-delivery checklist).
3. Ran the design-system workflow:
   - First query (`premium retail SaaS inventory store visualization emerald --design-system`) returned **Liquid Glass** with dark + gold and serif headings. That did not fit the brief (emerald, light neutral, professional SaaS), so, as the skill's query contract requires, the query was retried.
   - Retry (`internal inventory operations dashboard retail analytics --design-system --density 7 --variance 3`) returned **App Shell (Sidebar + detail panel)**, **Minimalism & Swiss Style**, data-dense dashboard guidance, fixed 1px borders, semantic status badges and high-contrast neutral surfaces.
4. Ran focused domain searches: `style` (data-dense dashboard), `color` (emerald + neutral), `typography`, `product` (Inventory & Stock Management → Flat Design + Minimalism, functional neutral + status colours), `ux` (Compact Control Semantics, Focus States, Focus Not Obscured, Touch Target Size) and `--stack react` (semantic HTML, `aria-live` for dynamic updates).
5. Applied the guidance that matches the StockPilot brand:
   - App-shell layout: isometric model card plus a detail panel.
   - Minimalism & Swiss Style at high data density: neutral warm canvas, white cards, crisp borders, generous spacing scale, no decorative gradients.
   - Deep emerald brand (`primary-*` tokens) and purposeful status colours (healthy / at risk / low stock / critical) from the existing design tokens.
   - Existing Inter typography and one consistent inline SVG icon family (three new stroke icons added: `layers`, `activity`, `compass`).
   - Semantic floor buttons with `aria-pressed`, visible focus rings, 44px-class summary targets, and a polite live region announcing floor changes.
   - Color is never the only signal: legend, floor product counts, health badges with text, and the department list all repeat the status.
   - Reduced motion is respected by the global `prefers-reduced-motion` rule in `index.css`.

No new dependency or state library was added. The UI uses the existing React, TypeScript, Tailwind, React Router and shared primitives.

## 2. Implemented screens and states

| Screen / state | Route | Description |
|---|---|---|
| Store Overview | `/store` | "My Store" heading, store name and location, store selector, Configure Store action, five summary metrics, isometric store model and "Store at a glance" detail panel. |
| Store type demonstration / selector | `/store` (Store select) | Native, labelled selector with three demonstration configurations: Supermarket (3 floors, 13 departments), Clothing store (2 floors, 9 departments including Children's Wear from Phase 5), Electronics store (4 floors, 14 departments). Switching resets the selected floor. |
| Selected Floor Overview | `/store?store=…&floor=…` | Highlights and lifts the chosen floor, dims the others and swaps the detail panel to floor name, purpose, floor number, product count, stock health, department list with health badges, Explore Floor and Back to store overview. |
| Floor exploration | `/store/floors/:floorId` | Target of Explore Floor. Opens the top-down floor plan and location inspection from Phase 2 (see `phase-2-floor-exploration.md`). |

Search, notifications and the user profile remain in the existing global Topbar. The Topbar store chip follows the store selected on `/store`. Other sidebar routes are still clearly labelled Sprint 2–6 placeholders.

State lives in the URL query string (`store`, `floor`), so floors are deep-linkable and browser Back/Forward restore previous selections. An unknown `store` or `floor` id falls back to the default supermarket overview without an error.

## 3. Components and files

### Created

| File | Purpose |
|---|---|
| `frontend/src/types/storeLayout.ts` | `StoreLayout`, `Floor`, `FloorGrid`, `Department`, `DepartmentPlacement`, `StoreType`, `DepartmentType`, `FloorSummary`, `StoreSummary`. |
| `frontend/src/data/storeLayoutFixtures.ts` | Centrally managed `DEMO_STORES` (supermarket, clothing, electronics), `DEFAULT_STORE_ID`, `findStoreById`. |
| `frontend/src/data/storeLayoutMeta.ts` | Presentation labels for store formats and department types (full label for lists, short map label for the model). |
| `frontend/src/utils/storeLayout.ts` | Pure aggregation: product-weighted health percent/status, `getFloorSummary`, `getStoreSummary`, `healthFromPercent`. |
| `frontend/src/utils/isometric.ts` | Pure geometry: 2:1 isometric projection, slab/box faces, labels, bounds, stacked floor offsets, guide lines, `buildIsoDiagram`. |
| `frontend/src/components/store/StoreHeader.tsx` | "My Store" header, store identity, format/floor/department meta, selector and Configure Store link. |
| `frontend/src/components/store/StoreSelector.tsx` | Accessible store selector with helper text. |
| `frontend/src/components/store/StoreSummary.tsx` | Five derived summary cards. |
| `frontend/src/components/store/StoreVisualization.tsx` | Card frame, blueprint grid backdrop, legend, empty state and mobile scroll hint. |
| `frontend/src/components/store/StoreIsometric.tsx` | SVG 2.5D model with one real HTML button per floor. |
| `frontend/src/components/store/FloorDetailPanel.tsx` | Overview content ("Store at a glance" + floor directory) and selected floor content. |
| `frontend/src/pages/Store/StoreOverviewPage.tsx` | Page composition and URL state handling. |
| `frontend/src/pages/Store/FloorExplorePlaceholderPage.tsx` | Phase 2 placeholder for Explore Floor. Removed in Phase 2 and replaced by `FloorExplorePage.tsx`. |
| `frontend/src/test/storeOverview.test.tsx` | 16 tests: configurations, floor counts, selection, details, keyboard, deep link, navigation, utilities, geometry. |

### Modified

- `frontend/src/types/index.ts` — export store layout types.
- `frontend/src/types/ui.ts`, `frontend/src/components/ui/Icon.tsx` — `layers`, `activity`, `compass` icons.
- `frontend/src/styles/tokens.ts` — `isoHealthColors` (shaded box faces per stock health) and `isoFloorColors`.
- `frontend/src/data/navigation.ts` — new "My Store" sidebar item (`/store`).
- `frontend/src/App.tsx` — `/store` and `/store/floors/:floorId` routes; placeholders skip `/store`.
- `frontend/src/components/layout/Topbar.tsx` — store chip reads the active demonstration store from the URL.

### Architecture

```text
fixtures + meta (data/) ──► aggregation (utils/storeLayout.ts) ──► StoreSummary / FloorDetailPanel
store.floors ──► buildIsoDiagram (utils/isometric.ts) ──► StoreIsometric (SVG + floor buttons)
URL query (store, floor) ──► StoreOverviewPage ──► children via props
```

Business data (`StoreLayout` fixtures) is separate from presentation. The visualization renders only from the supplied floors, grids and department placements — no fixed floor count, department names, categories or supermarket-only assumptions are in the components.

## 4. Design decisions

- **SVG + absolute HTML buttons instead of a 3D engine.** The isometric projection is a small pure function (2:1 dimetric). No new dependency, no canvas, no WebGL. The SVG scales through a `viewBox` with a computed `aspectRatio`.
- **Floors are datatype-driven.** Each floor has `{ columns, rows }` and each department has `{ x, y, width, depth }`. Stacking, viewBox size, slab faces, labels and click targets all derive from those values. Adding a floor or changing the grid needs fixture changes only.
- **Accessible interaction model.** The drawing is `aria-hidden`. Each floor has a transparent native `<button>` overlay with an accessible name ("Ground Floor, 4 departments, 1,090 products, stock health: healthy"), `aria-pressed`, a visible focus ring and hover/focus-driven highlight in the SVG. Overlay bounds are computed to never overlap (unit-tested), so keyboard focus order matches the visual floor order.
- **Selection feedback is redundant.** Selected floor: lifted 6px, emerald slab stroke and tint, full opacity, emerald marker beside its label. Other floors dim to 60%. The detail panel and a `role="status"` live region announce the change.
- **Stock health is derived, not hardcoded.** Store and floor health = product-weighted score (healthy 1.0, at-risk 0.7, low 0.4, critical 0.1) mapped to ≥85 healthy, ≥70 at risk, ≥50 low, <50 critical. The same status colours and labels as the existing dashboard are reused.
- **Status colours with shape/text backups.** Department boxes are coloured and shaded by health (top/left/right faces). The legend, floor product counts with status dot, department badges and list text repeat the status.
- **Premium architectural styling.** Warm canvas, white cards, 1px lines, subtle blueprint grid behind the model, dashed vertical guide lines linking stacked floors, slab thickness and soft floor shadows. Emerald is reserved for brand, selection and primary actions.
- **Responsive behaviour.** The detail panel stacks under the model until `xl` (1280px), where it becomes a two-column layout with a sticky panel. The summary strip goes 2 → 3 → 5 columns. On narrow screens the model keeps a minimum width inside its own horizontal scroller with a visible hint; the page itself does not scroll horizontally.
- **Future work stays labelled.** Configure Store opens the Store Builder (Phase 4, `/store-builder`). Explore Floor opens the Floor Exploration page (Phase 2, `/store/floors/:floorId`), which keeps the floor context in its back link. Remaining future-sprint sidebar modules stay labelled placeholders.

## 5. Checks executed

All commands ran in `frontend/` on Node 24.16.0 and npm 11.13.0.

| Check | Command | Result |
|---|---|---|
| TypeScript | `npm run type-check` | Pass, 0 errors |
| ESLint | `npm run lint` | Pass, 0 errors/warnings |
| Vitest | `npm test` | Pass — 6 files, 40 tests (24 existing + 16 new) |
| Production build | `npm run build` | Pass — built in ~5s; chunk-size warning for the existing Recharts bundle only |
| Live run + visual review | `npm run preview -- --port 4173` + headless Chrome capture | Pass — 7 screenshots reviewed |

### New tests (`src/test/storeOverview.test.tsx`)

- Supermarket renders 3 floors, 13 departments and every summary metric matches the fixture-derived values.
- Switching to the clothing store renders 2 floors, "Clothing store · 2 floors · 8 departments", no Upper Floor and the clothing overview text.
- Switching to the electronics store renders 4 floors including Third Floor.
- Unknown store/floor query ids fall back to the default supermarket overview.
- Selecting a floor sets `aria-pressed`, shows name, purpose, product count, health percent, all department names, Explore Floor and the live status text; Back to store overview resets the state.
- Selecting another floor replaces the previous details.
- Keyboard selection: focus a floor button and press Enter.
- Deep link `/store?store=aurelle-apparel&floor=aa-first` restores store and selected floor.
- Explore Floor navigates to the Phase 2 placeholder and its back link returns with the floor still selected.
- Unknown floor route shows the not-found state.
- Configure Store opens the Settings placeholder (Planned · Sprint 2).
- Sidebar link reaches My Store and is marked `aria-current="page"`.
- `healthFromPercent` thresholds; store summary aggregation for all three stores; `buildIsoDiagram` produces finite geometry, non-overlapping floor click targets, taller diagrams for taller stacks, and an empty diagram for zero floors.

## 6. Responsive and overflow verification

Measured in headless Chrome against the production build. `innerWidth` includes the vertical scrollbar, so a slightly smaller `scrollWidth` means no horizontal overflow.

| Viewport | innerWidth | document scrollWidth | Horizontal overflow | Result |
|---|---|---|---|---|
| Mobile | 390 | 390 | No | Header, summary, legend and floor panel stack cleanly; the model scrolls sideways inside its card only. |
| Tablet | 768 | 753 | No | Two-row summary (3 + 2), model full width, floor panel below. |
| Desktop | 1440 | 1425 | No | Two-column layout; detail panel sticky beside the model. |

Interactive state was also verified in the browser: clicking the "Mezzanine" floor button updated the URL to `/store?floor=gv-mezzanine`, set `aria-pressed="true"` on Mezzanine only, and changed the panel heading to "Mezzanine".

Observed and deliberately kept: on mobile the floor labels at the right of the model need a short sideways scroll; the floor directory (overview state) and the detail panel (selected state) provide the same floor information without scrolling.

## 7. Limitations

- All figures are demo fixtures; no backend, no persistence.
- Floor selection and store selection live in the URL, but there is no service worker or server fallback for deep links in production hosting; the SPA server must rewrite unknown paths to `index.html`.
- Explore Floor now opens the Floor Exploration page delivered in Phase 2.
- The 2.5D model shows departments only; aisles, shelves and product pins are not in Phase 1.
- No dark theme (the existing app has none).
- The model uses a fixed 2:1 isometric projection and a minimum on-screen width on phones; an extremely large floor grid would make the internal scroller longer rather than shrinking text further.
