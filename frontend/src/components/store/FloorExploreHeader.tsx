import { Link } from 'react-router-dom';
import type { Floor, StoreLayout } from '@/types';
import type { IconName } from '@/components/ui/Icon';
import type { StatusTone } from '@/types';
import { storeTypeLabels } from '@/data/storeLayoutMeta';
import { buttonClasses } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { getFloorSummary } from '@/utils/storeLayout';
import { floorExploreHref, storeOverviewHref } from '@/utils/storeRoutes';
import { formatNumber, formatPercent } from '@/utils/format';
import { healthMeta, toneSoftSurfaceClass } from '@/utils/inventory';
import { cn } from '@/utils/cn';

interface FloorStat {
  id: string;
  label: string;
  value: string;
  context: string;
  icon: IconName;
  tone: StatusTone;
}

export interface FloorExploreHeaderProps {
  store: StoreLayout;
  floor: Floor;
}

/**
 * Header of the floor exploration page: breadcrumbs, store and floor identity,
 * floor summary metrics, floor switcher and the return link to Store Overview.
 */
export function FloorExploreHeader({ store, floor }: FloorExploreHeaderProps) {
  const summary = getFloorSummary(floor);
  const health = healthMeta[summary.health];
  const storeHref = storeOverviewHref(store.id);
  const floorOverviewHref = storeOverviewHref(store.id, floor.id);

  const stats: FloorStat[] = [
    {
      id: 'departments',
      label: 'Total departments',
      value: formatNumber(summary.departmentCount),
      context: `On ${floor.name}`,
      icon: 'grid',
      tone: 'info',
    },
    {
      id: 'products',
      label: 'Total products',
      value: formatNumber(summary.productCount),
      context: 'Across all departments',
      icon: 'package',
      tone: 'primary',
    },
    {
      id: 'health',
      label: 'Inventory health',
      value: formatPercent(summary.healthPercent),
      context: `${health.label} · weighted by products`,
      icon: 'activity',
      tone: health.tone,
    },
  ];

  return (
    <header className="space-y-4">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-muted">
          <li>
            <Link to={storeHref} className="rounded-sm hover:text-ink hover:underline">
              My Store
            </Link>
          </li>
          <li aria-hidden="true">
            <Icon name="chevron-right" className="h-3.5 w-3.5 text-ink-subtle" />
          </li>
          <li>
            <Link to={floorOverviewHref} className="rounded-sm hover:text-ink hover:underline">
              {store.name}
            </Link>
          </li>
          <li aria-hidden="true">
            <Icon name="chevron-right" className="h-3.5 w-3.5 text-ink-subtle" />
          </li>
          <li>
            <span aria-current="page" className="font-medium text-ink">
              {floor.name}
            </span>
          </li>
        </ol>
      </nav>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary-700">
            {store.name} · {storeTypeLabels[store.type]}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-[1.75rem]">
            {floor.name}
          </h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm leading-relaxed text-ink-muted">
            <span className="font-medium text-ink">
              Floor {floor.number} of {store.floors.length}
            </span>
            <span aria-hidden="true">·</span>
            <span>{floor.purpose}</span>
          </p>
        </div>
        <Link
          to={floorOverviewHref}
          className={buttonClasses({ variant: 'secondary', size: 'md', className: 'self-start' })}
        >
          <Icon name="arrow-left" className="h-4 w-4" />
          Back to Store Overview
        </Link>
      </div>

      {store.floors.length > 1 ? (
        <nav aria-label={`Floors in ${store.name}`}>
          <ul className="flex flex-wrap items-center gap-2">
            <li aria-hidden="true" className="mr-1 text-xs font-medium text-ink-muted">
              Floors
            </li>
            {store.floors.map((item) => {
              const isCurrent = item.id === floor.id;
              return (
                <li key={item.id}>
                  <Link
                    to={floorExploreHref(store.id, item.id)}
                    aria-label={`Floor ${item.number}: ${item.name}`}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={cn(
                      'inline-flex min-h-[2.5rem] items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors',
                      isCurrent
                        ? 'border-primary-200 bg-primary-50 text-primary-800'
                        : 'border-line bg-surface text-ink-muted hover:bg-canvas hover:text-ink',
                    )}
                  >
                    <span className="tabular">{item.number}</span>
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}

      <section aria-label={`Summary for ${floor.name}`}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {stats.map((stat) => (
            <li key={stat.id} className="min-w-0">
              <div className="h-full rounded-card border border-line bg-surface p-4 shadow-card">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-medium text-ink-muted sm:text-sm">{stat.label}</p>
                  <span
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                      toneSoftSurfaceClass[stat.tone],
                    )}
                  >
                    <Icon name={stat.icon} className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-2 break-words text-xl font-semibold tracking-tight text-ink tabular sm:text-2xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">{stat.context}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </header>
  );
}
