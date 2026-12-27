import type { StoreLayout } from '@/types';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Icon } from '@/components/ui/Icon';
import { EmptyState } from '@/components/common/EmptyState';
import { StoreIsometric } from './StoreIsometric';
import { StockHealthLegend } from './StockHealthLegend';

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
          <div className="border-b border-line px-4 py-3 sm:hidden">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Quick floor selection
            </p>
            <div
              className="mt-2 flex flex-wrap gap-2"
              role="group"
              aria-label="Quick floor selection"
            >
              {store.floors.map((floor) => {
                const isSelected = floor.id === selectedFloorId;
                return (
                  <button
                    key={floor.id}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={`Select floor ${floor.name}`}
                    onClick={() => onSelectFloor(floor.id)}
                    className={`min-h-[2.75rem] rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                      isSelected
                        ? 'border-primary-200 bg-primary-50 text-primary-800'
                        : 'border-line bg-surface text-ink-muted hover:bg-canvas hover:text-ink'
                    }`}
                  >
                    {floor.number}. {floor.name}
                  </button>
                );
              })}
            </div>
          </div>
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
            <StockHealthLegend />
          </div>
        </>
      )}
    </Card>
  );
}
