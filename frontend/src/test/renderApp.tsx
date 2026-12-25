import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '@/App';

export function renderApp(initialEntries: string | string[] = ['/']) {
  const entries = Array.isArray(initialEntries) ? initialEntries : [initialEntries];
  return render(
    <MemoryRouter
      initialEntries={entries}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <AppRoutes />
    </MemoryRouter>,
  );
}

/** Render the app and wait for the dashboard overview to load. */
export async function renderDashboard() {
  const result = renderApp('/');
  await screen.findByRole('heading', { level: 1, name: 'Store overview' });
  return result;
}
