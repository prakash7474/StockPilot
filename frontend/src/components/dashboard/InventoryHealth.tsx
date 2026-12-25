import type { InventoryHealthSegment } from '@/types';
import { ChartCard } from '@/components/common/ChartCard';
import { Icon } from '@/components/ui/Icon';
import { healthColors } from '@/styles/tokens';
import { formatNumber, formatPercent } from '@/utils/format';

export interface InventoryHealthProps {
  segments: InventoryHealthSegment[];
}

export function InventoryHealth({ segments }: InventoryHealthProps) {
  const total = segments.reduce((sum, segment) => sum + segment.count, 0);

  return (
    <ChartCard
      headingId="inventory-health-heading"
      title="Inventory health"
      description={`${formatNumber(total)} SKUs grouped by stock and risk status`}
      icon={<Icon name="package" className="h-4 w-4" />}
    >
      <div
        className="flex h-3 w-full overflow-hidden rounded-full bg-canvas"
        role="img"
        aria-label={`Inventory health split: ${segments
          .map(
            (segment) =>
              `${segment.label} ${formatPercent(total ? (segment.count / total) * 100 : 0)}`,
          )
          .join(', ')}`}
      >
        {segments.map((segment) => (
          <span
            key={segment.status}
            style={{
              width: `${total ? (segment.count / total) * 100 : 0}%`,
              backgroundColor: healthColors[segment.status],
            }}
          />
        ))}
      </div>

      <ul className="mt-5 space-y-4" aria-label="Inventory health categories">
        {segments.map((segment) => {
          const percent = total ? (segment.count / total) * 100 : 0;
          return (
            <li key={segment.status} className="flex items-start gap-3">
              <span
                className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: healthColors[segment.status] }}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-medium text-ink">{segment.label}</p>
                  <p className="text-sm font-semibold text-ink tabular">
                    {formatNumber(segment.count)}
                    <span className="ml-1.5 text-xs font-normal text-ink-muted">
                      {formatPercent(percent)}
                    </span>
                  </p>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                  {segment.description}
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-5 rounded-lg bg-canvas px-3 py-2 text-xs leading-relaxed text-ink-muted">
        <span className="font-medium text-ink">How to read this: </span>
        stock health combines stock level against the reorder level with expiry or
        age risk. Healthy items need no action today.
      </p>
    </ChartCard>
  );
}
