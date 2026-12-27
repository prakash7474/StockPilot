import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from './renderApp';
import { FRANCHISE_BRANCHES, getFranchiseBranchSummary } from '@/data/franchiseBranches';
import { formatNumber, formatPercent } from '@/utils/format';

async function renderFranchise(entry = '/franchise') {
  const result = renderApp(entry);
  await screen.findByRole('heading', { level: 1, name: 'Franchise overview' });
  return result;
}

describe('Franchise overview', () => {
  it('shows three branches and the selected branch summary', async () => {
    await renderFranchise();
    const branchSelect = screen.getByRole('combobox', { name: 'Branch' });
    expect(within(branchSelect).getAllByRole('option')).toHaveLength(3);
    expect(branchSelect).toHaveValue('green-valley-market');

    const summary = getFranchiseBranchSummary(FRANCHISE_BRANCHES[0]);
    expect(screen.getByRole('heading', { level: 2, name: 'Green Valley Market' })).toBeInTheDocument();
    expect(screen.getAllByText(/Indiranagar, Bengaluru/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(formatNumber(summary.productCount)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(formatPercent(summary.healthPercent)).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Critical alerts').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Near-expiry alerts').length).toBeGreaterThan(0);

    const branches = screen.getByRole('region', { name: 'All branches' });
    expect(within(branches).getByRole('article', { name: 'Green Valley Market branch' })).toBeInTheDocument();
    expect(within(branches).getByRole('article', { name: 'Aurelle Apparel branch' })).toBeInTheDocument();
    expect(within(branches).getByRole('article', { name: 'Volt Electronics branch' })).toBeInTheDocument();
  });

  it('switches branch configuration and alert summary from the branch selector', async () => {
    const user = userEvent.setup();
    await renderFranchise();

    const branchSelect = screen.getByRole('combobox', { name: 'Branch' });
    await user.selectOptions(branchSelect, 'aurelle-apparel');

    expect(await screen.findByRole('heading', { level: 2, name: 'Aurelle Apparel' })).toBeInTheDocument();
    expect(screen.getAllByText(/Koramangala, Bengaluru/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Clothing does not use expiry dates/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Children's Wear/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open Aurelle Apparel' })).toHaveAttribute(
      'href',
      '/store?store=aurelle-apparel',
    );
    expect(screen.getByRole('status')).toHaveTextContent('Aurelle Apparel, Koramangala, Bengaluru');

    await user.selectOptions(branchSelect, 'volt-electronics');
    expect(await screen.findByRole('heading', { level: 2, name: 'Volt Electronics' })).toBeInTheDocument();
    expect(screen.getAllByText(/MG Road, Bengaluru/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Electronics are tracked by stock and warranty/).length).toBeGreaterThan(0);
  });

  it('opens a branch from the overview', async () => {
    const user = userEvent.setup();
    await renderFranchise();

    await user.click(screen.getByRole('link', { name: 'Open Aurelle Apparel' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'My Store' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Store' })).toHaveValue('aurelle-apparel');
    expect(screen.getByText(/Clothing store · 2 floors · 9 departments/)).toBeInTheDocument();
  });
});

describe('Store visualization journey', () => {
  it('connects floor selection, floor plan, department, aisle, product and product details', async () => {
    const user = userEvent.setup();
    renderApp('/store');

    await screen.findByRole('heading', { level: 1, name: 'My Store' });
    await user.click(screen.getByRole('button', { name: /^Ground Floor,/ }));
    await user.click(screen.getByRole('link', { name: 'Explore Floor' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Ground Floor' })).toBeInTheDocument();
    const plan = screen.getByRole('group', { name: 'Interactive floor plan for Ground Floor' });

    const produce = within(plan)
      .getAllByRole('button')
      .find((button) => (button.getAttribute('aria-label') ?? '').startsWith('Produce & Greens department'));
    expect(produce).toBeTruthy();
    await user.click(produce as HTMLElement);

    const panel = screen.getByRole('complementary', { name: 'Floor details' });
    expect(within(panel).getByRole('heading', { level: 2, name: 'Produce & Greens' })).toBeInTheDocument();

    const aisle = within(plan)
      .getAllByRole('button')
      .find((button) => (button.getAttribute('aria-label') ?? '').startsWith('Aisle P1 · Fruits'));
    expect(aisle).toBeTruthy();
    await user.click(aisle as HTMLElement);

    const productLink = within(panel).getByRole('link', { name: /Bananas \(dozen\)/ });
    await user.click(productLink);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Product Discovery' }),
    ).toBeInTheDocument();
    const details = screen.getByRole('complementary', { name: 'Product details' });
    expect(within(details).getByRole('heading', { level: 2, name: 'Bananas (dozen)' })).toBeInTheDocument();
    expect(within(details).getByText(/Batch number:/)).toBeInTheDocument();
    expect(within(details).getByRole('link', { name: 'Open floor plan' })).toBeInTheDocument();
  });
});