import type { TopSellingProduct } from '@/types';
import { Icon } from '@/components/ui/Icon';
import { StatusBadge } from './StatusBadge';
import { formatCurrency, formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';

export interface ProductSummaryItemProps {
  product: TopSellingProduct;
  rank: number;
}

const trendIcon = {
  up: 'trending-up',
  down: 'trending-down',
  flat: 'minus',
} as const;

export function ProductSummaryItem({ product, rank }: ProductSummaryItemProps) {
  const trendColor =
    product.trend === 'up'
      ? 'text-success'
      : product.trend === 'down'
        ? 'text-critical'
        : 'text-ink-subtle';

  return (
    <li className="flex items-center gap-3 px-5 py-3.5">
      <span className="w-5 shrink-0 text-xs font-semibold text-ink-subtle tabular">
        {String(rank).padStart(2, '0')}
      </span>

      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm font-medium leading-snug text-ink" title={product.name}>
          {product.name}
        </p>
        <p className="mt-0.5 text-xs text-ink-muted">
          {product.category} · <span className="tabular">{formatNumber(product.unitsSold)}</span>{' '}
          units sold
        </p>
      </div>

      <div className="shrink-0 text-right">
        <p className="flex items-center justify-end gap-1 text-sm font-semibold text-ink tabular">
          <Icon
            name={trendIcon[product.trend] ?? 'minus'}
            className={cn('h-3.5 w-3.5', trendColor)}
          />
          {formatCurrency(product.revenue)}
        </p>
        <div className="mt-1 flex justify-end">
          <StatusBadge tone={product.performanceTone}>{product.performance}</StatusBadge>
        </div>
      </div>
    </li>
  );
}
