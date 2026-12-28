import { useCallback, useState } from 'react';
import type { DateRange } from '@/types';
import { useDashboardOverview } from '@/hooks/useDashboardOverview';
import { DashboardSkeleton } from '@/components/dashboard/DashboardSkeleton';
import { WelcomeHeader } from '@/components/dashboard/WelcomeHeader';
import { KpiGrid } from '@/components/dashboard/KpiGrid';
import { SalesChart } from '@/components/dashboard/SalesChart';
import { InventoryHealth } from '@/components/dashboard/InventoryHealth';
import { RiskAlerts } from '@/components/dashboard/RiskAlerts';
import { TopProducts } from '@/components/dashboard/TopProducts';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';

export function DashboardPage() {
  const { status, data, error, reload } = useDashboardOverview();
  const [range, setRange] = useState<DateRange>(30);

  const handleReviewAlerts = useCallback(() => {
    const section = document.getElementById('expiry-alerts');
    if (!section) return;
    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
    section.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
    section.focus({ preventScroll: true });
  }, []);

  if (status === 'loading' && !data) {
    return <DashboardSkeleton />;
  }

  if (status === 'error') {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Store overview</h1>
        <ErrorState
          title="Dashboard data is unavailable"
          message={error ?? 'The dashboard could not be loaded.'}
          onRetry={reload}
        />
      </div>
    );
  }

  if (!data || (data.kpis.length === 0 && data.alerts.length === 0)) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Store overview</h1>
        <EmptyState
          icon="chart"
          title="No store data yet"
          description="Dashboard metrics will appear here after products and sales are recorded."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <WelcomeHeader store={data.store} range={range} onRangeChange={setRange} />

      <KpiGrid kpis={data.kpis} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <SalesChart series={data.salesSeries} range={range} />
        </div>
        <div className="min-w-0">
          <InventoryHealth segments={data.inventoryHealth} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <RiskAlerts alerts={data.alerts} />
        </div>
        <div className="min-w-0">
          <TopProducts products={data.topProducts} />
        </div>
      </div>

      <QuickActions onReviewAlerts={handleReviewAlerts} />

      <p className="text-xs text-ink-muted">
        All figures on this dashboard are demonstration data for Sprint 1. No live
        store data or backend connection is used.
      </p>
    </div>
  );
}
