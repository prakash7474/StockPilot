# Phase 3 Report — Product Discovery

**Status:** Complete
**Scope:** Product discovery interface: search by name, SKU, barcode and category; product image, name, SKU, category, quantity, inventory status and physical location; exact location hierarchy; product detail panel; clothing variant selection with visual swatches; grocery batch and expiry information; responsive accessible layout.
**Delivered by later phases:** Store Builder (Phase 4, `/store-builder`) and Franchise overview (Phase 5, `/franchise`). Backend integration, authentication, full product CRUD, billing, risk and analytics remain out of scope.

All product, store, floor, location and inventory figures are demonstration data from local fixtures. The frontend does not call a backend.

*Snapshot note: this report describes Phase 3 at completion. Final Sprint 1 verification is in `docs/sprint-reports/sprint-1.md` section 14.*

## Screenshots

Captured from the production build (`npm run build` + `npm run preview`) with headless Chrome.

### Desktop (1440px)

![Product discovery with product details and location hierarchy](../screenshots/phase-3/desktop-discovery.png)

### Mobile (390px)

![Mobile product discovery layout](../screenshots/phase-3/mobile-discovery.png)

## 1. Skill usage

The installed **UI UX Pro Max** skill was reused. The existing design system stayed in place: app shell, emerald brand tokens, warm neutral canvas, white cards, 1px borders, semantic status badges, Inter typography and shared icons. No new dependency was added.

## 2. Implemented screens and states

| Screen / state | Route | Description |
|---|---|---|
| Product Discovery | `/inventory` (aliases: `/products`, `/product-discovery`) | Search, category filters, product list, product details, variant selection, batch and expiry details, and location highlighting. |
| Product selected | `/inventory?product=…` | Shows the selected product details, physical location hierarchy, variants or grocery batches, and highlights the assigned zone on the floor plan. |
| Search state | `/inventory?search=…` | Filters the product list by name, SKU, barcode or category. |

## 3. Components and files

### Created

| File | Purpose |
|---|---|
| `frontend/src/types/productDiscovery.ts` | Discovery product, location, variant and batch types. |
| `frontend/src/data/productDiscovery.ts` | Typed demo products generated from store locations, including Classic Cotton T-shirt variants and grocery batches. |
| `frontend/src/components/common/ProductImage.tsx` | Accessible generated product image. |
| `frontend/src/pages/Product/ProductDiscoveryPage.tsx` | Product discovery page. |
| `frontend/src/test/productDiscovery.test.tsx` | Tests for search, details, location highlighting, variants and grocery batches. |

### Modified

- `frontend/src/App.tsx` — dedicated routes for `/inventory`, `/products` and `/product-discovery`.
- `frontend/src/data/storeZones/clothingZones.ts` — adds Classic Cotton T-shirt to the men's wear rack.
- `frontend/src/types/index.ts` — exports product discovery types.
- `frontend/src/test/navigation.test.tsx` — updated for the new page.

## 4. Design decisions

- **Search covers name, SKU, barcode and category.** The input updates the URL with `search`, so results are shareable.
- **Product rows show image, name, SKU, category, quantity, status and physical location.** The location is shown as a compact store-to-aisle path.
- **The detail panel shows all requested fields.** SKU, barcode, selling price, quantity, stock status, category, supplier, and the full location hierarchy.
- **Location highlighting uses the existing `FloorPlan`.** The selected product sets the department and zone to pressed, so the assigned location is visible on the map.
- **Clothing uses visual colour swatches.** Selecting a colour updates the image, sizes, stock and variant location. Each size button shows its stock quantity.
- **Grocery shows batch and expiry data only for grocery products.** Clothing never receives an expiry date or batch.
- **Responsive layout.** Search and product list stack above details on small screens; desktop uses a two-column layout.

## 5. Checks executed

All commands ran in `frontend/`.

| Check | Command | Result |
|---|---|---|
| TypeScript | `npm run type-check` | Pass, 0 errors |
| ESLint | `npm run lint` | Pass, 0 errors/warnings |
| Vitest | `npm test` | Pass — 8 files, 63 tests |
| Production build | `npm run build` | Pass |
| Live run + visual review | `npm run preview` + headless Chrome capture | Pass — 2 screenshots reviewed |

### New tests (`src/test/productDiscovery.test.tsx`)

- Search by name, SKU, barcode and category.
- Product details and location hierarchy.
- Location highlighting on the floor plan.
- Clothing variant selection, stock and variant location.
- Grocery batch and expiry information.

## 6. Limitations

- All data is demo data; no backend or persistence.
- Product images are generated SVG placeholders, not photographs.
- The floor plan uses a fixed minimum width on small screens.
- The Store Builder is delivered in Phase 4. Product CRUD is not implemented in Sprint 1.