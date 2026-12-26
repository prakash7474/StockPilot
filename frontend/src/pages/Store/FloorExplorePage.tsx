import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { buttonClasses } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { EmptyState } from '@/components/common/EmptyState';
import { DEMO_STORES, DEFAULT_STORE_ID, findStoreById } from '@/data/storeLayoutFixtures';
import { FloorExploreHeader } from '@/components/store/FloorExploreHeader';
import { FloorPlanCard } from '@/components/store/FloorPlanCard';
import { FloorExplorePanel } from '@/components/store/FloorExplorePanel';
import { findStoreAndFloor } from '@/utils/storeRoutes';

/**
 * Floor exploration (Phase 2).
 * The URL keeps the floor in the path and the store, department and zone in
 * the query string:
 *   /store/floors/gv-ground?dept=gv-produce&zone=gv-produce-p1
 * so every selection is deep-linkable and browser Back/Forward restore it.
 */
export function FloorExplorePage() {
  const { floorId } = useParams<{ floorId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [inspecting, setInspecting] = useState(false);

  const resolved = floorId ? findStoreAndFloor(searchParams.get('store'), floorId) : undefined;
  const store = resolved?.store ?? findStoreById(searchParams.get('store')) ?? DEMO_STORES[0];
  const floor = resolved?.floor ?? null;

  const zoneParam = searchParams.get('zone');
  const selectedZone = floor?.zones.find((zone) => zone.id === zoneParam) ?? null;
  const deptParam = searchParams.get('dept');
  const departmentFromParam =
    floor?.departments.find((department) => department.id === deptParam) ?? null;
  const selectedDepartment = selectedZone
    ? (floor?.departments.find((department) => department.id === selectedZone.departmentId) ??
      null)
    : departmentFromParam;

  // Leaving or changing the selection also closes the inspection view.
  useEffect(() => {
    setInspecting(false);
  }, [floorId, selectedDepartment?.id, selectedZone?.id]);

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

  const updateSelection = (mutate: (params: URLSearchParams) => void) => {
    const next = new URLSearchParams(searchParams);
    mutate(next);
    if (store.id === DEFAULT_STORE_ID) {
      next.delete('store');
    } else {
      next.set('store', store.id);
    }
    setInspecting(false);
    setSearchParams(next);
  };

  const handleSelectDepartment = (departmentId: string) => {
    updateSelection((next) => {
      next.set('dept', departmentId);
      next.delete('zone');
    });
  };

  const handleSelectZone = (zoneId: string) => {
    const zone = floor.zones.find((item) => item.id === zoneId);
    if (!zone) return;
    updateSelection((next) => {
      next.set('zone', zoneId);
      next.set('dept', zone.departmentId);
    });
  };

  const handleClearSelection = () => {
    updateSelection((next) => {
      next.delete('dept');
      next.delete('zone');
    });
  };

  const statusText =
    selectedZone && selectedDepartment
      ? `Showing ${selectedZone.name} in ${selectedDepartment.name}, ${floor.name}.`
      : selectedDepartment && inspecting
        ? `Showing inspection for ${selectedDepartment.name}, ${floor.name}.`
        : selectedDepartment
          ? `Showing ${selectedDepartment.name} department, ${floor.name}.`
          : `Showing floor overview for ${floor.name}.`;

  return (
    <div className="space-y-6">
      <FloorExploreHeader store={store} floor={floor} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          <FloorPlanCard
            floor={floor}
            selectedDepartmentId={selectedDepartment?.id ?? null}
            selectedZoneId={selectedZone?.id ?? null}
            onSelectDepartment={handleSelectDepartment}
            onSelectZone={handleSelectZone}
          />
        </div>
        <aside aria-label="Floor details" className="min-w-0">
          <FloorExplorePanel
            floor={floor}
            selectedDepartment={selectedDepartment}
            selectedZone={selectedZone}
            inspecting={inspecting}
            onSelectDepartment={handleSelectDepartment}
            onSelectZone={handleSelectZone}
            onClearSelection={handleClearSelection}
            onStartInspect={() => setInspecting(true)}
            onStopInspect={() => setInspecting(false)}
          />
        </aside>
      </div>

      <p role="status" className="sr-only">
        {statusText}
      </p>

      <p className="text-xs text-ink-muted">
        Floor plans, locations and product samples on this page are demonstration data for
        Phase 2. No live store data or backend connection is used.
      </p>
    </div>
  );
}
