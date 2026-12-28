import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import type { Product } from '@/types';
import { findNavItem } from '@/data/navigation';
import { demoStore } from '@/data/store';
import { findStoreById } from '@/data/storeLayoutFixtures';
import { findStoreByFloorId } from '@/utils/storeRoutes';
import { SearchField } from '@/components/common/SearchField';
import { Icon } from '@/components/ui/Icon';
import { Badge } from '@/components/ui/Badge';
import { NotificationMenu } from './NotificationMenu';
import { ProfileMenu } from './ProfileMenu';

export interface TopbarProps {
  onOpenNavigation: () => void;
  products: Product[];
}

export function Topbar({ onOpenNavigation, products }: TopbarProps) {
  const location = useLocation();
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const pageTitle = findNavItem(location.pathname)?.label ?? 'StockPilot';
  // My Store keeps the active demonstration store in the URL; floor exploration
  // also identifies the store by the floor id in the path.
  const floorMatch = /^\/store\/floors\/([^/]+)/.exec(location.pathname);
  const floorStore = floorMatch ? findStoreByFloorId(decodeURIComponent(floorMatch[1])) : undefined;
  const activeStore =
    (floorStore ?? findStoreById(new URLSearchParams(location.search).get('store')))?.name ??
    demoStore.name;

  useEffect(() => {
    setMobileSearchOpen(false);
  }, [location.pathname, location.search]);

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenNavigation}
          aria-label="Open navigation"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-ink-muted hover:bg-canvas hover:text-ink lg:hidden"
        >
          <Icon name="menu" className="h-[18px] w-[18px]" />
        </button>

        <div className="hidden min-w-0 sm:block">
          <p className="text-[11px] font-medium uppercase tracking-wide text-ink-subtle">
            Workspace
          </p>
          <p className="truncate text-sm font-semibold text-ink">{pageTitle}</p>
        </div>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
          <SearchField products={products} className="hidden w-56 md:block lg:w-72" />

          <button
            type="button"
            onClick={() => setMobileSearchOpen((value) => !value)}
            aria-label={mobileSearchOpen ? 'Close search' : 'Open search'}
            aria-expanded={mobileSearchOpen}
            aria-controls="mobile-search"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted hover:bg-canvas hover:text-ink md:hidden"
          >
            <Icon name="search" className="h-[18px] w-[18px]" />
          </button>

          <div
            className="hidden items-center gap-2 rounded-lg border border-line bg-canvas/70 px-3 py-1.5 xl:flex"
            aria-label={`Current store: ${activeStore}`}
          >
            <Icon name="store" className="h-4 w-4 text-ink-subtle" />
            <span className="max-w-44 truncate text-sm font-medium text-ink">
              {activeStore}
            </span>
            <Badge tone="neutral">Single store</Badge>
          </div>

          <NotificationMenu />
          <ProfileMenu />
        </div>
      </div>

      {mobileSearchOpen ? (
        <div id="mobile-search" className="border-t border-line px-4 py-2.5 md:hidden">
          <SearchField
            products={products}
            autoFocus
            inputClassName="h-10"
            onNavigate={() => setMobileSearchOpen(false)}
          />
        </div>
      ) : null}
    </header>
  );
}
