import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from './renderApp';

async function renderDashboard() {
  renderApp('/');
  await screen.findByRole('heading', { level: 1, name: 'Store overview' });
}

describe('Search field', () => {
  it('shows matching demo products while typing', async () => {
    const user = userEvent.setup();
    await renderDashboard();

    const search = screen.getByRole('searchbox', { name: 'Search products' });
    await user.type(search, 'amul');

    const panel = screen.getByRole('region', { name: 'Search results' });
    expect(panel).toHaveTextContent('Amul Gold Full Cream Milk 500ml');
    expect(panel).toHaveTextContent('Amul Butter 100g');
    expect(panel).toHaveTextContent('Amul Taaza Toned Milk 1L');
  });

  it('matches by SKU and category', async () => {
    const user = userEvent.setup();
    await renderDashboard();

    const search = screen.getByRole('searchbox', { name: 'Search products' });
    await user.type(search, 'CLO-5001');
    expect(screen.getByRole('region', { name: 'Search results' })).toHaveTextContent(
      "Men's Linen Shirt - Sky Blue",
    );

    await user.clear(search);
    await user.type(search, 'bakery');
    expect(screen.getByRole('region', { name: 'Search results' })).toHaveTextContent(
      'Britannia Brown Bread 400g',
    );
  });

  it('shows a no-results state for unknown terms', async () => {
    const user = userEvent.setup();
    await renderDashboard();

    await user.type(screen.getByRole('searchbox', { name: 'Search products' }), 'zzzz');

    expect(screen.getByText('No products found')).toBeInTheDocument();
    expect(screen.getByText(/Nothing matches "zzzz"/)).toBeInTheDocument();
  });

  it('closes the results panel with Escape', async () => {
    const user = userEvent.setup();
    await renderDashboard();

    const search = screen.getByRole('searchbox', { name: 'Search products' });
    await user.type(search, 'milk');
    expect(screen.getByRole('region', { name: 'Search results' })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('region', { name: 'Search results' })).not.toBeInTheDocument();
  });

  it('opens the mobile search row', async () => {
    const user = userEvent.setup();
    await renderDashboard();

    const toggle = screen.getByRole('button', { name: 'Open search' });
    await user.click(toggle);
    expect(screen.getByRole('button', { name: 'Close search' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getAllByRole('searchbox', { name: 'Search products' })).toHaveLength(2);
  });
});
