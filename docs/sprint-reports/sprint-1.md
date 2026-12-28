# Sprint 1 Report — UI Foundation & Dashboard

**Status:** Complete  
**Scope:** Frontend application shell, design system and interactive demo dashboard.  
**Out of scope:** Authentication, product CRUD, stock transactions, billing, expiry engine, discounts and analytics logic. Those remain for later sprints.

All dashboard figures and lists are demonstration data from local fixtures. The frontend does not call a backend in Sprint 1.

**Final status:** The report was updated after the Phase 1–5 store visualization work. Sections 13 and 14 describe the final implementation and verification; earlier sections record the initial dashboard increment.

## Screenshots

Captured from the running Vite dev server with headless Chrome device emulation.

### Desktop (1440px)

![StockPilot dashboard on desktop](../screenshots/dashboard-desktop.png)

### Mobile (390px)

![StockPilot dashboard on mobile](../screenshots/dashboard-mobile.png)

## 1. Implemented components

### Layout

- `components/layout/AppShell.tsx` — page frame, skip link, routed content, sidebar state.
- `components/layout/Sidebar.tsx` — desktop sidebar (collapsible, state saved in `localStorage`) and mobile navigation drawer (`role="dialog"`, Escape and outside-click close, body scroll lock).
- `components/layout/Topbar.tsx` — mobile menu button, current page label, search, event controls, store display, notification and profile menus.
- `components/layout/NotificationMenu.tsx` — notification dropdown with unread indicator and working "Mark all as read".
- `components/layout/ProfileMenu.tsx` — demo profile dropdown with link to the Settings placeholder.

### Dashboard

- `pages/Dashboard/DashboardPage.tsx` — composes the dashboard and handles loading, error, empty and success states.
- `components/dashboard/WelcomeHeader.tsx` — title, description, current date, store name and date-range filter.
- `components/dashboard/KpiCard.tsx` and `KpiGrid.tsx` — six KPI cards with icon, value, label, tone and context.
- `components/dashboard/SalesChart.tsx` — Recharts area chart of daily revenue with tooltip, axis formatting, range switching and summary (total, daily average, best day).
- `components/dashboard/InventoryHealth.tsx` — segmented stock-health bar with counts, percentages and category explanations.
- `components/dashboard/RiskAlerts.tsx` — prioritised expiry and stock-risk alert list.
- `components/dashboard/TopProducts.tsx` — top-selling products for the last 7 days.
- `components/dashboard/QuickActions.tsx` — five quick actions that navigate to real routes or scroll to the alert section.
- `components/dashboard/DashboardSkeleton.tsx` — loading skeleton with `role="status"`.

### Shared components

- `components/common/SearchField.tsx` — product search by name, SKU and category. Shows results, a no-results state and Escape-to-close. Results open the Inventory placeholder with the query.
- `components/common/DateRangeFilter.tsx` — accessible 7 / 14 / 30 day segmented control.
- `components/common/AlertItem.tsx` — renders grocery alerts with batch and expiry data, and clothing alerts with inventory age and seasonal notes. Clothing never shows an expiry date.
- `components/common/ProductSummaryItem.tsx`
- `components/common/StatusBadge.tsx`
- `components/common/ChartCard.tsx`
- `components/common/EmptyState.tsx`
- `components/common/ErrorState.tsx`
- `components/ui/` — `Icon`, `Card` + `CardHeader`, `Badge`, `Button`, `Skeleton`, `Menu` primitives.

### Pages

- `pages/Dashboard/DashboardPage.tsx`
- `pages/Placeholder/PlaceholderPage.tsx` — clearly labelled future-sprint page with search/action context and a link back.
- `pages/Placeholder/NotFoundPage.tsx`

## 2. UI architecture

```text
frontend/src/
├── components/
│   ├── common/      reusable domain/UI components (search, alert, chart card, states)
│   ├── dashboard/   dashboard sections
│   ├── layout/      app shell, sidebar, topbar, menus
│   └── ui/          primitives (card, badge, button, icon, skeleton, menu)
├── data/            demo fixtures and dashboard builder
├── hooks/           useDashboardOverview, useDismiss
├── pages/           Dashboard, Placeholder
├── services/        DashboardService + apiClient
├── styles/          tokens for charts and health colours
├── test/            Vitest setup, render helper and tests
├── types/           navigation, inventory and dashboard contracts
└── utils/           currency, date, inventory and className helpers
```

Data flows in one direction:

`demo fixtures (data/) → DashboardService (services/) → useDashboardOverview (hooks/) → DashboardPage → presentational components`

Components do not import fixtures directly, except the Topbar which receives demo products as props from `AppShell`.

## 3. Design decisions and key engineering choices

- **Design tokens first.** Colours, font, radius and shadows live in `tailwind.config.ts`; JavaScript-only tokens (chart colours, health colours, layout sizes) live in `styles/tokens.ts`. A palette change happens in one place.
- **Warm neutral canvas with deep emerald primary.** The canvas is `#f6f5f1`, surfaces are white, and emerald is used for primary actions and positive states. Amber and coral are reserved for risk. This keeps meaning clear and avoids decorative gradients.
- **No icon or utility library added.** A small inline SVG icon set (`ui/Icon.tsx`) avoids an extra package and keeps the bundle smaller. `cn()` is a 5-line helper instead of adding `clsx`.
- **No global state library.** The dashboard has one data hook and a few local UI states. React state is enough.
- **Data and presentation are separated.** `DashboardService` is an interface with `DemoDashboardService` (default) and `ApiDashboardService` (uses `apiClient` and is selected only when `VITE_DATA_SOURCE=api`). Sprint 2 can swap the data source without rewriting components.
- **Fixtures compute dates relative to today.** Sales cover the last 30 days ending today, and expiry dates use day offsets. The demo stays current instead of going stale.
- **Grocery and clothing alerts use different data models.** `RiskAlert` is a discriminated union on `kind`. The type system prevents a clothing item from having an expiry date.
- **Loading, error, empty and no-results states are real components.** The error state has a retry action, and the hook cancels stale requests.
- **Accessibility is built into the primitives.** Semantic landmarks, a skip link, `NavLink` active state, visible `:focus-visible` outlines, labelled controls, `aria-expanded`/`aria-controls` on dropdown triggers, Escape handling, and a `prefers-reduced-motion` rule in `index.css`.
- **Charts are disabled for animation** (`isAnimationActive={false}`) for faster first paint and to respect reduced motion.
- **Responsive behaviour uses layout changes, not shrinking.** Sidebar becomes a drawer below `lg`. KPI grid goes 1 → 2 → 3 columns. Charts stack above the health card and alerts above top sellers. The topbar search collapses into a toggleable row on small screens.

## 4. Demo-data structure

| File | Contents |
|------|----------|
| `data/dashboard.ts` | KPI values, 30-day deterministic sales series, inventory health totals, overview builder and cache |
| `data/products.ts` | 14 sample products across grocery, dairy, bakery, beverages and clothing, plus 5 top sellers |
| `data/alerts.ts` | 6 prioritised alerts (4 grocery with batch/expiry, 2 clothing with age/season) |
| `data/store.ts` | Demo store, demo user, demo notifications |
| `data/navigation.ts` | Sidebar routes and planned sprint for each placeholder page |

Currency uses `Intl.NumberFormat('en-IN')` with `INR`, so values render as `₹86,450` and `₹18,67,400`. Dates use a fixed `en-IN` locale. Utilities are in `utils/format.ts` and `utils/date.ts`.

## 5. Sprint 0 issues found and fixed

Sprint 0 was a minimal stub and could not run its own documented checks. Fixes made as part of Sprint 1:

1. **Missing `frontend/index.html`** — Vite had no entry point; dev and build would fail. Added it.
2. **Invalid `tsconfig.json` option `useUnknownInConstraintVariables`** — corrected to `useUnknownInCatchVariables`, added strict unused checks and `noEmit`.
3. **Duplicate entry files** — removed unused `src/index.ts` and broken `src/styles.ts`; `src/main.tsx` is the single entry and no longer imports `tailwindcss/base` directly.
4. **No ESLint config** — `npm run lint` failed with ESLint 8. Added `.eslintrc.cjs` and the TypeScript ESLint parser/plugin.
5. **No Vitest setup** — added jsdom, Testing Library, jest-dom, setup file and `vite.config.ts` test config. Added the documented `type-check` script.
6. **Missing `@` path alias in Vite** — added to match `tsconfig.json`.
7. **Dockerfile copied a non-existent `/public` folder** — removed that copy step. `package-lock.json` is now present for `npm ci`.
8. **`.github/workflows` is a zero-byte file, not a directory** — CI does not exist yet despite the docs. Not changed in Sprint 1; see limitations.

## 6. Checks executed

All commands ran in `frontend/` on Node 24.16.0 and npm 11.13.0.

| Check | Command | Result |
|-------|---------|--------|
| ESLint | `npm run lint` | Pass, 0 errors/warnings |
| TypeScript | `npm run type-check` | Pass, 0 errors |
| Vitest | `npm test` | Pass — 5 files, 24 tests |
| Production build | `npm run build` | Pass |
| Dev server | `npm run dev` | Started on port 5173, HTTP 200 |
| Compose config | `docker compose config --quiet` | Pass (only an obsolete `version` warning) |

Tests cover:

- Dashboard renders after the loading state, with all sections and demo-data labelling.
- All six KPI cards show the fixture labels and formatted values.
- Grocery alerts show batch and expiry, clothing alerts show age and no expiry text.
- Top-selling products show units, revenue and performance.
- Inventory health categories and explanations render.
- Sidebar navigation to placeholders, active state, quick-action navigation, search-to-placeholder.
- Sidebar collapse/expand and localStorage persistence; mobile drawer open, close, Escape and close-on-navigate.
- Search results, SKU/category matching, no-results state, Escape and mobile search row.
- Date range filter updates chart caption, badge and computed totals.
- Notifications dropdown, mark-all-read, profile dropdown and settings navigation.
- Quick action "Review expiry alerts" scrolls and focuses the alert section.
- Empty state, error state with retry, and not-found page.

Note: Vitest prints benign Recharts "width(0) and height(0)" warnings in jsdom. They do not affect results.

## 7. Build result

```text
dist/index.html                   0.52 kB │ gzip:   0.32 kB
dist/assets/index-D9L92L8C.css   20.69 kB │ gzip:   4.98 kB
dist/assets/index-*.js          620.55 kB │ gzip: 179.15 kB
```

Vite warns that the JS chunk is over 500 kB because Recharts is included in the main bundle. The app works, but route-level code splitting is a good Sprint 2 improvement if the dashboard is not always the first screen.

## 8. Responsive verification

Checked in headless Chrome with device emulation against the running dev server:

| Viewport | innerWidth | scrollWidth | Horizontal overflow |
|----------|------------|-------------|---------------------|
| Mobile | 390 | 390 | No |
| Tablet | 768 | 768 | No |
| Laptop | 1366 | 1366 | No |
| Desktop | 1440 | 1440 | No |

Screenshots were captured from the running app at 390px and 1440px. Mobile navigation drawer behaviour is covered by tests; the drawer itself was not visually screenshotted.

## 9. Docker verification

- `docker compose config --quiet` passed.
- The Docker daemon was not running in this environment, so the frontend image was not built or started. Docker integration was not changed beyond the Dockerfile fix described above.
- `docker-compose.yml` still points the frontend at `backend`, `postgres`, `redis` and `worker`. Those services are outside Sprint 1 and were not tested.

## 10. Files created and modified

### Modified

- `README.md`
- `docs/sprint-roadmap.md`
- `docs/development-guide.md`
- `frontend/package.json`, `frontend/package-lock.json` (new lockfile)
- `frontend/tsconfig.json`, `frontend/vite.config.ts`, `frontend/tailwind.config.ts`
- `frontend/Dockerfile`
- `frontend/src/main.tsx`, `frontend/src/index.css`, `frontend/src/App.tsx`

### Created

- `frontend/index.html`, `frontend/.eslintrc.cjs`, `frontend/src/vite-env.d.ts`
- `frontend/src/types/*`, `frontend/src/data/*`, `frontend/src/services/*`,
  `frontend/src/hooks/*`, `frontend/src/utils/*`, `frontend/src/styles/tokens.ts`
- `frontend/src/components/layout/*`, `frontend/src/components/dashboard/*`,
  `frontend/src/components/common/*`, `frontend/src/components/ui/*`
- `frontend/src/pages/Dashboard/DashboardPage.tsx`,
  `frontend/src/pages/Placeholder/PlaceholderPage.tsx`,
  `frontend/src/pages/Placeholder/NotFoundPage.tsx`
- `frontend/src/test/*`
- `docs/sprint-reports/sprint-1.md`, `docs/screenshots/dashboard-desktop.png`,
  `docs/screenshots/dashboard-mobile.png`

### Removed

- `frontend/src/index.ts` (duplicate entry)
- `frontend/src/styles.ts` (unused and broken)

## 11. Remaining limitations

- All data is demo data. There is no backend connection, no authentication and no persistence.
- Placeholder pages contain no business logic by design.
- The store display is read-only (single-store MVP).
- CI is not active: `.github/workflows` is an empty file, not a workflow directory.
- Docker image build was not verified because the Docker daemon was unavailable.
- Recharts keeps the main JS chunk above 500 kB.
- Search covers the 14 demo products only.
- No dark theme.
- The mobile drawer moves focus in on open but does not trap focus or restore focus to the trigger on close.

## 12. Sprint 2 handoff

Recommended next steps:

1. Restore CI as a real `.github/workflows/ci.yml` directory and run the same lint, type-check, test and build commands.
2. Implement authentication and roles, then replace the demo profile menu with real user data.
3. Build product management (list, create, edit, delete) and replace the Inventory placeholder.
4. Add the real dashboard endpoint (`/dashboard/overview`) matching `DashboardOverview`, then switch `VITE_DATA_SOURCE=api`.
5. Replace demo search with an API-backed product search.
6. Add route-level lazy loading to split the Recharts bundle.
7. Add focus trap and focus restore to the mobile navigation drawer.

## 13. UI Phase 5 update — Franchise & Experience Integration

**Status:** Complete. UI phases 1–5 extend the Sprint 1 frontend shell with the Store Visualization experience. This update does not add Sprint 2 business logic.

- Added `/franchise` (aliases `/branches`, `/franchise/overview`) with a branch selector, selected-branch summary and branch cards for three demonstration branches.
- Added Green Valley Market (supermarket, 3 floors, 13 departments), Aurelle Apparel (clothing, 2 floors, 9 departments including Children's Wear) and Volt Electronics (electronics, 4 floors, 14 departments). Switching branches updates floors, departments, inventory summaries and alerts.
- Added the missing Children's Wear department with racks and product locations to the clothing example.
- Connected floor-exploration product rows to Product Discovery details and added an "Open floor plan" return link.
- Added mobile patterns for product discovery (detail-first layout, back action, sticky variant summary), floor selection (quick-floor strip), and clothing variants (larger swatches and size targets).
- Verified the journeys `Store Overview → Floor Selection → Floor Plan → Department → Aisle/Rack → Product → Product Details` and `Store Overview → Configure Store → Add Floors → Add Departments → Arrange Layout → Preview → Save`.
- Phase 5 completion checks in `frontend/`: `npm run type-check` pass, `npm run lint` pass, `npm test` pass (10 files, 75 tests), `npm run build` pass. Production-build screenshots were reviewed at 1440, 768 and 390 pixels with no page-level horizontal overflow. The existing Recharts chunk-size warning remains. Final audit results are in section 14.
- Full details: `docs/phase-reports/phase-5-franchise-experience.md` and `docs/screenshots/phase-5/`.


## 14. Final Sprint 1 audit and verification

**Status:** Complete. UI foundation and all five store visualization phases are implemented on `main`.

### Independent checks (final run)

All commands ran in `frontend/` on Node 24.16.0 and npm 11.13.0.

| Check | Command | Result |
|---|---|---|
| TypeScript | `npm run type-check` | Pass, 0 errors |
| ESLint | `npm run lint` | Pass, 0 errors or warnings |
| Vitest | `npm test` | Pass — 11 files, 87 tests |
| Production build | `npm run build` | Pass — `index.html` 0.86 kB, CSS 29.62 kB, JS 775.64 kB (gzip 215.92 kB). One Vite chunk-size warning for the Recharts bundle. |

### Browser verification (production build, headless Chrome over CDP)

- 13 routes at 3 viewports (390, 768, 1440) = 39 checks: no page-level horizontal overflow, no console errors or failed resources, no links without `href` and no unlabelled icon buttons.
- Journey A (Store Overview → floor → Explore Floor → department → aisle → product → Product Discovery details): pass. URL updated at every step.
- Journey B (Store Overview → Configure Store → template → Floors → Departments → Physical layout → Product mapping → Preview → Save): pass. `localStorage` key written and "Saved locally" shown.
- Journey C (Franchise overview → open branch → Store Overview → floor → Explore Floor → Inventory / Product Discovery): pass.
- Journey D (direct deep link → history Back → history Forward): pass. Department, zone and product state restored.

### Changes made in this audit

- Added `frontend/src/test/navigationState.test.tsx` (12 tests): URL synchronization for floor selection and floor-plan selection, Back/Forward restoration across Store Overview, Floor Exploration and Franchise, direct URL loading for every major route, and sidebar navigation between all major pages.
- Added an inline SVG favicon in `frontend/index.html` to remove the `/favicon.ico` 404 console error.
- Updated README, Sprint 1 report and Phase 1–5 reports to match the final implementation and test results.

### Known limitations

- All data is local demo data. There is no backend, authentication, database or server persistence.
- Store Builder saves exist only in this browser (`localStorage`). They do not overwrite the Phase 1–3 demo fixtures and are not shared across devices.
- Production hosting must rewrite unknown paths to `index.html` for deep links.
- CI is not active: `.github/workflows` is a zero-byte file, not a workflow directory.
- Vite warns that the JS chunk is over 500 kB because Recharts is in the main bundle.
- No dark theme. The 2.5D model shows departments; floor-level aisles and racks are in the 2D floor plan.
