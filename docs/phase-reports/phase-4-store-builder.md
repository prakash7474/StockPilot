# Phase 4 Report — Dynamic Store Configuration (Store Builder)

**Status:** Complete
**Scope:** Vendor-facing store setup wizard with six steps, visual layout editor, five store-format templates, empty and editing states, typed data model and local browser persistence.
**Out of scope (later phases):** Real franchise backend, authentication, server-side storage, full product CRUD, billing, risk and analytics. Existing Store Overview, Floor Exploration and Product Discovery screens are unchanged.

All store configurations and saved data stay in the browser. No server call is made and no configuration is sent to a backend.

*Snapshot note: this report describes Phase 4 at completion. Final Sprint 1 verification is in `docs/sprint-reports/sprint-1.md` section 14.*

## Screenshots

Captured from the production build (`npm run build` + `npm run preview`) with headless Chrome.

### Desktop (1440px)

![Store Builder step 1 with store details, template picker and validation-ready fields](../screenshots/phase-4/desktop-store-details.png)

![Physical layout step with floor selector, component palette, canvas and selected-element properties](../screenshots/phase-4/desktop-layout-editor.png)

![Preview step with store identity, floor tabs, layout preview and product locations](../screenshots/phase-4/desktop-preview.png)

### Mobile (390px)

![Mobile layout editor with stacked steps and a scrollable canvas](../screenshots/phase-4/mobile-layout-editor.png)

## 1. Skill usage

The installed **UI UX Pro Max** skill was applied before coding:

1. Read `SKILL.md`, `references/quick-reference.md` and `references/pro-rules.md`.
2. Ran focused searches:
   - `"multi-step wizard progress validation" --domain ux` → step indicators, inline validation, field grouping.
   - `"layout editor canvas keyboard alternative drag" --domain ux` → non-drag keyboard alternatives, named canvas region and text alternative.
   - `"form state validation list" --stack react` → local state for form fields, typed component props.
3. Reused the existing StockPilot design system: App Shell, emerald brand tokens, warm canvas, white cards, 1px borders, semantic status badges, Inter typography and one SVG icon family.
4. Applied the guidance that matches the builder:
   - Six-step progress indicator with `aria-current="step"`.
   - Visible field labels, helper text, inline errors and an error summary with `role="alert"`.
   - Component palette, floor selector, named canvas region and text lists as a non-drag alternative.
   - Move buttons and numeric position fields, so arranging elements never depends on drag-only input.
   - Empty states for a new store with no floors, no departments, no layout elements and no product mappings.
   - Destructive actions visually separated and labelled with the item name.
   - No new dependency or state library was added.

## 2. Implemented screens and states

| Screen / state | Route | Description |
|---|---|---|
| Store Builder | `/store-builder` (aliases: `/builder`, `/configure-store`) | Six-step wizard: Store details, Floors, Departments, Physical layout, Product mapping, Preview. |
| Deep link to a step | `/store-builder?step=layout` | Opens the builder at the requested step. `?template=clothing` starts from a template. |
| Store details | Step 1 | Store name, logo URL, store type, address, branch name, branch details. Required fields are validated before moving on. |
| Floors | Step 2 | Add the first floor, rename floors, edit descriptions, remove floors. Shows the empty state when no floor exists. |
| Departments | Step 3 | Create custom departments, assign them to floors, edit names and descriptions, reassign floors and remove them. |
| Physical layout | Step 4 | Floor selector, component palette (aisle, section, shelf, rack, billing counter, storage area), layout canvas, selected-element properties, move controls, remove control, Save draft and Preview store actions. |
| Product mapping | Step 5 | Assign products to floors, departments and layout elements, set shelf positions, and configure per-colour variant locations for clothing. |
| Preview | Step 6 | Read-only store preview with floor tabs, layout canvas, department list, layout-element list and mapped products. Edit buttons return to any step. Save configuration stores the result locally. |
| Saved state | Step 6 after save | Shows "Saved locally", confirms that data stays in the browser, and stores the configuration in `localStorage`. |

## 3. Data model and files

### Created

| File | Purpose |
|---|---|
| `frontend/src/types/storeBuilder.ts` | Typed `StoreConfiguration`, `BuilderFloor`, `BuilderDepartment`, `LayoutElement`, `ProductLocationMapping`, `VariantLocationMapping`, templates and step ids. |
| `frontend/src/data/storeBuilderTemplates.ts` | Five store-format templates (supermarket, grocery shop, clothing store, electronics shop, general retail shop) plus a blank store, labels and layout defaults. |
| `frontend/src/services/storeBuilderStorage.ts` | Separate local persistence service using `localStorage` key `stockpilot.store-builder.v1`. Functions to list, load latest, save and delete configurations. |
| `frontend/src/utils/storeBuilder.ts` | Geometry conversion, placement clamping, ID generation, validation, floor/department/element removal helpers. |
| `frontend/src/components/store-builder/LayoutCanvas.tsx` | Lightweight 2D canvas with CSS-positioned HTML buttons for edit mode and read-only elements for preview. |
| `frontend/src/components/store-builder/StoreBuilderPreview.tsx` | Read-only preview with store identity, floor tabs, layout canvas, departments, elements and mapped products. |
| `frontend/src/pages/StoreBuilder/StoreBuilderPage.tsx` | Wizard state, validation, all six steps, editing and save actions. |
| `frontend/src/test/storeBuilder.test.tsx` | Eight tests for validation, floors, departments, templates, layout editing, preview/save, the Store Overview to save journey, and product/variant mapping. |

### Modified

- `frontend/src/App.tsx` — routes for `/store-builder`, `/builder` and `/configure-store`.
- `frontend/src/data/navigation.ts` — sidebar item "Store Builder".
- `frontend/src/components/store/StoreHeader.tsx` — "Configure Store" opens the Store Builder.
- `frontend/src/types/ui.ts` and `frontend/src/components/ui/Icon.tsx` — layout, save, eye, trash and move icons.
- `frontend/src/types/index.ts` — exports builder types.
- `frontend/src/test/storeOverview.test.tsx` — updated Configure Store expectation.

## 4. Design decisions

- **Typed vendor model.** Floors, departments, layout elements, product mappings and variant locations are explicit structures. The UI renders from the model; no fixed department or floor names are hardcoded in components.
- **Wizard with clear states.** Steps can be reached from the indicator. Required store details and the first floor are validated before moving forward. Empty states explain what to add next.
- **Layout editor without CAD.** The canvas uses a 12×8 grid and CSS-positioned elements. Vendors add from the palette, select an element, then edit name, type, department, position and size. Move buttons and number inputs provide keyboard and single-pointer alternatives to drag.
- **Preview before save.** Step 6 reads the same configuration model and renders a read-only store preview. Edit buttons jump back to the relevant step. Saving shows a local-only confirmation.
- **Separate persistence.** Components never read `localStorage` directly. `storeBuilderStorage.ts` owns read/write/delete. The builder still works if storage is unavailable.
- **No server claims.** Every save message and footer says the configuration stays in this browser only.
- **Responsive layout.** Step indicator wraps to 2/3/6 columns. Layout editor stacks properties below the canvas on small screens. The canvas scrolls inside its own card; the page itself does not scroll horizontally.

## 5. Checks executed

All commands ran in `frontend/`.

| Check | Command | Result |
|---|---|---|
| TypeScript | `npm run type-check` | Pass, 0 errors |
| ESLint | `npm run lint` | Pass, 0 errors/warnings |
| Vitest | `npm test` | Pass — 10 files, 75 tests at Phase 5 completion; 11 files, 87 tests after the final audit |
| Production build | `npm run build` | Pass |
| Live run + visual review | `npm run preview` + headless Chrome capture | Pass — 4 screenshots reviewed |

### New tests (`src/test/storeBuilder.test.tsx`)

- Store details validation, error summary and empty floors state.
- Add first floor, rename, describe, remove; Next blocked when no floor exists.
- Create custom department, edit it and remove it.
- Five store-format templates plus blank store are listed.
- Load a template, add an aisle, move it, rename it and remove it.
- Preview the configured store, save locally and confirm `localStorage` data.
- Configure product location, shelf position and clothing variant location for Classic Cotton T-shirt.

## 6. Responsive and overflow verification

Headless Chrome at 390px against the production build: `document.documentElement.scrollWidth` was 489 and `window.innerWidth` was 504, so the page itself did not scroll horizontally. The only wider element was the intended internal layout-canvas scroller (`overflow-x-auto`).

Observed and kept: on small screens the layout canvas requires a short sideways scroll; the floor selector, palette, properties panel and step buttons remain usable without scrolling the page.

## 7. Limitations

- Configurations are saved only in this browser through `localStorage`. They are not sent to a server, not shared across devices and not multi-user.
- The Store Builder creates its own vendor configuration model. It does not overwrite the Phase 1–3 demonstration fixtures.
- Layout arrangement uses a fixed 12×8 grid with numeric inputs and move buttons. There is no drag-and-drop, rotation or overlap detection.
- No real franchise backend, authentication or server-side persistence is implemented.
