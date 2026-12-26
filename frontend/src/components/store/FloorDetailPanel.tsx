import { Link } from 'react-router-dom';
import type { Floor, StoreLayout } from '@/types';
import { departmentTypeMeta, storeTypeLabels } from '@/data/storeLayoutMeta';
import { DEFAULT_STORE_ID } from '@/data/storeLayoutFixtures';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonClasses } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { getFloorSummary } from '@/utils/storeLayout';
import { formatNumber, formatPercent } from '@/utils/format';
import { healthMeta } from '@/utils/inventory';
import { healthColors } from '@/styles/tokens';

export interface FloorDetailPanelProps {
  store: StoreLayout;
  floor: Floor | null;
  onBackToOverview: () => void;
}

function OverviewContent({ store }: { store: StoreLayout }) {
  return (
    <div>
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
          <Icon name="store" className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-primary-700">
            Store overview
          </p>
          <h2 className="mt-0.5 text-lg font-semibold tracking-tight text-ink">
            Store at a glance
          </h2>
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-ink-muted">
        {store.name} is set up in the {storeTypeLabels[store.type].toLowerCase()} format
        at {store.location}. Select any floor in the model to see its departments,
        product count and stock health.
      </p>

      <div className="mt-5">
        <h3 className="text-sm font-semibold text-ink">
          Floor directory
          <span className="ml-1.5 text-xs font-normal text-ink-muted">
            ({store.floors.length})
          </span>
        </h3>
        {store.floors.length === 0 ? (
          <p className="mt-2 rounded-lg border border-dashed border-line px-3 py-3 text-xs text-ink-muted">
            No floors are configured for this store yet.
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {store.floors.map((floor) => {
              const summary = getFloorSummary(floor);
              return (
                <li
                  key={floor.id}
                  className="rounded-lg border border-line bg-canvas/50 px-3 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="min-w-0 truncate text-sm font-medium text-ink">
                      {floor.name}
                    </p>
                    <Badge tone={healthMeta[summary.health].tone}>
                      {healthMeta[summary.health].label}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {formatNumber(summary.productCount)}{' '}
                    {summary.productCount === 1 ? 'product' : 'products'} ·{' '}
                    {summary.departmentCount}{' '}
                    {summary.departmentCount === 1 ? 'department' : 'departments'}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <p className="mt-4 flex items-start gap-2 rounded-lg bg-primary-50 px-3 py-2 text-xs leading-relaxed text-primary-800">
        <Icon name="info" className="mt-0.5 h-3.5 w-3.5" />
        Pick a floor from the store model. Each floor is a button, so you can also move
        with Tab and select it with Enter.
      </p>
    </div>
  );
}

function SelectedFloorContent({
  store,
  floor,
  onBackToOverview,
}: {
  store: StoreLayout;
  floor: Floor;
  onBackToOverview: () => void;
}) {
  const summary = getFloorSummary(floor);
  const health = healthMeta[summary.health];
  const storeQuery = store.id === DEFAULT_STORE_ID ? '' : `?store=${encodeURIComponent(store.id)}`;
  const exploreHref = `/store/floors/${floor.id}${storeQuery}`;

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-primary-700">
            Floor {floor.number} of {store.floors.length}
          </p>
          <h2 className="mt-0.5 text-lg font-semibold tracking-tight text-ink">
            {floor.name}
          </h2>
        </div>
        <Badge tone={health.tone} withDot className="shrink-0">
          {health.label}
        </Badge>
      </div>

      <p className="mt-2 text-sm leading-relaxed text-ink-muted">{floor.purpose}</p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-line bg-canvas/60 px-3 py-2.5">
          <p className="text-[11px] font-medium uppercase tracking-wide text-ink-subtle">
            Products
          </p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-ink tabular">
            {formatNumber(summary.productCount)}
          </p>
        </div>
        <div className="rounded-lg border border-line bg-canvas/60 px-3 py-2.5">
          <p className="text-[11px] font-medium uppercase tracking-wide text-ink-subtle">
            Stock health
          </p>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="text-xl font-semibold tracking-tight text-ink tabular">
              {formatPercent(summary.healthPercent)}
            </span>
            <span className="text-xs text-ink-muted">weighted</span>
          </p>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-ink">Departments</h3>
          <span className="text-xs text-ink-muted">{summary.departmentCount}</span>
        </div>
        {floor.departments.length === 0 ? (
          <p className="mt-2 rounded-lg border border-dashed border-line px-3 py-3 text-xs text-ink-muted">
            This floor has no departments yet.
          </p>
        ) : (
          <ul
            className="mt-2 divide-y divide-line rounded-lg border border-line"
            aria-label={`Departments on ${floor.name}`}
          >
            {floor.departments.map((department) => (
              <li key={department.id} className="flex items-center gap-3 px-3 py-2.5">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: healthColors[department.inventoryHealth] }}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-medium text-ink">
                    {department.name}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {departmentTypeMeta[department.type].label} ·{' '}
                    {formatNumber(department.productCount)}{' '}
                    {department.productCount === 1 ? 'product' : 'products'}
                  </p>
                </div>
                <Badge
                  tone={healthMeta[department.inventoryHealth].tone}
                  className="shrink-0"
                >
                  {healthMeta[department.inventoryHealth].label}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-5 flex flex-col gap-2">
        <Link to={exploreHref} className={buttonClasses({ variant: 'primary', size: 'md' })}>
          <Icon name="compass" className="h-4 w-4" />
          Explore Floor
        </Link>
        <Button variant="secondary" onClick={onBackToOverview} className="w-full">
          <Icon name="arrow-left" className="h-4 w-4" />
          Back to store overview
        </Button>
      </div>
    </div>
  );
}

/**
 * Right-hand panel of the Store Overview.
 * Shows store details until a floor is selected, then shows that floor's overview.
 */
export function FloorDetailPanel({ store, floor, onBackToOverview }: FloorDetailPanelProps) {
  return (
    <Card className="p-5 xl:sticky xl:top-24">
      {floor ? (
        <SelectedFloorContent
          store={store}
          floor={floor}
          onBackToOverview={onBackToOverview}
        />
      ) : (
        <OverviewContent store={store} />
      )}
    </Card>
  );
}
