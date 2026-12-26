import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardPage } from '@/pages/Dashboard/DashboardPage';
import { StoreOverviewPage } from '@/pages/Store/StoreOverviewPage';
import { FloorExplorePlaceholderPage } from '@/pages/Store/FloorExplorePlaceholderPage';
import { PlaceholderPage } from '@/pages/Placeholder/PlaceholderPage';
import { NotFoundPage } from '@/pages/Placeholder/NotFoundPage';
import { navItems } from '@/data/navigation';

/** Routes with a dedicated page instead of the future-module placeholder. */
const dedicatedRoutes = new Set(['/store']);

/** Route tree exported for tests with a MemoryRouter. */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="store" element={<StoreOverviewPage />} />
        <Route path="store/floors/:floorId" element={<FloorExplorePlaceholderPage />} />
        {navItems
          .filter((item) => !item.end && !dedicatedRoutes.has(item.to))
          .map((item) => (
            <Route
              key={item.to}
              path={item.to.replace(/^\//, '')}
              element={<PlaceholderPage item={item} />}
            />
          ))}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AppRoutes />
    </BrowserRouter>
  );
}
