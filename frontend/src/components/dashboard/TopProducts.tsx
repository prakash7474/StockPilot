import type { TopSellingProduct } from '@/types';
import { ProductSummaryItem } from '@/components/common/ProductSummaryItem';
import { EmptyState } from '@/components/common/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';

export interface TopProductsProps {
  products: TopSellingProduct[];
}

export function TopProducts({ products }: TopProductsProps) {
  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50 text-primary-700">
            <Icon name="trending-up" className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-ink">Top-selling products</h2>
            <p className="mt-0.5 text-xs text-ink-muted">Last 7 days · demo data</p>
          </div>
        </div>
        <Badge tone="neutral">By revenue</Badge>
      </div>

      {products.length > 0 ? (
        <>
          <ul className="divide-y divide-line">
            {products.map((product, index) => (
              <ProductSummaryItem key={product.id} product={product} rank={index + 1} />
            ))}
          </ul>
          <p className="border-t border-line px-5 py-3 text-xs text-ink-muted">
            Performance is based on units sold and revenue trend for the period.
          </p>
        </>
      ) : (
        <div className="p-5">
          <EmptyState
            compact
            icon="chart"
            title="No sales in this period"
            description="Top-selling products will appear after sales are recorded."
          />
        </div>
      )}
    </Card>
  );
}
