import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import { renderApp } from './renderApp';
import { getDemoDashboardOverview } from '@/data/dashboard';
import { formatCurrency, formatNumber } from '@/utils/format';

const overview = getDemoDashboardOverview();

describe('Dashboard', () => {
  it('shows the loading skeleton first, then renders the overview', async () => {
    renderApp();
    expect(screen.getByRole('status')).toHaveTextContent('Loading dashboard');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Store overview' }),
    ).toBeInTheDocument();

    expect(screen.getByText('Demo data')).toBeInTheDocument();
    expect(overview.store.name).toBeTruthy();
    expect(screen.getAllByText(new RegExp(overview.store.name)).length).toBeGreaterThan(0);
  });

  it('renders every KPI card with the fixture label and value', async () => {
    renderApp();
    await screen.findByRole('heading', { level: 1, name: 'Store overview' });

    expect(overview.kpis).toHaveLength(6);
    for (const kpi of overview.kpis) {
      const card = screen.getByText(kpi.label).closest('section');
      expect(card).not.toBeNull();
      const expected = kpi.format === 'currency' ? formatCurrency(kpi.value) : formatNumber(kpi.value);
      expect(within(card as HTMLElement).getByText(expected)).toBeInTheDocument();
    }
  });

  it('renders the main dashboard sections', async () => {
    renderApp();
    await screen.findByRole('heading', { level: 1, name: 'Store overview' });

    expect(screen.getByRole('heading', { name: 'Sales performance' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Inventory health' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Expiry and risk alerts' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Top-selling products' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Quick actions' })).toBeInTheDocument();
  });

  it('shows grocery expiry details and clothing age details correctly', async () => {
    renderApp();
    await screen.findByRole('heading', { level: 1, name: 'Store overview' });

    const groceryAlert = screen
      .getByText('Amul Taaza Toned Milk 1L')
      .closest('li') as HTMLElement;
    expect(within(groceryAlert).getByText(/Batch B-2412/)).toBeInTheDocument();
    expect(within(groceryAlert).getByText(/Expires tomorrow/)).toBeInTheDocument();
    expect(
      within(groceryAlert).getByText(/Apply a 25% markdown today/),
    ).toBeInTheDocument();
    expect(within(groceryAlert).getByText('Critical risk')).toBeInTheDocument();

    const clothingAlert = screen
      .getByText("Men's Linen Shirt - Sky Blue")
      .closest('li') as HTMLElement;
    expect(within(clothingAlert).getByText(/96 days in inventory/)).toBeInTheDocument();
    expect(within(clothingAlert).getByText(/Summer peak has passed/)).toBeInTheDocument();
    expect(within(clothingAlert).queryByText(/Expires|Batch/)).not.toBeInTheDocument();
  });

  it('renders top-selling products with units and revenue', async () => {
    renderApp();
    await screen.findByRole('heading', { level: 1, name: 'Store overview' });

    const first = overview.topProducts[0];
    const item = screen.getByText(first.name).closest('li') as HTMLElement;
    expect(within(item).getByText(new RegExp(formatNumber(first.unitsSold)))).toBeInTheDocument();
    expect(within(item).getByText(formatCurrency(first.revenue))).toBeInTheDocument();
    expect(within(item).getByText(first.performance)).toBeInTheDocument();
  });

  it('explains the inventory health categories', async () => {
    renderApp();
    await screen.findByRole('heading', { level: 1, name: 'Store overview' });

    const card = screen
      .getByRole('heading', { name: 'Inventory health' })
      .closest('section') as HTMLElement;
    for (const segment of overview.inventoryHealth) {
      expect(within(card).getByText(segment.label)).toBeInTheDocument();
      expect(within(card).getByText(segment.description)).toBeInTheDocument();
    }
    expect(within(card).getByText(/How to read this/)).toBeInTheDocument();
  });
});
