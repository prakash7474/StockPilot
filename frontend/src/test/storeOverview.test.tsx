import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from './renderApp';
import { DEMO_STORES } from '@/data/storeLayoutFixtures';
import { getFloorSummary, getStoreSummary, healthFromPercent } from '@/utils/storeLayout';
import { buildIsoDiagram } from '@/utils/isometric';
import { formatCurrency, formatNumber, formatPercent } from '@/utils/format';

const supermarket = DEMO_STORES[0];
const clothing = DEMO_STORES[1];
const electronics = DEMO_STORES[2];

async function renderStoreOverview(entry = '/store') {
  const result = renderApp(entry);
  await screen.findByRole('heading', { level: 1, name: 'My Store' });
  return result;
}

function modelGroup(storeName: string): HTMLElement {
  return screen.getByRole('group', { name: `Interactive floor model for ${storeName}` });
}

function floorButton(name: string): HTMLElement {
  return screen.getByRole('button', { name: new RegExp(`^${name},`) });
}

describe('Store Overview — configurations', () => {
  it('renders the supermarket store with three floors and derived summary metrics', async () => {
    await renderStoreOverview();
    const summary = getStoreSummary(supermarket);

    expect(screen.getByText(/Supermarket · 3 floors · 13 departments/)).toBeInTheDocument();

    const floors = within(modelGroup(supermarket.name)).getAllByRole('button');
    expect(floors).toHaveLength(3);
    for (const floor of supermarket.floors) {
      const button = floorButton(floor.name);
      expect(button).toHaveAttribute('aria-pressed', 'false');
    }

    const floorsCard = screen.getByText('Total floors').closest('li') as HTMLElement;
    expect(within(floorsCard).getByText(formatNumber(summary.floorCount))).toBeInTheDocument();

    const departmentsCard = screen
      .getByText('Total departments')
      .closest('li') as HTMLElement;
    expect(
      within(departmentsCard).getByText(formatNumber(summary.departmentCount)),
    ).toBeInTheDocument();

    const productsCard = screen.getByText('Total products').closest('li') as HTMLElement;
    expect(
      within(productsCard).getByText(formatNumber(summary.productCount)),
    ).toBeInTheDocument();

    const healthCard = screen.getByText('Inventory health').closest('li') as HTMLElement;
    expect(
      within(healthCard).getByText(formatPercent(summary.healthPercent)),
    ).toBeInTheDocument();

    const valueCard = screen
      .getByText('Total inventory value')
      .closest('li') as HTMLElement;
    expect(
      within(valueCard).getByText(formatCurrency(summary.inventoryValue)),
    ).toBeInTheDocument();

    expect(screen.getByRole('list', { name: 'Stock health legend' })).toBeInTheDocument();
  });

  it('switches to the clothing store with its own two-floor configuration', async () => {
    const user = userEvent.setup();
    await renderStoreOverview();

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Store' }),
      clothing.id,
    );

    expect(screen.getByText(/Clothing store · 2 floors · 9 departments/)).toBeInTheDocument();
    expect(within(modelGroup(clothing.name)).getAllByRole('button')).toHaveLength(2);
    expect(floorButton('Ground Floor')).toBeInTheDocument();
    expect(floorButton('First Floor')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Upper Floor,/ })).not.toBeInTheDocument();

    // The overview panel describes the active store.
    expect(screen.getByRole('heading', { level: 2, name: 'Store at a glance' })).toBeInTheDocument();
    expect(
      screen.getByText(/in the clothing store format at Koramangala, Bengaluru/),
    ).toBeInTheDocument();

    const departmentsCard = screen
      .getByText('Total departments')
      .closest('li') as HTMLElement;
    expect(within(departmentsCard).getByText('9')).toBeInTheDocument();
  });

  it('renders four floors for the electronics store', async () => {
    const user = userEvent.setup();
    await renderStoreOverview();

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Store' }),
      electronics.id,
    );

    expect(
      screen.getByText(/Electronics store · 4 floors · 14 departments/),
    ).toBeInTheDocument();
    const floors = within(modelGroup(electronics.name)).getAllByRole('button');
    expect(floors).toHaveLength(4);
    expect(floorButton('Third Floor')).toBeInTheDocument();
  });

  it('falls back to the default store for unknown store or floor ids', async () => {
    await renderStoreOverview('/store?store=missing&floor=missing');

    expect(
      screen.getByRole('heading', { level: 1, name: 'My Store' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Store' })).toHaveValue(supermarket.id);
    expect(floorButton('Ground Floor')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('heading', { level: 2, name: 'Store at a glance' })).toBeInTheDocument();
  });
});

describe('Store Overview — floor selection', () => {
  it('selects a floor, shows its details and returns to the store overview', async () => {
    const user = userEvent.setup();
    await renderStoreOverview();
    const ground = supermarket.floors[0];
    const groundSummary = getFloorSummary(ground);

    await user.click(floorButton(ground.name));

    expect(floorButton(ground.name)).toHaveAttribute('aria-pressed', 'true');
    expect(floorButton(supermarket.floors[1].name)).toHaveAttribute('aria-pressed', 'false');
    expect(
      screen.getByRole('heading', { level: 2, name: ground.name }),
    ).toBeInTheDocument();
    expect(screen.getByText(ground.purpose)).toBeInTheDocument();
    expect(screen.getByText(formatNumber(groundSummary.productCount))).toBeInTheDocument();
    expect(screen.getByText(formatPercent(groundSummary.healthPercent))).toBeInTheDocument();

    const list = screen.getByRole('list', { name: `Departments on ${ground.name}` });
    for (const department of ground.departments) {
      expect(within(list).getByText(department.name)).toBeInTheDocument();
    }

    expect(screen.getByRole('link', { name: 'Explore Floor' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      `Showing details for ${ground.name}, ${supermarket.name}.`,
    );

    await user.click(screen.getByRole('button', { name: 'Back to store overview' }));

    expect(floorButton(ground.name)).toHaveAttribute('aria-pressed', 'false');
    expect(
      screen.getByRole('heading', { level: 2, name: 'Store at a glance' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      `Showing store overview for ${supermarket.name}.`,
    );
  });

  it('updates the details when another floor is selected', async () => {
    const user = userEvent.setup();
    await renderStoreOverview();
    const ground = supermarket.floors[0];
    const mezzanine = supermarket.floors[1];
    const mezzanineSummary = getFloorSummary(mezzanine);

    await user.click(floorButton(ground.name));
    await user.click(floorButton(mezzanine.name));

    expect(floorButton(ground.name)).toHaveAttribute('aria-pressed', 'false');
    expect(floorButton(mezzanine.name)).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('heading', { level: 2, name: mezzanine.name }),
    ).toBeInTheDocument();
    expect(screen.getByText(mezzanine.purpose)).toBeInTheDocument();
    expect(screen.getByText(formatNumber(mezzanineSummary.productCount))).toBeInTheDocument();

    const list = screen.getByRole('list', { name: `Departments on ${mezzanine.name}` });
    expect(within(list).getByText('Snacks & Confectionery')).toBeInTheDocument();
    expect(within(list).queryByText(ground.departments[0].name)).not.toBeInTheDocument();
  });

  it('selects a floor with the keyboard', async () => {
    const user = userEvent.setup();
    await renderStoreOverview();
    const firstFloor = clothing.floors[1];

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Store' }),
      clothing.id,
    );
    floorButton(firstFloor.name).focus();
    expect(floorButton(firstFloor.name)).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(floorButton(firstFloor.name)).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('heading', { level: 2, name: firstFloor.name }),
    ).toBeInTheDocument();
  });

  it('deep-links the store and selected floor from the URL', async () => {
    await renderStoreOverview('/store?store=aurelle-apparel&floor=aa-first');
    const firstFloor = clothing.floors[1];

    expect(screen.getByRole('combobox', { name: 'Store' })).toHaveValue(clothing.id);
    expect(floorButton(firstFloor.name)).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(firstFloor.purpose)).toBeInTheDocument();
  });
});

describe('Store Overview — navigation', () => {
  it('opens floor exploration from Explore Floor and returns to the floor overview', async () => {
    const user = userEvent.setup();
    await renderStoreOverview();
    const ground = supermarket.floors[0];

    await user.click(floorButton(ground.name));
    await user.click(screen.getByRole('link', { name: 'Explore Floor' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: ground.name }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Store Overview' })).toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: `Interactive floor plan for ${ground.name}` }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Back to Store Overview' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'My Store' }),
    ).toBeInTheDocument();
    expect(floorButton(ground.name)).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(ground.purpose)).toBeInTheDocument();
  });

  it('shows a not-found state for an unknown floor route', async () => {
    renderApp('/store/floors/missing-floor');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Floor not found' }),
    ).toBeInTheDocument();
  });

  it('opens the Store Builder from Configure Store', async () => {
    const user = userEvent.setup();
    await renderStoreOverview();

    await user.click(screen.getByRole('link', { name: 'Configure Store' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Store Builder' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Store details' })).toBeInTheDocument();
  });

  it('reaches My Store from the sidebar and marks it active', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await screen.findByRole('heading', { level: 1, name: 'Store overview' });

    const sidebar = screen.getByRole('complementary', { name: 'Sidebar' });
    await user.click(within(sidebar).getByRole('link', { name: 'My Store' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'My Store' }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('complementary', { name: 'Sidebar' })).getByRole('link', {
        name: 'My Store',
      }),
    ).toHaveAttribute('aria-current', 'page');
  });
});

describe('Store layout utilities and isometric geometry', () => {
  it('derives weighted health status from percentages', () => {
    expect(healthFromPercent(100)).toBe('healthy');
    expect(healthFromPercent(85)).toBe('healthy');
    expect(healthFromPercent(84.9)).toBe('at-risk');
    expect(healthFromPercent(70)).toBe('at-risk');
    expect(healthFromPercent(69.9)).toBe('low');
    expect(healthFromPercent(50)).toBe('low');
    expect(healthFromPercent(49.9)).toBe('critical');
  });

  it('aggregates store summaries from the floor and department fixtures', () => {
    for (const store of DEMO_STORES) {
      const summary = getStoreSummary(store);
      const departments = store.floors.flatMap((floor) => floor.departments);
      expect(summary.floorCount).toBe(store.floors.length);
      expect(summary.departmentCount).toBe(departments.length);
      expect(summary.productCount).toBe(
        departments.reduce((sum, department) => sum + department.productCount, 0),
      );
      expect(summary.inventoryValue).toBe(
        departments.reduce((sum, department) => sum + department.inventoryValue, 0),
      );
      expect(summary.healthPercent).toBeGreaterThanOrEqual(0);
      expect(summary.healthPercent).toBeLessThanOrEqual(100);
    }

    const supermarketSummary = getStoreSummary(supermarket);
    expect(supermarketSummary.floorCount).toBe(3);
    expect(supermarketSummary.departmentCount).toBe(13);
    expect(getStoreSummary(clothing).floorCount).toBe(2);
    expect(getStoreSummary(electronics).floorCount).toBe(4);
    expect(getStoreSummary(supermarket).health).not.toBe(
      getStoreSummary(clothing).health,
    );
  });

  it('builds finite, non-overlapping floor geometry for every store', () => {
    for (const store of DEMO_STORES) {
      const diagram = buildIsoDiagram(store.floors);
      expect(diagram.floors).toHaveLength(store.floors.length);
      expect(diagram.width).toBeGreaterThan(0);
      expect(diagram.height).toBeGreaterThan(0);

      const points = diagram.floors.flatMap((floor) => [
        ...floor.top,
        ...floor.left,
        ...floor.right,
        ...floor.departments.flatMap((department) => [
          ...department.top,
          ...department.left,
          ...department.right,
        ]),
      ]);
      for (const point of points) {
        expect(Number.isFinite(point.x)).toBe(true);
        expect(Number.isFinite(point.y)).toBe(true);
      }

      // Click targets of stacked floors must not overlap (index 0 is the bottom floor).
      for (let index = 1; index < diagram.floors.length; index += 1) {
        const upper = diagram.floors[index].bounds;
        const lower = diagram.floors[index - 1].bounds;
        expect(upper.y + upper.height).toBeLessThanOrEqual(lower.y);
      }

      // Taller stacks must produce taller diagrams.
      const taller = buildIsoDiagram([
        ...store.floors,
        { ...store.floors[0], id: `${store.floors[0].id}-copy`, number: store.floors.length + 1 },
      ]);
      expect(taller.height).toBeGreaterThan(diagram.height);
    }
  });

  it('returns an empty diagram when a store has no floors', () => {
    const diagram = buildIsoDiagram([]);
    expect(diagram.floors).toHaveLength(0);
    expect(diagram.width).toBe(0);
    expect(diagram.height).toBe(0);
  });
});
