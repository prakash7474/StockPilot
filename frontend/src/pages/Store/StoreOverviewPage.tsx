import { useSearchParams } from 'react-router-dom';
import {
  DEMO_STORES,
  DEFAULT_STORE_ID,
  findStoreById,
} from '@/data/storeLayoutFixtures';
import { StoreHeader } from '@/components/store/StoreHeader';
import { StoreSummary } from '@/components/store/StoreSummary';
import { StoreVisualization } from '@/components/store/StoreVisualization';
import { FloorDetailPanel } from '@/components/store/FloorDetailPanel';

/**
 * Store Overview (Phase 1).
 * The active store and selected floor live in the URL query string:
 *   /store?store=aurelle-apparel&floor=aa-first
 * so floors are deep-linkable and the browser Back button restores state.
 */
export function StoreOverviewPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const store = findStoreById(searchParams.get('store')) ?? DEMO_STORES[0];
  const floorParam = searchParams.get('floor');
  const selectedFloor = store.floors.find((floor) => floor.id === floorParam) ?? null;

  const handleSelectStore = (storeId: string) => {
    setSearchParams(storeId === DEFAULT_STORE_ID ? {} : { store: storeId });
  };

  const handleSelectFloor = (floorId: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('floor', floorId);
    setSearchParams(next);
  };

  const handleBackToOverview = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('floor');
    setSearchParams(next);
  };

  return (
    <div className="space-y-6">
      <StoreHeader
        store={store}
        stores={DEMO_STORES}
        onSelectStore={handleSelectStore}
      />

      <StoreSummary store={store} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          <StoreVisualization
            store={store}
            selectedFloorId={selectedFloor?.id ?? null}
            onSelectFloor={handleSelectFloor}
          />
        </div>
        <div className="min-w-0">
          <FloorDetailPanel
            store={store}
            floor={selectedFloor}
            onBackToOverview={handleBackToOverview}
          />
        </div>
      </div>

      <p role="status" className="sr-only">
        {selectedFloor
          ? `Showing details for ${selectedFloor.name}, ${store.name}.`
          : `Showing store overview for ${store.name}.`}
      </p>

      <p className="text-xs text-ink-muted">
        Store layouts, floor counts and inventory figures on this page are demonstration
        data for Phase 1. No live store data or backend connection is used.
      </p>
    </div>
  );
}
