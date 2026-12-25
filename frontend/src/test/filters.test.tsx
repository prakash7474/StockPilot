import { describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from './renderApp';
import { getDemoDashboardOverview, sliceSalesSeries } from '@/data/dashboard';
import { formatCurrency } from '@/utils/format';

const overview = getDemoDashboardOverview();

async function renderDashboard() {
  renderApp('/');
  await screen.findByRole('heading', { level: 1, name: 'Store overview' });
}

describe('Dashboard interactions', () => {
  it('updates the sales chart and summary when the date range changes', async () => {
    const user = userEvent.setup();
    await renderDashboard();

    const salesCard = () =>
      screen.getByRole('heading', { name: 'Sales performance' }).closest('section') as HTMLElement;

    expect(within(salesCard()).getByText(/last 30 days/)).toBeInTheDocument();
    expect(within(salesCard()).getByText('30-day view')).toBeInTheDocument();

    const rangeGroup = screen.getByRole('group', { name: 'Date range' });
    await user.click(within(rangeGroup).getByRole('button', { name: '7 days' }));

    expect(within(rangeGroup).getByRole('button', { name: '7 days' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(within(salesCard()).getByText(/last 7 days/)).toBeInTheDocument();
    expect(within(salesCard()).getByText('7-day view')).toBeInTheDocument();

    const total7 = sliceSalesSeries(overview.salesSeries, 7).reduce(
      (sum, point) => sum + point.revenue,
      0,
    );
    expect(within(salesCard()).getByText(formatCurrency(total7))).toBeInTheDocument();

    await user.click(within(rangeGroup).getByRole('button', { name: '14 days' }));
    const total14 = sliceSalesSeries(overview.salesSeries, 14).reduce(
      (sum, point) => sum + point.revenue,
      0,
    );
    expect(within(salesCard()).getByText(formatCurrency(total14))).toBeInTheDocument();
  });

  it('opens and updates the notifications dropdown', async () => {
    const user = userEvent.setup();
    await renderDashboard();

    const trigger = screen.getByRole('button', { name: /Notifications, 3 unread/ });
    await user.click(trigger);

    const menu = screen.getByRole('menu', { name: 'Notifications' });
    expect(within(menu).getByText('New near-expiry alert')).toBeInTheDocument();

    await user.click(within(menu).getByRole('menuitem', { name: /Mark all as read/ }));
    expect(within(menu).getByText('All caught up')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Notifications' })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu', { name: 'Notifications' })).not.toBeInTheDocument();
  });

  it('opens the profile menu and navigates to settings', async () => {
    const user = userEvent.setup();
    await renderDashboard();

    await user.click(screen.getByRole('button', { name: 'Open profile menu' }));
    const menu = screen.getByRole('menu', { name: 'Profile menu' });
    expect(within(menu).getByText(/Demo profile/)).toBeInTheDocument();

    await user.click(within(menu).getByRole('menuitem', { name: /Settings/ }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Settings' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Planned · Sprint 2')).toBeInTheDocument();
  });

  it('focuses the expiry alert section from the quick action button', async () => {
    const user = userEvent.setup();
    await renderDashboard();

    const scrollSpy = vi.spyOn(window.HTMLElement.prototype, 'scrollIntoView');
    await user.click(screen.getByRole('button', { name: /^Review expiry alerts/ }));

    const section = document.getElementById('expiry-alerts');
    expect(section).not.toBeNull();
    expect(section).toHaveFocus();
    expect(scrollSpy).toHaveBeenCalled();
  });
});
