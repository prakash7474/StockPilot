import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { buttonClasses } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { EmptyState } from '@/components/common/EmptyState';
import {
  DEMO_STORES,
  DEFAULT_STORE_ID,
  findStoreById,
} from '@/data/storeLayoutFixtures';
import { departmentTypeMeta } from '@/data/storeLayoutMeta';
import { healthMeta } from '@/utils/inventory';
import { formatNumber } from '@/utils/format';
import { healthColors } from '@/styles/tokens';

/**
 * Route target for the Explore Floor action.
 * Floor-level exploration (aisles, shelves, product locations) is Phase 2 work,
 * so this page clearly labels the route as future functionality.
 */
export function FloorExplorePlaceholderPage() {
  const { floorId } = useParams<{ floorId: string }>();
  const [searchParams] = useSearchParams();
  const store = findStoreById(searchParams.get('store')) ?? DEMO_STORES[0];
  const floor = store.floors.find((item) => item.id === floorId);

  const backParams = new URLSearchParams();
  if (store.id !== DEFAULT_STORE_ID) backParams.set('store', store.id);
  if (floor) backParams.set('floor', floor.id);
  const query = backParams.toString();
  const backHref = query ? `/store?${query}` : '/store';

  if (!floor) {
    return (
      <div className="mx-auto max-w-xl py-10">
        <EmptyState
          icon="layers"
          titleAs="h1"
          title="Floor not found"
          description={`No floor matches "${floorId ?? ''}" in ${store.name}.`}
          action={
            <Link to="/store" className={buttonClasses({ variant: 'primary', size: 'md' })}>
              <Icon name="store" className="h-4 w-4" />
              Back to My Store
            </Link>
          }
        />
      </div>
    );
  }

  const productCount = floor.departments.reduce(
    (sum, department) => sum + department.productCount,
    0,
  );

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        to={backHref}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
      >
        <Icon name="arrow-left" className="h-4 w-4" />
        Back to My Store
      </Link>

      <Card className="p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
              <Icon name="layers" className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary-700">
                {store.name} · Floor {floor.number}
              </p>
              <h1 className="mt-1 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                {floor.name}
              </h1>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                {floor.purpose}
              </p>
            </div>
          </div>
          <Badge tone="info" withDot className="self-start">
            Planned · Phase 2
          </Badge>
        </div>

        <div className="mt-6 rounded-lg border border-line bg-canvas px-4 py-3 text-sm leading-relaxed text-ink-muted">
          <p>
            Floor exploration is planned for Phase 2. This route is in place, but aisles,
            shelves and product locations are not built yet.
          </p>
          <p className="mt-2 text-xs">
            {formatNumber(productCount)}{' '}
            {productCount === 1 ? 'product' : 'products'} across{' '}
            {floor.departments.length}{' '}
            {floor.departments.length === 1 ? 'department' : 'departments'} on this
            floor.
          </p>
        </div>

        <div className="mt-6">
          <h2 className="text-sm font-semibold text-ink">Departments on this floor</h2>
          {floor.departments.length === 0 ? (
            <p className="mt-2 text-sm text-ink-muted">No departments on this floor yet.</p>
          ) : (
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {floor.departments.map((department) => (
                <li
                  key={department.id}
                  className="flex items-start gap-2.5 rounded-lg border border-line px-3 py-2.5"
                >
                  <span
                    className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: healthColors[department.inventoryHealth] }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="break-words text-sm font-medium text-ink">
                      {department.name}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {departmentTypeMeta[department.type].label} ·{' '}
                      {formatNumber(department.productCount)}{' '}
                      {department.productCount === 1 ? 'product' : 'products'} ·{' '}
                      {healthMeta[department.inventoryHealth].label}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-6">
          <Link to={backHref} className={buttonClasses({ variant: 'primary', size: 'md' })}>
            <Icon name="arrow-left" className="h-4 w-4" />
            Back to floor overview
          </Link>
        </div>
      </Card>
    </div>
  );
}
