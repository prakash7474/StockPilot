# Phase 2 Report — Interactive Floor Exploration

**Status:** Complete
**Scope:** Top-down floor exploration experience connected to the Phase 1 Store Overview: floor navigation, 2D floor plans, aisle/rack/shelf/counter/storage locations, department and location selection, stock-status visuals and legend, breadcrumb navigation and responsive behaviour.
**Delivered by later phases:** Product Discovery (Phase 3, `/inventory`), Store Builder (Phase 4, `/store-builder`) and Franchise overview (Phase 5, `/franchise`). Backend data and authentication remain out of scope. The Phase 1 isometric overview page is unchanged.

*Snapshot note: this report describes Phase 2 at completion. Final Sprint 1 verification is in `docs/sprint-reports/sprint-1.md` section 14.*

All store layouts, departments, locations and inventory figures are demonstration data from local fixtures. The frontend does not call a backend.

## Screenshots

Captured from the production build (`npm run build` + `npm run preview`) with headless Chrome.

### Desktop (1440px)

![Floor exploration overview with four departments and the floor plan](../screenshots/phase-2/desktop-overview.png)

![Department selected: Produce & Greens with its locations](../screenshots/phase-2/desktop-department.png)

![Location inspected: Aisle P1 · Fruits with sampled products](../screenshots/phase-2/desktop-aisle.png)

### Tablet (768px)

![Tablet layout with the floor plan and details stacked](../screenshots/phase-2/tablet-overview.png)

### Mobile (390px)

![Mobile layout with stacked cards and a scrollable floor plan](../screenshots/phase-2/mobile-overview.png)

## 1. Skill usage

The installed **UI UX Pro Max** skill (`.agents/skills/ui-ux-pro-max/`) was reused before design and coding:

1. Loaded `SKILL.md` and `references/pro-rules.md` and confirmed the skill is installed.
2. Reused the Phase 1 design system rather than redesigning: App Shell (Sidebar + detail panel), Minimalism & Swiss Style, deep emerald brand tokens (`primary-*`), warm neutral canvas, 1px borders, semantic status badges.
3. Reused the existing Inter typography and the shared inline SVG icon family; no new icon dependency.
4. Applied the UX guidance already established in Phase 1: semantic HTML buttons with `aria-pressed`, visible focus rings, 44px-class targets, `role="status"` live region for dynamic updates, colour never being the only signal (legend, badges with text, location lists), and the global `prefers-reduced-motion` rule in `index.css`.
5. Ran focused searches for the new concerns: `style` (data-dense dashboard), `ux` (Focus States, Focus Not Obscured, Touch Target Size, Compact Control Semantics) and `--stack react` (semantic HTML, `aria-live`).

No new dependency or state library was added. The UI uses the existing React, TypeScript, Tailwind, React Router and shared primitives.

## 2. Implemented screens and states

| Screen / state | Route | Description |
|---|---|---|
| Floor exploration overview | `/store/floors/:floorId` | Breadcrumbs, store and floor identity, three summary metrics, floor switcher, 2D floor plan and "Explore this floor" overview panel listing departments. |
| Department selected | `/store/floors/:floorId?dept=…` | Department highlighted on the map; panel shows name, description, product count, inventory value, locations with health badges, Inspect department and Back to floor. |
| Location inspected | `/store/floors/:floorId?dept=…&zone=…` | Location highlighted on the map; panel shows type, location, sampled products with stock status, and Back to department. |
| Floor switcher | same route, `floor` in path | Switches floor by route; selection state resets to the new floor's overview. |
| Back to Store Overview | link to `/store` | Returns to the Phase 1 overview with the same store and floor selected. |

State lives in the URL query string (`store`, `dept`, `zone`) plus the floor id in the path, so selections are deep-linkable and browser Back/Forward restore previous states. An unknown `store`, `dept` or `zone` id falls back gracefully to the floor overview.

## 3. Components and files

### Created

| File | Purpose |
|---|---|
| `frontend/src/types/storeLayout.ts` (extended) | `ZoneType`, `ZoneProduct`, `FloorZone`, and `zones` on `Floor`. |
| `frontend/src/data/storeLayoutMeta.ts` (extended) | `zoneTypeLabels`. |
| `frontend/src/styles/tokens.ts` (extended) | `planColors`, `planHealthColors`. |
| `frontend/src/utils/floorPlan.ts` | Pure helpers: zone status (worst of sampled products), department/zone ordering, zone location text, plan rectangle geometry. |
| `frontend/src/utils/storeRoutes.ts` | `floorExploreHref`, `storeOverviewHref`, `findStoreByFloorId`, `findStoreAndFloor` (later extended in Phase 3 and 5 with product and floor-location links). |
| `frontend/src/data/storeZones/*` | Zone definitions for all 9 floors across 3 stores (about 77 zones, 154 sampled products). |
| `frontend/src/data/storeLayoutFixtures.ts` (extended) | `attachZones` merges zones into `DEMO_STORES`. |
| `frontend/src/components/store/StockHealthLegend.tsx` | Reusable stock-status legend (also used by Phase 1 `StoreVisualization`). |
| `frontend/src/components/store/FloorPlan.tsx` | 2D plan: department and zone buttons with `aria-pressed`, health borders and fills, sampled-product stripes. |
| `frontend/src/components/store/FloorPlanCard.tsx` | Card frame, scroll hint and legend. |
| `frontend/src/components/store/FloorExploreHeader.tsx` | Breadcrumbs, identity, stats, floor switcher, back link. |
| `frontend/src/components/store/FloorExplorePanel.tsx` | Overview, department, zone and inspection views. |
| `frontend/src/pages/Store/FloorExplorePage.tsx` | Page composition and URL state handling. |
| `frontend/src/test/floorExploration.test.tsx` | 18 tests: navigation, plan interaction, data/model helpers. |

### Modified

- `frontend/src/App.tsx` — renders `FloorExplorePage` at `/store/floors/:floorId`; removed the old placeholder page.
- `frontend/src/components/layout/Topbar.tsx` — active store resolves from the floor id in the path when the query lacks `store`.
- `frontend/src/components/store/StoreVisualization.tsx` — uses the shared `StockHealthLegend`.
- `frontend/src/test/storeOverview.test.tsx` — updated expectations to the real exploration page.

## 4. Design decisions

- **CSS-positioned HTML buttons over a blueprint grid, not a 3D engine.** Each department and zone is a native `<button>` with `aria-pressed`, a visible focus ring and keyboard support. No canvas or WebGL.
- **Zone stock status is the worst status among its sampled products; department status comes from the existing fixture field.** Colour is never the only signal: the legend, badges with text, location lists and sampled-product dots repeat the status.
- **Selection state lives in the URL.** `store`, `dept` and `zone` are query params; the floor id is the path. Deep links restore state and browser navigation works.
- **Inspection view is local `useState`.** The inspect action shows a sampled-product view without changing the URL, so Back to department returns to the location list.
- **Topbar store chip resolves the store from the floor id.** When navigating to `/store/floors/:floorId` without `store`, the chip still shows the owning store.
- **Responsive behaviour.** Desktop: full map plus a sticky details panel. Tablet and mobile: stacked cards. The floor plan keeps a minimum width inside its own horizontal scroller with a visible hint; the page itself does not scroll horizontally.
- **Dynamic models.** Custom department names, multiple retail formats (supermarket, clothing, electronics) and different floor counts are all fixture-driven; no fixed counts or names are hard-coded in the components.

## 5. Checks executed

All commands ran in `frontend/`.

| Check | Command | Result |
|---|---|---|
| TypeScript | `npm run type-check` | Pass, 0 errors |
| ESLint | `npm run lint` | Pass, 0 errors/warnings |
| Vitest | `npm test` | Pass — 7 files, 58 tests (40 existing + 18 new) |
| Production build | `npm run build` | Pass — built in ~5s; chunk-size warning for the existing Recharts bundle only |
| Live run + visual review | `npm run preview -- --port 4173` + headless Chrome capture | Pass — 5 screenshots reviewed |

### New tests (`src/test/floorExploration.test.tsx`)

- Header identity, stats, floor switcher and back link render for the default store.
- Selecting a department highlights the map button, updates the panel, shows the live status text, and Inspect department shows sampled products.
- Selecting a location highlights the map button and shows the sampled-product list and Back to department.
- Back to floor and Back to department reset the selection.
- URL restore for department and location; unknown ids fall back to the overview.
- Four-floor electronics store renders and resolves its owning store from the floor id.
- Clothing store renders two floors and the expected departments.
- Health legend labels and zone status (worst of sampled products) helpers.
- Plan geometry helpers: department and zone ordering, zone location text, rectangle coordinates.

## 6. Responsive and overflow verification

Measured in headless Chrome against the production build via the Chrome DevTools Protocol.

| Viewport | innerWidth | document scrollWidth | Horizontal overflow | Result |
|---|---|---|---|---|
| Mobile | 390 | 390 | No | Header, summary, legend and floor panel stack; the plan scrolls sideways inside its card only, with a visible hint. |
| Tablet | 768 | 753 | No | Two-row summary, full-width plan, details below. |
| Desktop | 1440 | 1425 | No | Two-column layout with a sticky details panel beside the plan. |

Interactive state was also verified in the browser: selecting Produce & Greens set `aria-pressed="true"` on its button and changed the panel heading to "Produce & Greens"; selecting Aisle P1 · Fruits added a second pressed button and showed the sampled products.

## 7. Limitations

- All figures are demo fixtures; no backend, no persistence.
- Floor selection and store selection live in the URL, but there is no service worker or server fallback for deep links in production hosting; the SPA server must rewrite unknown paths to `index.html`.
- The floor plan uses a fixed minimum width on small screens; an extremely large floor grid would make the internal scroller longer rather than shrinking text further.
- Sampled products are a small subset and link to Product Discovery details (Phase 3). Product editing is not implemented.
- No dark theme (the existing app has none).