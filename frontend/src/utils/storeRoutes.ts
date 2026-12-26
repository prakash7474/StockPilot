import type { Floor, StoreLayout } from '@/types';
import { DEFAULT_STORE_ID, DEMO_STORES, findStoreById } from '@/data/storeLayoutFixtures';

function appendQuery(path: string, params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) search.set(key, value);
  });
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}

/** Link to Store Overview, optionally with a floor selected. Default store stays out of the URL. */
export function storeOverviewHref(storeId: string, floorId?: string): string {
  return appendQuery('/store', {
    store: storeId === DEFAULT_STORE_ID ? undefined : storeId,
    floor: floorId,
  });
}

/** Link to floor exploration for one floor of a store. */
export function floorExploreHref(storeId: string, floorId: string): string {
  return appendQuery(`/store/floors/${encodeURIComponent(floorId)}`, {
    store: storeId === DEFAULT_STORE_ID ? undefined : storeId,
  });
}

/** Find the demonstration store that owns a floor id. */
export function findStoreByFloorId(floorId: string): StoreLayout | undefined {
  return DEMO_STORES.find((store) => store.floors.some((floor) => floor.id === floorId));
}

/**
 * Resolve a floor route. The floor id is the route key; the store query is used
 * first, then the store that owns the floor is used.
 */
export function findStoreAndFloor(
  storeId: string | null | undefined,
  floorId: string,
): { store: StoreLayout; floor: Floor } | undefined {
  const preferred = findStoreById(storeId);
  const preferredFloor = preferred?.floors.find((floor) => floor.id === floorId);
  if (preferred && preferredFloor) return { store: preferred, floor: preferredFloor };

  for (const store of DEMO_STORES) {
    const floor = store.floors.find((item) => item.id === floorId);
    if (floor) return { store, floor };
  }
  return undefined;
}
