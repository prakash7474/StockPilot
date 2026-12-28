import { Link } from 'react-router-dom';
import type { StoreLayout } from '@/types';
import { storeTypeLabels } from '@/data/storeLayoutMeta';
import { Badge } from '@/components/ui/Badge';
import { buttonClasses } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { getStoreSummary } from '@/utils/storeLayout';
import { StoreSelector } from './StoreSelector';

export interface StoreHeaderProps {
  store: StoreLayout;
  stores: StoreLayout[];
  onSelectStore: (storeId: string) => void;
}

export function StoreHeader({ store, stores, onSelectStore }: StoreHeaderProps) {
  const summary = getStoreSummary(store);

  return (
    <header className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary-700">
            Store overview
          </p>
          <Badge tone="info" withDot>
            Demo data
          </Badge>
        </div>

        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-[1.75rem]">
          My Store
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-muted">
          A visual model of your physical store. Select a floor to see its departments,
          product count and stock health.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-muted">
          <span className="inline-flex min-w-0 items-center gap-2">
            <Icon name="store" className="h-4 w-4 shrink-0 text-ink-subtle" />
            <span className="min-w-0">
              <span className="font-medium text-ink">{store.name}</span> · {store.location}
            </span>
          </span>
          <span className="inline-flex items-center gap-2">
            <Icon name="layers" className="h-4 w-4 shrink-0 text-ink-subtle" />
            <span>
              {storeTypeLabels[store.type]} · {summary.floorCount}{' '}
              {summary.floorCount === 1 ? 'floor' : 'floors'} · {summary.departmentCount}{' '}
              {summary.departmentCount === 1 ? 'department' : 'departments'}
            </span>
          </span>
          <Link
            to="/franchise"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-700 hover:underline"
          >
            <Icon name="compass" className="h-4 w-4 shrink-0" />
            Franchise overview
          </Link>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start xl:shrink-0">
        <StoreSelector stores={stores} value={store.id} onChange={onSelectStore} />
        <Link
          to="/store-builder"
          className={buttonClasses({
            variant: 'secondary',
            size: 'md',
            className: 'w-full sm:mt-[1.375rem] sm:w-auto',
          })}
        >
          <Icon name="settings" className="h-4 w-4" />
          Configure Store
        </Link>
      </div>
    </header>
  );
}
