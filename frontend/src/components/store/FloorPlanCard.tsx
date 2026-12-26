import type { Floor } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Card, CardHeader } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { EmptyState } from '@/components/common/EmptyState';
import { FloorPlan } from './FloorPlan';
import { StockHealthLegend } from './StockHealthLegend';

export interface FloorPlanCardProps {
  floor: Floor;
  selectedDepartmentId: string | null;
  selectedZoneId: string | null;
  onSelectDepartment: (departmentId: string) => void;
  onSelectZone: (zoneId: string) => void;
}

/** Card that frames the 2D floor plan, its scroll hint and the status legend. */
export function FloorPlanCard({
  floor,
  selectedDepartmentId,
  selectedZoneId,
  onSelectDepartment,
  onSelectZone,
}: FloorPlanCardProps) {
  const departmentCount = floor.departments.length;
  const hasDepartments = departmentCount > 0;

  return (
    <Card>
      <CardHeader
        headingId="floor-plan-heading"
        title="Floor plan"
        description={`Top-down view of ${floor.name}. Select a department, aisle or rack to inspect it.`}
        icon={<Icon name="layers" className="h-4 w-4" />}
        action={
          <Badge tone="primary">
            {departmentCount} {departmentCount === 1 ? 'department' : 'departments'}
          </Badge>
        }
      />

      {!hasDepartments ? (
        <div className="p-5">
          <EmptyState
            icon="layers"
            title="No departments on this floor"
            description="Add departments in Configure Store to see the floor plan."
          />
        </div>
      ) : (
        <>
          <div className="px-2 py-4 sm:px-4 sm:py-5">
            <div className="overflow-x-auto scrollbar-thin">
              <div className="min-w-[36rem] p-2">
                <FloorPlan
                  floor={floor}
                  selectedDepartmentId={selectedDepartmentId}
                  selectedZoneId={selectedZoneId}
                  onSelectDepartment={onSelectDepartment}
                  onSelectZone={onSelectZone}
                />
              </div>
            </div>
            <p className="mt-2 px-2 text-xs text-ink-muted sm:hidden">
              Scroll the floor plan sideways. You can also pick a department or location from
              the list below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line px-5 py-3">
            <p className="text-xs font-medium text-ink-muted">Stock status</p>
            <StockHealthLegend />
          </div>
        </>
      )}
    </Card>
  );
}
