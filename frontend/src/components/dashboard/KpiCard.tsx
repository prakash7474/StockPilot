import type { KpiCardData } from '@/types';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { toneSoftSurfaceClass } from '@/utils/inventory';
import { formatCurrency, formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';

export function KpiCard({ kpi }: { kpi: KpiCardData }) {
  const value = kpi.format === 'currency' ? formatCurrency(kpi.value) : formatNumber(kpi.value);
  const contextIcon =
    kpi.contextTrend === 'up'
      ? 'trending-up'
      : kpi.contextTrend === 'down'
        ? 'trending-down'
        : null;

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-ink-muted">{kpi.label}</p>
        <span
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
            toneSoftSurfaceClass[kpi.tone],
          )}
        >
          <Icon name={kpi.icon} className="h-[18px] w-[18px]" />
        </span>
      </div>

      <p className="mt-3 text-2xl font-semibold tracking-tight text-ink tabular">{value}</p>

      <p
        className={cn(
          'mt-2 flex items-start gap-1.5 text-xs leading-relaxed',
          kpi.contextTrend === 'up'
            ? 'text-success'
            : kpi.contextTrend === 'down'
              ? 'text-critical'
              : 'text-ink-muted',
        )}
      >
        {contextIcon ? <Icon name={contextIcon} className="mt-0.5 h-3.5 w-3.5" /> : null}
        <span>{kpi.context}</span>
      </p>
    </Card>
  );
}
