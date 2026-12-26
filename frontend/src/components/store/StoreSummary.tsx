import type { StoreLayout } from '@/types';
import type { IconName } from '@/components/ui/Icon';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { storeTypeLabels } from '@/data/storeLayoutMeta';
import { getStoreSummary } from '@/utils/storeLayout';
import { formatCurrency, formatNumber, formatPercent } from '@/utils/format';
import { healthMeta, toneSoftSurfaceClass } from '@/utils/inventory';
import type { StatusTone } from '@/types';
import { cn } from '@/utils/cn';

interface StoreStat {
  id: string;
  label: string;
  value: string;
  context: string;
  icon: IconName;
  tone: StatusTone;
}

export interface StoreSummaryProps {
  store: StoreLayout;
}

/** Summary metrics derived from the active store configuration. */
export function StoreSummary({ store }: StoreSummaryProps) {
  const summary = getStoreSummary(store);
  const health = healthMeta[summary.health];

  const stats: StoreStat[] = [
    {
      id: 'floors',
      label: 'Total floors',
      value: formatNumber(summary.floorCount),
      context: `${storeTypeLabels[store.type]} configuration`,
      icon: 'layers',
      tone: 'primary',
    },
    {
      id: 'departments',
      label: 'Total departments',
      value: formatNumber(summary.departmentCount),
      context: `Across ${summary.floorCount} ${summary.floorCount === 1 ? 'floor' : 'floors'}`,
      icon: 'grid',
      tone: 'info',
    },
    {
      id: 'products',
      label: 'Total products',
      value: formatNumber(summary.productCount),
      context: 'Active product lines',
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
    {
      id: 'value',
      label: 'Total inventory value',
      value: formatCurrency(summary.inventoryValue),
      context: 'Current stock on hand',
      icon: 'wallet',
      tone: 'success',
    },
  ];

  return (
    <section aria-labelledby="store-summary-heading">
      <h2 id="store-summary-heading" className="sr-only">
        Store summary
      </h2>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat) => (
          <li key={stat.id} className="min-w-0">
            <Card className="h-full p-4">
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
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
