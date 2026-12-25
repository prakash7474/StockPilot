import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from './renderApp';

async function renderDashboard() {
  renderApp('/');
  await screen.findByRole('heading', { level: 1, name: 'Store overview' });
}

describe('Navigation', () => {
  it('navigates to a placeholder page from the sidebar and marks it active', async () => {
    const user = userEvent.setup();
    await renderDashboard();

    const sidebar = screen.getByRole('complementary', { name: 'Sidebar' });
    const inventoryLink = within(sidebar).getByRole('link', { name: 'Inventory' });
    await user.click(inventoryLink);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Inventory' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Planned · Sprint 2')).toBeInTheDocument();
    expect(screen.getByText(/Sprint 1 placeholder page/)).toBeInTheDocument();
    expect(
      within(screen.getByRole('complementary', { name: 'Sidebar' })).getByRole('link', {
        name: 'Inventory',
      }),
    ).toHaveAttribute('aria-current', 'page');
  });

  it('opens a placeholder from a dashboard quick action', async () => {
    const user = userEvent.setup();
    await renderDashboard();

    await user.click(screen.getByRole('link', { name: /^Open billing counter/ }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Billing / POS' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Planned · Sprint 4')).toBeInTheDocument();
  });

  it('passes the search query to the inventory placeholder', async () => {
    const user = userEvent.setup();
    await renderDashboard();

    await user.type(screen.getByRole('searchbox', { name: 'Search products' }), 'milk');
    await user.click(screen.getByRole('button', { name: /Amul Gold Full Cream Milk/ }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Inventory' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Search received/)).toHaveTextContent('Amul Gold Full Cream Milk 500ml');
    expect(
      screen.getByText(/will be shown here when Inventory is built in Sprint 2/),
    ).toBeInTheDocument();
  });

  it('collapses and expands the desktop sidebar while keeping links accessible', async () => {
    const user = userEvent.setup();
    await renderDashboard();

    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    const sidebar = screen.getByRole('complementary', { name: 'Sidebar' });
    expect(within(sidebar).getByRole('link', { name: 'Inventory' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(window.localStorage.getItem('stockpilot.sidebar-collapsed')).toBe('true');

    await user.click(screen.getByRole('button', { name: 'Expand sidebar' }));
    expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toBeInTheDocument();
  });

  it('opens and closes the mobile navigation drawer', async () => {
    const user = userEvent.setup();
    await renderDashboard();

    await user.click(screen.getByRole('button', { name: 'Open navigation' }));
    const dialog = screen.getByRole('dialog', { name: 'Navigation menu' });
    expect(within(dialog).getByRole('link', { name: 'Billing / POS' })).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Close navigation' }));
    expect(screen.queryByRole('dialog', { name: 'Navigation menu' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open navigation' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Navigation menu' })).not.toBeInTheDocument();
  });

  it('closes the mobile drawer after navigating', async () => {
    const user = userEvent.setup();
    await renderDashboard();

    await user.click(screen.getByRole('button', { name: 'Open navigation' }));
    const dialog = screen.getByRole('dialog', { name: 'Navigation menu' });
    await user.click(within(dialog).getByRole('link', { name: 'Suppliers' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Suppliers' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Navigation menu' })).not.toBeInTheDocument();
  });
});
