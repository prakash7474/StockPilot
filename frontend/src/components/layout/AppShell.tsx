import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { demoProducts } from '@/data/products';
import { DesktopSidebar, MobileSidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { cn } from '@/utils/cn';

const STORAGE_KEY = 'stockpilot.sidebar-collapsed';

function readCollapsedPreference(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function AppShell() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState<boolean>(readCollapsedPreference);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(collapsed));
    } catch {
      // Storage can be unavailable in private mode. Sidebar still works without it.
    }
  }, [collapsed]);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-primary-700 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <DesktopSidebar collapsed={collapsed} onToggleCollapse={() => setCollapsed((v) => !v)} />
      <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className={cn('flex min-h-screen flex-col', collapsed ? 'lg:pl-[4.75rem]' : 'lg:pl-64')}>
        <Topbar onOpenNavigation={() => setMobileOpen(true)} products={demoProducts} />

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-content flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
