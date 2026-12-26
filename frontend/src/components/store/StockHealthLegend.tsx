import type { StockHealth } from '@/types';
import { healthMeta } from '@/utils/inventory';
import { healthColors } from '@/styles/tokens';
import { cn } from '@/utils/cn';

/** Legend order: healthy, warning, then critical. */
export const stockHealthOrder: StockHealth[] = ['healthy', 'at-risk', 'low', 'critical'];

export interface StockHealthLegendProps {
  className?: string;
}

/** Small colour legend for stock status. Labels repeat the meaning of each colour. */
export function StockHealthLegend({ className }: StockHealthLegendProps) {
  return (
    <ul
      className={cn('flex flex-wrap items-center gap-x-4 gap-y-1.5', className)}
      aria-label="Stock health legend"
    >
      {stockHealthOrder.map((status) => (
        <li key={status} className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
          <span
            className="h-2.5 w-2.5 rounded-sm"
            style={{ backgroundColor: healthColors[status] }}
            aria-hidden="true"
          />
          {healthMeta[status].label}
        </li>
      ))}
    </ul>
  );
}
