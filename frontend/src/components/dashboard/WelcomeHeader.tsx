import type { DateRange, DemoStore } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Icon } from '@/components/ui/Icon';
import { DateRangeFilter } from '@/components/common/DateRangeFilter';
import { formatLongDate } from '@/utils/date';

export interface WelcomeHeaderProps {
  store: DemoStore;
  range: DateRange;
  onRangeChange: (range: DateRange) => void;
}

export function WelcomeHeader({ store, range, onRangeChange }: WelcomeHeaderProps) {
  const today = new Date();

  return (
    <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary-700">
            Overview
          </p>
          <Badge tone="info" withDot>
            Demo data
          </Badge>
        </div>

        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-[1.75rem]">
          Store overview
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-muted">
          A daily view of sales, stock health and items that need attention at{' '}
          {store.name}.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-muted">
          <span className="inline-flex items-center gap-2">
            <Icon name="calendar" className="h-4 w-4 text-ink-subtle" />
            <time dateTime={today.toISOString().slice(0, 10)}>{formatLongDate(today)}</time>
          </span>
          <span className="inline-flex items-center gap-2">
            <Icon name="store" className="h-4 w-4 text-ink-subtle" />
            <span>
              <span className="font-medium text-ink">{store.name}</span> · {store.location}
            </span>
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5 lg:items-end">
        <span className="text-xs font-medium text-ink-muted">Sales date range</span>
        <DateRangeFilter value={range} onChange={onRangeChange} />
      </div>
    </header>
  );
}
