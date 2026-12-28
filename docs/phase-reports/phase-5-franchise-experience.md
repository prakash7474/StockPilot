# Phase 5 Report — Franchise & Experience Integration

**Status:** Complete
**Scope:** Franchise branch selector and overview, three distinct branch examples, polished supermarket and clothing layouts, mobile patterns, end-to-end store visualization journeys, and final UI review.
**Out of scope (later Sprint 2 work):** Real franchise backend, authentication, server-side persistence, product CRUD, billing, expiry engine, discounts and analytics logic.

All branch summaries, alerts, store configurations and product locations are local demonstration data. No server call is made and no data is sent to a backend.

*Snapshot note: this report describes Phase 5 at completion. Final Sprint 1 verification is in `docs/sprint-reports/sprint-1.md` section 14.*

## Screenshots

Captured from the production build (`npm run build` + `npm run preview`) with headless Chrome device emulation.

### Desktop (1440px)

![Franchise overview with supermarket branch summary, alerts and branch cards](../screenshots/phase-5/franchise-desktop.png)

![Franchise overview switched to the clothing branch with near-expiry note](../screenshots/phase-5/franchise-clothing-desktop.png)

![Clothing store ground-floor plan with racks, children's wear and department list](../screenshots/phase-5/clothing-floor-desktop.png)

![Supermarket ground-floor plan with aisles, shelves and batch-based grocery locations](../screenshots/phase-5/supermarket-floor-desktop.png)

### Tablet (768px)

![Franchise overview on a tablet-width viewport](../screenshots/phase-5/franchise-clothing-tablet.png)

### Mobile (390px)

![Franchise overview on mobile with stacked summary cards](../screenshots/phase-5/franchise-clothing-mobile.png)

![Clothing floor exploration on mobile with floor strip and summary cards](../screenshots/phase-5/clothing-floor-mobile.png)

![Clothing variant details on mobile with back action and sticky selected-variant summary](../screenshots/phase-5/clothing-variant-mobile.png)

![Store overview on mobile with store selector and configuration link](../screenshots/phase-5/store-overview-mobile.png)

## 1. Skill usage

The installed **UI UX Pro Max** skill was applied before coding:

1. Read the existing skill docs used in earlier phases and followed the existing StockPilot design system.
2. Ran focused searches for responsive dashboard/mobile navigation guidance. The search for `"responsive dashboard mobile navigation"` returned no database match, so no specific skill rule is claimed for that query.
3. Used the documented general guidance already applied in Phases 1–4: semantic landmarks, visible labels, 44px-class touch targets, state announcements with `role="status"`, focus-visible styles, responsive layout changes instead of shrinking, and dashed empty states for missing data.
4. Reused existing components instead of adding new ones: `StoreSelector` for the branch selector, `Card`/`CardHeader`, `Badge`, `Button`/`buttonClasses`, `Icon`, `EmptyState`, `FloorPlan` and `ProductImage`.
5. Added no new dependency, no state library and no icon library.

## 2. Implemented screens and states

| Screen / state | Route | Description |
|---|---|---|
| Franchise overview | `/franchise` (aliases: `/branches`, `/franchise/overview`) | Branch selector, selected-branch summary and branch cards. |
| Branch deep link | `/franchise?branch=<branchId>` | Opens the overview with a specific branch selected. |
| Branch summary | `/franchise` selected panel | Branch name, location, type, total products, total floors, inventory health, critical alerts, near-expiry alerts, floors and departments, alert lists, and links into the branch. |
| Branch cards | `/franchise` "All branches" | All three branches with summary counts and actions to show the summary or open the branch. |
| Branch navigation | `/store?store=<storeId>` | Opens the branch Store Overview with the selected store configuration. |
| Floor navigation from overview | `/store/floors/<floorId>?store=<storeId>` | Opens a branch floor directly. |
| Store Overview shortcut | `/store` | "Franchise overview" link plus the existing store selector. |
| Supermarket example | Green Valley Market | Three floors, grocery departments, aisles and shelves, batch-based grocery product locations and near-expiry alerts. |
| Clothing example | Aurelle Apparel | Two floors, men's, women's and children's departments, racks and zones, colour and size variants. |
| Clothing department | Clothing ground floor | Added Children's Wear with racks K1 and K2. |
| Product details from floor | `/store/floors/<floorId>` → `/inventory?product=<sku>` | Zone and inspection product rows open Product Discovery details. |
| Product location back-link | `/inventory?product=<sku>` | "Open floor plan" opens the product's floor with department and zone selected. |

## 3. Three branch examples

| Branch | Location | Store example | Floors | Departments | Total products | Inventory health | Critical alerts | Near-expiry alerts |
|---|---|---|---|---:|---:|---:|---:|---|
| Green Valley Market | Indiranagar, Bengaluru | Supermarket | 3 | 13 | 4,385 | 82.1% At risk | 2 | 4 |
| Aurelle Apparel | Koramangala, Bengaluru | Clothing store | 2 | 9 | 2,970 | 86.9% Healthy | 1 | 0 (clothing does not use expiry dates) |
| Volt Electronics | MG Road, Bengaluru | Electronics store | 4 | 14 | 1,935 | 84.2% At risk | 2 | 0 (electronics are tracked by stock and warranty) |

Switching the branch selector updates the selected summary, floor and department list, alert panels and "Open selected branch" target. The branch cards also update their selected state.

### Distinct visual layouts

- **Supermarket:** floor plans use aisle and shelf blocks with shelf-strip detail. Ground floor shows Produce & Greens, Dairy & Chilled, Bakery and Checkout & Convenience. Batch and expiry information is shown for grocery products.
- **Clothing:** floor plans use rack and zone blocks. The ground floor shows Women's Wear, Ethnic & Festive, Accessories & Bags, Children's Wear and Billing & Alterations. The first floor shows Men's Wear, Denim & Casuals, Footwear and Stockroom. Product details show colour swatches, size stock and variant locations instead of expiry batches.
- **Electronics:** keeps its four-floor display-counter and reserve-stock layout.

## 4. Mobile completion

- **Franchise overview:** branch selector, action buttons, summary cards and branch cards stack into one column; cards use a two-column metric grid at 390px.
- **Product discovery:** selecting a product hides the product list below the `xl` breakpoint, shows a "Back to products" action at the top of details, enlarges colour swatches to 44px, raises size buttons to a 44px minimum height, and adds a sticky selected-variant summary with a "Change product" action.
- **Floor selection:** Store Overview keeps its mobile floor selector, and the floor plan view adds a mobile-only "Quick floor selection" strip above the map.
- **Clothing variants:** colour, size, stock and variant location stay in one stacked panel; the sticky summary shows the selected colour, size and stock.
- **Floor plans:** existing horizontal scrolling inside the floor-plan card is retained; the page itself does not scroll horizontally.

## 5. Connected journeys

### Store visualization journey

`Store Overview` → select floor → `Explore Floor` → `Floor Plan` → select department → select aisle/rack → select product row → `Product Discovery` details with batches or variants → `Open floor plan` returns to the floor with the location selected.

The journey is covered by a test in `frontend/src/test/franchiseOverview.test.tsx`.

### Store builder journey

`Store Overview` → `Configure Store` → Store details → Add Floors → Add Departments → Arrange Layout → Preview → Save configuration.

The journey is covered by a test in `frontend/src/test/storeBuilder.test.tsx`.

## 6. Files created and modified

### Created

| File | Purpose |
|---|---|
| `frontend/src/types/franchise.ts` | `FranchiseBranch`, `FranchiseAlert`, `FranchiseBranchSummary` types. |
| `frontend/src/data/franchiseBranches.ts` | Three branch records, local alerts, near-expiry notes and summary helpers. |
| `frontend/src/pages/Franchise/FranchiseOverviewPage.tsx` | Branch selector, selected summary, alert panels and branch cards. |
| `frontend/src/test/franchiseOverview.test.tsx` | Branch overview, selector switching, branch navigation and store visualization journey tests. |
| `docs/phase-reports/phase-5-franchise-experience.md` | This report. |
| `docs/screenshots/phase-5/*.png` | Production-build screenshots listed above. |

### Modified

- `frontend/src/types/storeLayout.ts` — added `kidswear` department type.
- `frontend/src/data/storeLayoutMeta.ts` — added children's wear label.
- `frontend/src/data/storeLayoutFixtures.ts` — added Children's Wear to the clothing ground floor.
- `frontend/src/data/storeZones/clothingZones.ts` — added two children's wear racks and product rows.
- `frontend/src/components/store/StoreSelector.tsx` — optional `label`, `hint` and `className` props so the same selector serves Store and Branch.
- `frontend/src/components/store/FloorExplorePanel.tsx` — zone and inspection product rows link to Product Discovery details.
- `frontend/src/pages/Product/ProductDiscoveryPage.tsx` — mobile detail-first layout, back action, larger variant targets, sticky variant summary and "Open floor plan" link.
- `frontend/src/components/store/StoreVisualization.tsx` — mobile quick-floor selector strip.
- `frontend/src/components/store/StoreHeader.tsx` — "Franchise overview" link.
- `frontend/src/utils/storeRoutes.ts` — helpers for product details and floor-location links.
- `frontend/src/App.tsx` — Franchise routes and aliases.
- `frontend/src/data/navigation.ts` — sidebar "Franchise" item.
- `frontend/src/types/index.ts` — exports franchise types.
- `frontend/src/test/storeOverview.test.tsx` — clothing count updated from 8 to 9 departments.
- `frontend/src/test/storeBuilder.test.tsx` — added the Store Overview → builder → save journey test.

## 7. Final engineering review

- **Component consistency:** reused `StoreSelector`, `FloorPlan`, `ProductImage`, `Card`, `Badge`, `Button`, `Icon` and `EmptyState`. No duplicate selector or floor-plan implementation was added.
- **Navigation:** franchise routes, aliases, sidebar item, branch links, floor links, product links and the back-to-floor link were added and tested.
- **Accessibility:** branch selector has a visible label and hint; branch cards use `aria-label`; selected state uses `aria-pressed`; the selected summary announces with `role="status"`; mobile variant summary has a labelled region; touch targets were enlarged for swatches and sizes.
- **Typography and spacing:** existing token scale, card padding and rounded-card conventions are preserved.
- **Colours:** existing emerald, amber and coral semantic tones are used; no new colour tokens were added.
- **Responsive layouts:** verified at 1440, 768 and 390 pixels. No page-level horizontal overflow.
- **Performance:** no new dependency; production build succeeds. The existing Recharts chunk-size warning remains and was not introduced by this phase.
- **Empty and error states:** branch with no floors, no critical alerts and no near-expiry alerts each have a dashed empty state; product search and floor selection keep their existing empty states.
- **TypeScript safety:** strict type-check passes with 0 errors.

## 8. Checks executed

All commands ran in `frontend/`.

| Check | Command | Result |
|---|---|---|
| TypeScript | `npm run type-check` | Pass, 0 errors |
| ESLint | `npm run lint` | Pass, 0 errors/warnings |
| Vitest | `npm test` | Pass — 10 files, 75 tests at Phase 5 completion; 11 files, 87 tests after the final audit |
| Production build | `npm run build` | Pass (existing Recharts chunk-size warning) |
| Live run + visual review | `npm run preview` + headless Chrome capture | Pass — desktop, tablet and mobile screenshots reviewed |

### New and updated tests

- Franchise overview lists three branches and the selected summary.
- Branch selector switches summary configuration and alert text, and announces the selected branch.
- Opening a branch from the overview loads the correct store configuration.
- Store visualization journey connects floor selection, floor plan, department, aisle, product and product details.
- Store builder journey connects Store Overview, Configure Store, floors, departments, layout, preview and local save.
- Existing store overview tests were updated for the new Children's Wear department.

## 9. Responsive verification

Measured in headless Chrome against the production build with device emulation:

| Screen | Viewport | `innerWidth` | `scrollWidth` | Page overflow |
|---|---|---:|---:|---|
| Franchise overview | 1440 | 1440 | 1425 | No |
| Franchise overview | 768 | 768 | 753 | No |
| Franchise overview | 390 | 390 | 390 | No |
| Clothing floor exploration | 390 | 390 | 390 | No |
| Clothing variant details | 390 | 390 | 390 | No |
| Store overview | 390 | 390 | 390 | No |

## 10. Limitations

- All branch, alert and inventory data is local demonstration data. There is no live franchise backend.
- Store Builder saves remain in browser `localStorage` only and do not overwrite the demonstration fixtures.
- Near-expiry alerts are not shown for clothing or electronics; those formats show an explanatory note instead.
- The existing Recharts main-chunk size warning is unchanged.
