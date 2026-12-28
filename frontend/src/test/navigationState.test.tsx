import { describe, expect, it } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom';
import { AppRoutes } from '@/App';

function RouterProbe() {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <div>
      <output data-testid="location">{`${location.pathname}${location.search}`}</output>
      <button type="button" onClick={() => navigate(-1)}>
        Test back
      </button>
      <button type="button" onClick={() => navigate(1)}>
        Test forward
      </button>
    </div>
  );
}

function renderAppAt(initialEntries: string | string[] = ['/']) {
  const entries = Array.isArray(initialEntries) ? initialEntries : [initialEntries];
  return render(
    <MemoryRouter
      initialEntries={entries}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <RouterProbe />
      <AppRoutes />
    </MemoryRouter>,
  );
}

function locationText(): string {
  return screen.getByTestId('location').textContent ?? '';
}

describe('URL synchronization and browser history', () => {
  it('writes floor selection to the URL and restores it on Back and Forward', async () => {
    const user = userEvent.setup();
    renderAppAt('/store');
    await screen.findByRole('heading', { level: 1, name: 'My Store' });

    await user.click(screen.getByRole('button', { name: /^Ground Floor,/ }));
    await waitFor(() => expect(locationText()).toBe('/store?floor=gv-ground'));
    expect(screen.getByRole('button', { name: /^Ground Floor,/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Ground Floor' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Mezzanine,/ }));
    await waitFor(() => expect(locationText()).toBe('/store?floor=gv-mezzanine'));
    expect(screen.getByRole('button', { name: /^Mezzanine,/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await user.click(screen.getByRole('button', { name: 'Test back' }));
    await waitFor(() => expect(locationText()).toBe('/store?floor=gv-ground'));
    expect(screen.getByRole('button', { name: /^Ground Floor,/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Ground Floor' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Test back' }));
    await waitFor(() => expect(locationText()).toBe('/store'));
    expect(screen.getByRole('heading', { level: 2, name: 'Store at a glance' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Test forward' }));
    await waitFor(() => expect(locationText()).toBe('/store?floor=gv-ground'));
    expect(screen.getByRole('button', { name: /^Ground Floor,/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('restores store, floor and franchise state with Back and Forward across pages', async () => {
    const user = userEvent.setup();
    renderAppAt('/franchise');
    await screen.findByRole('heading', { level: 1, name: 'Franchise overview' });

    await user.click(screen.getByRole('link', { name: 'Open Aurelle Apparel' }));
    await screen.findByRole('heading', { level: 1, name: 'My Store' });
    await waitFor(() => expect(locationText()).toBe('/store?store=aurelle-apparel'));
    expect(screen.getByRole('combobox', { name: 'Store' })).toHaveValue('aurelle-apparel');

    await user.click(screen.getByRole('button', { name: /^First Floor,/ }));
    await waitFor(() =>
      expect(locationText()).toBe('/store?store=aurelle-apparel&floor=aa-first'),
    );

    await user.click(screen.getByRole('link', { name: 'Explore Floor' }));
    await screen.findByRole('heading', { level: 1, name: 'First Floor' });
    await waitFor(() =>
      expect(locationText()).toBe('/store/floors/aa-first?store=aurelle-apparel'),
    );

    await user.click(screen.getByRole('button', { name: 'Test back' }));
    await waitFor(() =>
      expect(locationText()).toBe('/store?store=aurelle-apparel&floor=aa-first'),
    );
    expect(screen.getByRole('button', { name: /^First Floor,/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await user.click(screen.getByRole('button', { name: 'Test forward' }));
    await waitFor(() =>
      expect(locationText()).toBe('/store/floors/aa-first?store=aurelle-apparel'),
    );
    expect(screen.getByRole('heading', { level: 1, name: 'First Floor' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Test back' }));
    await user.click(screen.getByRole('button', { name: 'Test back' }));
    await user.click(screen.getByRole('button', { name: 'Test back' }));
    await screen.findByRole('heading', { level: 1, name: 'Franchise overview' });
    expect(locationText()).toBe('/franchise');

    await user.click(screen.getByRole('button', { name: 'Test forward' }));
    await screen.findByRole('heading', { level: 1, name: 'My Store' });
    expect(screen.getByRole('combobox', { name: 'Store' })).toHaveValue('aurelle-apparel');
  });

  it('synchronizes floor-plan selection with the URL', async () => {
    const user = userEvent.setup();
    renderAppAt('/store/floors/gv-ground');

    const plan = await screen.findByRole('group', {
      name: 'Interactive floor plan for Ground Floor',
    });
    const department = within(plan)
      .getAllByRole('button')
      .find((button) => (button.getAttribute('aria-label') ?? '').startsWith('Produce & Greens department'));
    expect(department).toBeTruthy();
    await user.click(department as HTMLElement);
    await waitFor(() => expect(locationText()).toBe('/store/floors/gv-ground?dept=gv-produce'));

    const aisle = within(plan)
      .getAllByRole('button')
      .find((button) => (button.getAttribute('aria-label') ?? '').startsWith('Aisle P1 · Fruits'));
    expect(aisle).toBeTruthy();
    await user.click(aisle as HTMLElement);
    await waitFor(() =>
      expect(locationText()).toBe('/store/floors/gv-ground?dept=gv-produce&zone=gv-produce-p1'),
    );

    await user.click(screen.getByRole('button', { name: 'Test back' }));
    await waitFor(() => expect(locationText()).toBe('/store/floors/gv-ground?dept=gv-produce'));
    expect(
      within(screen.getByRole('complementary', { name: 'Floor details' })).getByRole('heading', {
        level: 2,
        name: 'Produce & Greens',
      }),
    ).toBeInTheDocument();
  });
});

describe('Direct URL access and major page navigation', () => {
  it.each([
    ['/store', 'My Store'],
    ['/store/floors/gv-ground', 'Ground Floor'],
    ['/store/floors/ve-third?store=volt-electronics', 'Third Floor'],
    ['/inventory?product=DAI-1001', 'Product Discovery'],
    ['/store-builder?step=layout', 'Store Builder'],
    ['/franchise?branch=aurelle-apparel', 'Franchise overview'],
    ['/billing', 'Billing / POS'],
    ['/missing-page', 'Page not found'],
  ])('loads %s directly', async (path, heading) => {
    renderAppAt(path);
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
  });

  it('navigates between all major pages from the sidebar', async () => {
    const user = userEvent.setup();
    renderAppAt('/');
    await screen.findByRole('heading', { level: 1, name: 'Store overview' });

    const sidebar = () => screen.getByRole('complementary', { name: 'Sidebar' });

    await user.click(within(sidebar()).getByRole('link', { name: 'Franchise' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Franchise overview' }),
    ).toBeInTheDocument();

    await user.click(within(sidebar()).getByRole('link', { name: 'My Store' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'My Store' }),
    ).toBeInTheDocument();

    await user.click(within(sidebar()).getByRole('link', { name: 'Store Builder' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Store Builder' }),
    ).toBeInTheDocument();

    await user.click(within(sidebar()).getByRole('link', { name: 'Inventory' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Product Discovery' }),
    ).toBeInTheDocument();

    await user.click(within(sidebar()).getByRole('link', { name: 'Overview' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Store overview' }),
    ).toBeInTheDocument();
  });
});
