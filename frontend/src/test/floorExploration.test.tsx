import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from './renderApp';
import { DEMO_STORES } from '@/data/storeLayoutFixtures';
import { FloorPlan } from '@/components/store/FloorPlan';
import type { Floor } from '@/types';
import { getFloorSummary } from '@/utils/storeLayout';
import {
  getDepartmentZones,
  getZoneLocation,
  getZoneStatus,
  toPlanRect,
} from '@/utils/floorPlan';
import {
  findStoreAndFloor,
  floorExploreHref,
  storeOverviewHref,
} from '@/utils/storeRoutes';
import { formatNumber, formatPercent } from '@/utils/format';

const supermarket = DEMO_STORES[0];
const clothing = DEMO_STORES[1];
const electronics = DEMO_STORES[2];
const ground = supermarket.floors[0];
const mezzanine = supermarket.floors[1];
const clothingFirst = clothing.floors[1];
const electronicsThird = electronics.floors[3];

async function renderFloor(entry: string) {
  const result = renderApp(entry);
  await screen.findByRole('heading', { level: 1 });
  return result;
}

/** The interactive map of one floor. */
function plan(floorName: string): HTMLElement {
  return screen.getByRole('group', { name: `Interactive floor plan for ${floorName}` });
}

/** The detail panel next to or below the map. */
function details(): HTMLElement {
  return screen.getByRole('complementary', { name: 'Floor details' });
}

/** Find a map button by the start of its accessible label. */
function mapButton(floorName: string, labelStart: string): HTMLElement {
  const button = within(plan(floorName))
    .getAllByRole('button')
    .find((item) => (item.getAttribute('aria-label') ?? '').startsWith(labelStart));
  if (!button) throw new Error(`No plan button label starts with "${labelStart}"`);
  return button;
}

function statCard(label: string): HTMLElement {
  const summary = screen.getByRole('region', { name: /^Summary for / });
  return within(summary).getByText(label).closest('li') as HTMLElement;
}

describe('Floor exploration — header and navigation', () => {
  it('shows store, floor, summary metrics, breadcrumb and back link', async () => {
    await renderFloor('/store/floors/gv-ground');
    const summary = getFloorSummary(ground);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Ground Floor' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Green Valley Market · Supermarket/)).toBeInTheDocument();
    expect(screen.getByText(/Floor 1 of 3/)).toBeInTheDocument();
    expect(screen.getByText(ground.purpose)).toBeInTheDocument();

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(within(breadcrumb).getByRole('link', { name: 'My Store' })).toHaveAttribute(
      'href',
      '/store',
    );
    expect(
      within(breadcrumb).getByRole('link', { name: 'Green Valley Market' }),
    ).toHaveAttribute('href', '/store?floor=gv-ground');
    expect(within(breadcrumb).getByText('Ground Floor')).toHaveAttribute(
      'aria-current',
      'page',
    );

    expect(
      within(statCard('Total departments')).getByText(formatNumber(summary.departmentCount)),
    ).toBeInTheDocument();
    expect(
      within(statCard('Total products')).getByText(formatNumber(summary.productCount)),
    ).toBeInTheDocument();
    expect(
      within(statCard('Inventory health')).getByText(formatPercent(summary.healthPercent)),
    ).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'Back to Store Overview' })).toHaveAttribute(
      'href',
      '/store?floor=gv-ground',
    );
  });

  it('switches floors from the floor navigation and marks the current floor', async () => {
    const user = userEvent.setup();
    await renderFloor('/store/floors/gv-ground');

    const floorNav = screen.getByRole('navigation', { name: 'Floors in Green Valley Market' });
    expect(
      within(floorNav).getByRole('link', { name: 'Floor 1: Ground Floor' }),
    ).toHaveAttribute('aria-current', 'page');

    await user.click(within(floorNav).getByRole('link', { name: /Mezzanine/ }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Mezzanine' }),
    ).toBeInTheDocument();
    expect(
      within(
        screen.getByRole('navigation', { name: 'Floors in Green Valley Market' }),
      ).getByRole('link', { name: /Mezzanine/ }),
    ).toHaveAttribute('aria-current', 'page');
    expect(plan('Mezzanine')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Showing floor overview for Mezzanine.',
    );
  });

  it('returns to Store Overview from the back link and keeps the floor selected', async () => {
    const user = userEvent.setup();
    await renderFloor('/store/floors/aa-first?store=aurelle-apparel');

    expect(screen.getByRole('link', { name: 'Back to Store Overview' })).toHaveAttribute(
      'href',
      '/store?store=aurelle-apparel&floor=aa-first',
    );
    await user.click(screen.getByRole('link', { name: 'Back to Store Overview' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'My Store' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Store' })).toHaveValue(clothing.id);
    expect(screen.getByRole('button', { name: /^First Floor,/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByText(clothingFirst.purpose)).toBeInTheDocument();
  });

  it('navigates from the breadcrumb back to the store overview', async () => {
    const user = userEvent.setup();
    await renderFloor('/store/floors/gv-mezzanine?dept=gv-snacks');

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' });
    await user.click(within(breadcrumb).getByRole('link', { name: 'My Store' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'My Store' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Store at a glance' }),
    ).toBeInTheDocument();
  });

  it('shows a not-found state for an unknown floor route', async () => {
    renderApp('/store/floors/missing-floor');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Floor not found' }),
    ).toBeInTheDocument();
  });
});

describe('Floor exploration — interactive floor plan', () => {
  it('renders a button for every department and location on the floor', async () => {
    await renderFloor('/store/floors/gv-ground');
    const map = plan('Ground Floor');

    expect(within(map).getAllByRole('button')).toHaveLength(
      ground.departments.length + ground.zones.length,
    );

    for (const department of ground.departments) {
      const button = mapButton('Ground Floor', `${department.name} department`);
      expect(button).toHaveAttribute('aria-pressed', 'false');
      expect(button).toHaveAttribute(
        'aria-label',
        `${department.name} department, ${formatNumber(department.productCount)} ${
          department.productCount === 1 ? 'product' : 'products'
        }, stock health: ${department.inventoryHealth === 'at-risk' ? 'At risk' : department.inventoryHealth === 'critical' ? 'Critical' : department.inventoryHealth === 'healthy' ? 'Healthy' : 'Low stock'}`,
      );
    }

    expect(
      mapButton('Ground Floor', 'Aisle P1 · Fruits, aisle in Produce & Greens'),
    ).toHaveAttribute('aria-pressed', 'false');
    expect(
      mapButton(
        'Ground Floor',
        'Billing Counter 1, counter in Checkout & Convenience',
      ),
    ).toBeInTheDocument();
    expect(
      mapButton('Ground Floor', 'Convenience Shelves, shelf in Checkout & Convenience'),
    ).toBeInTheDocument();

    const list = within(details()).getByRole('list', {
      name: 'Departments on Ground Floor',
    });
    for (const department of ground.departments) {
      expect(within(list).getByText(department.name)).toBeInTheDocument();
    }
  });

  it('selects a department, inspects it and returns to the floor overview', async () => {
    const user = userEvent.setup();
    await renderFloor('/store/floors/gv-ground');
    const produce = ground.departments[0];
    const produceButton = mapButton('Ground Floor', `${produce.name} department`);

    await user.click(produceButton);
    const panel = details();

    expect(produceButton).toHaveAttribute('aria-pressed', 'true');
    expect(
      within(panel).getByRole('heading', { level: 2, name: produce.name }),
    ).toBeInTheDocument();
    expect(within(panel).getByText(formatNumber(produce.productCount))).toBeInTheDocument();
    expect(within(panel).getAllByText('Healthy').length).toBeGreaterThan(0);
    expect(within(panel).getByRole('button', { name: 'Inspect department' })).toBeInTheDocument();

    const locations = within(panel).getByRole('list', { name: 'Locations on Ground Floor' });
    expect(within(locations).getByText('Aisle P1 · Fruits')).toBeInTheDocument();
    expect(within(locations).getByText('Aisle P2 · Vegetables')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Showing Produce & Greens department, Ground Floor.',
    );

    await user.click(within(panel).getByRole('button', { name: 'Inspect department' }));

    expect(within(panel).getByText('Department inspection')).toBeInTheDocument();
    expect(
      within(panel).getByRole('heading', { level: 2, name: produce.name }),
    ).toBeInTheDocument();
    expect(
      within(panel).getByRole('list', { name: 'Sampled products by status' }),
    ).toBeInTheDocument();
    expect(within(panel).getByText('Bananas (dozen)')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      `Showing inspection for ${produce.name}, Ground Floor.`,
    );

    await user.click(within(panel).getByRole('button', { name: 'Back to department' }));
    expect(within(panel).getByRole('button', { name: 'Inspect department' })).toBeInTheDocument();

    await user.click(within(panel).getByRole('button', { name: 'Back to floor' }));
    expect(produceButton).toHaveAttribute('aria-pressed', 'false');
    expect(
      within(panel).getByRole('heading', { level: 2, name: 'Explore this floor' }),
    ).toBeInTheDocument();
    expect(within(panel).getByRole('list', { name: 'Departments on Ground Floor' })).toBeInTheDocument();
  });

  it('selects an aisle, shows its location and products, and updates map state', async () => {
    const user = userEvent.setup();
    await renderFloor('/store/floors/gv-ground');
    const panel = details();
    const aisleP1 = mapButton('Ground Floor', 'Aisle P1 · Fruits, aisle in Produce & Greens');
    const aisleP2 = mapButton('Ground Floor', 'Aisle P2 · Vegetables, aisle in Produce & Greens');

    await user.click(aisleP1);

    expect(aisleP1).toHaveAttribute('aria-pressed', 'true');
    expect(aisleP2).toHaveAttribute('aria-pressed', 'false');
    expect(mapButton('Ground Floor', 'Produce & Greens department')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(
      within(panel).getByRole('heading', { level: 2, name: 'Aisle P1 · Fruits' }),
    ).toBeInTheDocument();

    const location = within(panel).getByText('Location').closest('div') as HTMLElement;
    expect(within(location).getByText('Produce & Greens')).toBeInTheDocument();
    expect(within(location).getByText('Row 1 of 2 on Ground Floor')).toBeInTheDocument();

    const products = within(panel).getByRole('list', { name: 'Products in Aisle P1 · Fruits' });
    expect(within(products).getByText('Bananas (dozen)')).toBeInTheDocument();
    expect(within(products).getByText(/FRU-1001 · 140 units in stock/)).toBeInTheDocument();
    expect(within(products).getByText('Royal Gala Apples 1kg')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Showing Aisle P1 · Fruits in Produce & Greens, Ground Floor.',
    );

    // Selecting another location replaces the panel and map selection.
    await user.click(aisleP2);

    expect(aisleP1).toHaveAttribute('aria-pressed', 'false');
    expect(aisleP2).toHaveAttribute('aria-pressed', 'true');
    expect(
      within(panel).getByRole('heading', { level: 2, name: 'Aisle P2 · Vegetables' }),
    ).toBeInTheDocument();
    expect(within(panel).getByText('Tomatoes 500g')).toBeInTheDocument();
    expect(within(panel).queryByText('Bananas (dozen)')).not.toBeInTheDocument();
    expect(within(panel).getAllByText('At risk').length).toBeGreaterThan(0);

    // Back to the parent department.
    await user.click(
      within(panel).getByRole('button', { name: 'Back to Produce & Greens department' }),
    );
    expect(aisleP2).toHaveAttribute('aria-pressed', 'false');
    expect(mapButton('Ground Floor', 'Produce & Greens department')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(
      within(panel).getByRole('heading', { level: 2, name: 'Produce & Greens' }),
    ).toBeInTheDocument();
  });

  it('selects a clothing rack and shows its products and stock status', async () => {
    const user = userEvent.setup();
    await renderFloor('/store/floors/aa-first?store=aurelle-apparel');
    const panel = details();

    expect(
      screen.getByRole('heading', { level: 1, name: 'First Floor' }),
    ).toBeInTheDocument();

    const rack = mapButton('First Floor', "Rack M1 · Shirts, rack in Men's Wear");
    await user.click(rack);

    expect(rack).toHaveAttribute('aria-pressed', 'true');
    expect(
      within(panel).getByRole('heading', { level: 2, name: 'Rack M1 · Shirts' }),
    ).toBeInTheDocument();
    const location = within(panel).getByText('Location').closest('div') as HTMLElement;
    expect(within(location).getByText("Men's Wear")).toBeInTheDocument();
    expect(within(location).getByText('Row 1 of 2 on First Floor')).toBeInTheDocument();

    const products = within(panel).getByRole('list', { name: 'Products in Rack M1 · Shirts' });
    expect(within(products).getByText("Men's Linen Shirt - Sky Blue")).toBeInTheDocument();
    expect(within(products).getByText("Men's Formal Shirt - White")).toBeInTheDocument();
    expect(within(panel).getAllByText('At risk').length).toBeGreaterThan(0);

    // Clothing layout is shown, not the supermarket layout.
    const map = plan('First Floor');
    expect(
      within(map).getByRole('button', { name: /^Denim & Casuals department/ }),
    ).toBeInTheDocument();
    expect(
      within(map).queryByRole('button', { name: /^Produce & Greens department/ }),
    ).not.toBeInTheDocument();
  });

  it('selects a department and a location with the keyboard', async () => {
    const user = userEvent.setup();
    await renderFloor('/store/floors/gv-ground');

    const bakery = mapButton('Ground Floor', 'Bakery department');
    bakery.focus();
    expect(bakery).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(bakery).toHaveAttribute('aria-pressed', 'true');
    expect(
      within(details()).getByRole('heading', { level: 2, name: 'Bakery' }),
    ).toBeInTheDocument();

    const breads = mapButton('Ground Floor', 'Aisle B1 · Breads & Buns, aisle in Bakery');
    breads.focus();
    await user.keyboard('{Enter}');

    expect(breads).toHaveAttribute('aria-pressed', 'true');
    expect(
      within(details()).getByRole('heading', { level: 2, name: 'Aisle B1 · Breads & Buns' }),
    ).toBeInTheDocument();
  });

  it('restores the department and location from the URL', async () => {
    await renderFloor('/store/floors/gv-ground?dept=gv-produce&zone=gv-produce-p1');
    expect(mapButton('Ground Floor', 'Aisle P1 · Fruits, aisle')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(
      within(details()).getByRole('heading', { level: 2, name: 'Aisle P1 · Fruits' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Showing Aisle P1 · Fruits in Produce & Greens, Ground Floor.',
    );
  });

  it('ignores unknown department and location ids in the URL', async () => {
    await renderFloor('/store/floors/gv-ground?dept=missing&zone=missing');
    expect(
      within(details()).getByRole('heading', { level: 2, name: 'Explore this floor' }),
    ).toBeInTheDocument();
  });

  it('renders the four-floor electronics store', async () => {
    const user = userEvent.setup();
    await renderFloor('/store/floors/ve-third?store=volt-electronics');

    expect(
      screen.getByRole('heading', { level: 1, name: 'Third Floor' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Volt Electronics · Electronics store/)).toBeInTheDocument();
    expect(electronicsThird.departments.map((item) => item.name)).toContain('Reserve Stock');

    const floorNav = screen.getByRole('navigation', { name: 'Floors in Volt Electronics' });
    expect(within(floorNav).getAllByRole('link')).toHaveLength(4);
    expect(
      within(floorNav).getByRole('link', { name: 'Floor 4: Third Floor' }),
    ).toHaveAttribute('aria-current', 'page');

    await user.click(within(floorNav).getByRole('link', { name: 'Floor 1: Ground Floor' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Ground Floor' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Store Overview' })).toHaveAttribute(
      'href',
      '/store?store=volt-electronics&floor=ve-ground',
    );
  });

  it('resolves a floor id to its owning store when the store query is wrong', async () => {
    await renderFloor('/store/floors/gv-mezzanine?store=aurelle-apparel');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Mezzanine' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Green Valley Market · Supermarket/)).toBeInTheDocument();
  });
});

describe('Floor exploration — data-driven plan and helpers', () => {
  it('renders custom department and location names from the data model', async () => {
    const user = userEvent.setup();
    const customFloor: Floor = {
      id: 'custom-floor',
      name: 'Custom Floor',
      number: 1,
      purpose: 'Custom layout',
      grid: { columns: 8, rows: 4 },
      departments: [
        {
          id: 'd1',
          name: 'Pooja Essentials',
          type: 'household',
          productCount: 12,
          inventoryHealth: 'critical',
          inventoryValue: 5000,
          placement: { x: 0, y: 0, width: 4, depth: 2 },
        },
        {
          id: 'd2',
          name: 'Seasonal Gifts',
          type: 'snacks',
          productCount: 6,
          inventoryHealth: 'healthy',
          inventoryValue: 2000,
          placement: { x: 4, y: 0, width: 4, depth: 2 },
        },
      ],
      zones: [
        {
          id: 'z1',
          departmentId: 'd1',
          name: 'Custom Rack Alpha',
          shortLabel: 'CR',
          type: 'rack',
          placement: { x: 0.25, y: 0.7, width: 3.5, depth: 0.5 },
          products: [{ sku: 'CUS-1', name: 'Diya Set', stock: 4, status: 'critical' }],
        },
      ],
    };
    const onSelectDepartment = vi.fn();
    const onSelectZone = vi.fn();

    render(
      <FloorPlan
        floor={customFloor}
        selectedDepartmentId={null}
        selectedZoneId={null}
        onSelectDepartment={onSelectDepartment}
        onSelectZone={onSelectZone}
      />,
    );

    expect(
      screen.getByRole('group', { name: 'Interactive floor plan for Custom Floor' }),
    ).toBeInTheDocument();

    const department = screen.getByRole('button', {
      name: /^Pooja Essentials department, 12 products, stock health: Critical/,
    });
    const rack = screen.getByRole('button', {
      name: /^Custom Rack Alpha, rack in Pooja Essentials, 1 product, stock status: Critical/,
    });
    expect(
      screen.getByRole('button', { name: /^Seasonal Gifts department, 6 products/ }),
    ).toBeInTheDocument();

    await user.click(department);
    expect(onSelectDepartment).toHaveBeenCalledWith('d1');
    await user.click(rack);
    expect(onSelectZone).toHaveBeenCalledWith('z1');
  });

  it('derives zone status from the worst product status', () => {
    expect(getZoneStatus({ products: [] })).toBe('healthy');
    expect(
      getZoneStatus({
        products: [
          { sku: 'A', name: 'A', stock: 1, status: 'healthy' },
          { sku: 'B', name: 'B', stock: 1, status: 'at-risk' },
        ],
      }),
    ).toBe('at-risk');
    expect(
      getZoneStatus({
        products: [
          { sku: 'A', name: 'A', stock: 1, status: 'low' },
          { sku: 'B', name: 'B', stock: 1, status: 'critical' },
        ],
      }),
    ).toBe('critical');
  });

  it('places every zone inside its department without overlapping another zone', () => {
    const zoneIds = new Set<string>();
    let zoneCount = 0;

    for (const store of DEMO_STORES) {
      for (const floor of store.floors) {
        expect(floor.zones.length).toBeGreaterThan(0);

        for (const department of floor.departments) {
          const zones = getDepartmentZones(floor, department.id);
          expect(zones.length).toBeGreaterThan(0);

          zones.forEach((zone, index) => {
            zoneCount += 1;
            expect(zoneIds.has(zone.id)).toBe(false);
            zoneIds.add(zone.id);

            const area = department.placement;
            expect(zone.placement.x).toBeGreaterThanOrEqual(area.x);
            expect(zone.placement.y).toBeGreaterThanOrEqual(area.y);
            expect(zone.placement.x + zone.placement.width).toBeLessThanOrEqual(
              area.x + area.width + 1e-9,
            );
            expect(zone.placement.y + zone.placement.depth).toBeLessThanOrEqual(
              area.y + area.depth + 1e-9,
            );
            expect(zone.products.length).toBeGreaterThan(0);
            expect(zone.shortLabel.length).toBeGreaterThan(0);

            const earlier = zones[index - 1];
            if (earlier) {
              expect(zone.placement.y).toBeGreaterThanOrEqual(
                earlier.placement.y + earlier.placement.depth,
              );
            }
          });
        }
      }
    }

    expect(zoneCount).toBeGreaterThan(50);
  });

  it('computes plan rectangles, zone rows and store routes', () => {
    expect(toPlanRect({ x: 2, y: 1, width: 4, depth: 2 }, { columns: 10, rows: 5 })).toEqual({
      left: 20,
      top: 20,
      width: 40,
      height: 40,
    });

    const produce = ground.departments[0];
    const zones = getDepartmentZones(ground, produce.id);
    expect(getZoneLocation(ground, zones[0])).toMatchObject({
      department: produce,
      row: 1,
      rowCount: 2,
    });
    expect(getZoneLocation(ground, zones[1])).toMatchObject({ row: 2, rowCount: 2 });

    expect(findStoreAndFloor('aurelle-apparel', 'aa-first')?.store.name).toBe(
      'Aurelle Apparel',
    );
    expect(findStoreAndFloor(null, 'aa-first')?.store.name).toBe('Aurelle Apparel');
    expect(findStoreAndFloor('aurelle-apparel', 'gv-ground')?.store.name).toBe(
      'Green Valley Market',
    );
    expect(findStoreAndFloor('aurelle-apparel', 'missing')).toBeUndefined();
    expect(mezzanine.zones.some((zone) => zone.departmentId === 'gv-snacks')).toBe(true);

    expect(storeOverviewHref(supermarket.id)).toBe('/store');
    expect(storeOverviewHref(clothing.id, 'aa-first')).toBe(
      '/store?store=aurelle-apparel&floor=aa-first',
    );
    expect(floorExploreHref(supermarket.id, 'gv-ground')).toBe('/store/floors/gv-ground');
    expect(floorExploreHref(clothing.id, 'aa-first')).toBe(
      '/store/floors/aa-first?store=aurelle-apparel',
    );
  });
});
