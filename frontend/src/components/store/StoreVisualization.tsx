import type { StoreLayout } from '@/types';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Icon } from '@/components/ui/Icon';
import { EmptyState } from '@/components/common/EmptyState';
import { StoreIsometric } from './StoreIsometric';
import { healthMeta } from '@/utils/inventory';
import { isoHealthColors } from '@/styles/tokens';

const healthOrder = ['healthy', 'at-risk', 'low', 'critical'] as const;

export interface StoreVisualizationProps {
  store: StoreLayout;
  selectedFloorId: string | null;
  onSelectFloor: (floorId: string) => void;
}

/** Card that frames the isometric store model, its legend and scroll hint. */
export function StoreVisualization({
  store,
  selectedFloorId,
  onSelectFloor,
}: StoreVisualizationProps) {
  const floorCount = store.floors.length;

  return (
    <Card className="overflow-hidden">
      <CardHeader
        headingId="store-model-heading"
        title="Interactive store model"
        description="2.5D isometric view built from this store's configuration. Select a floor to inspect it."
        icon={<Icon name="layers" className="h-4 w-4" />}
        action={
          <Badge tone="primary">
            {floorCount} {floorCount === 1 ? 'floor' : 'floors'}
          </Badge>
        }
      />

      {floorCount === 0 ? (
        <div className="p-5">
          <EmptyState
            icon="layers"
            title="No floors configured"
            description="Add floors and departments in Configure Store to see the store model."
          />
        </div>
      ) : (
        <>
          <div
            className="px-2 py-4 sm:px-4 sm:py-6"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(28, 37, 33, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(28, 37, 33, 0.045) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          >
            <div
              role="group"
              aria-label={`Interactive floor model for ${store.name}`}
            >
              <StoreIsometric
                store={store}
                selectedFloorId={selectedFloorId}
                onSelectFloor={onSelectFloor}
              />
            </div>
            <p className="mt-2 px-2 text-xs text-ink-muted sm:hidden">
              Scroll the model sideways to see all floors.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line px-5 py-3">
            <p className="text-xs font-medium text-ink-muted">Department stock health</p>
            <ul
              className="flex flex-wrap items-center gap-x-4 gap-y-1.5"
              aria-label="Stock health legend"
            >
              {healthOrder.map((status) => (
                <li
                  key={status}
                  className="inline-flex items-center gap-1.5 text-xs text-ink-muted"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-sm"
                    style={{ backgroundColor: isoHealthColors[status].top }}
                    aria-hidden="true"
                  />
                  {healthMeta[status].label}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </Card>
  );
}
