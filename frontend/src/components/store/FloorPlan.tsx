import type { CSSProperties } from 'react';
import type { Department, Floor, FloorZone } from '@/types';
import { zoneTypeLabels } from '@/data/storeLayoutMeta';
import { healthMeta } from '@/utils/inventory';
import { formatNumber } from '@/utils/format';
import {
  getDepartmentZones,
  getFloorDepartments,
  getZoneStatus,
  toPlanRect,
  PLAN_ROW_ASPECT,
} from '@/utils/floorPlan';
import { planColors, planHealthColors } from '@/styles/tokens';
import { cn } from '@/utils/cn';

function describeDepartment(department: Department): string {
  const count = formatNumber(department.productCount);
  return `${department.name} department, ${count} ${
    department.productCount === 1 ? 'product' : 'products'
  }, stock health: ${healthMeta[department.inventoryHealth].label}`;
}

function describeZone(floor: Floor, zone: FloorZone): string {
  const department = floor.departments.find((item) => item.id === zone.departmentId);
  const departmentLabel = department ? ` in ${department.name}` : '';
  const count = zone.products.length;
  return `${zone.name}, ${zoneTypeLabels[zone.type].toLowerCase()}${departmentLabel}, ${formatNumber(
    count,
  )} ${count === 1 ? 'product' : 'products'}, stock status: ${
    healthMeta[getZoneStatus(zone)].label
  }`;
}

/** Fixture pattern for each zone kind. Colour comes from the zone's stock status. */
function zonePattern(zone: FloorZone, borderColor: string): CSSProperties {
  switch (zone.type) {
    case 'aisle':
      return {
        backgroundImage: `repeating-linear-gradient(90deg, ${borderColor}2e 0 2px, transparent 2px 9px)`,
      };
    case 'shelf':
      return {
        backgroundImage: `repeating-linear-gradient(0deg, ${borderColor}2e 0 2px, transparent 2px 8px)`,
      };
    case 'rack':
      return {
        backgroundImage: `repeating-linear-gradient(135deg, ${borderColor}33 0 1.5px, transparent 1.5px 7px)`,
      };
    case 'storage':
      return {
        backgroundImage: `repeating-linear-gradient(45deg, ${borderColor}26 0 2px, transparent 2px 8px)`,
      };
    case 'counter':
    default:
      return {};
  }
}

export interface FloorPlanProps {
  floor: Floor;
  selectedDepartmentId: string | null;
  selectedZoneId: string | null;
  onSelectDepartment: (departmentId: string) => void;
  onSelectZone: (zoneId: string) => void;
}

/**
 * Top-down 2D floor plan drawn with CSS-positioned HTML buttons.
 *
 * Every department region and every aisle, rack, shelf, counter or storage
 * area is a native button with `aria-pressed` and a descriptive label.
 * Geometry comes only from the floor grid and the fixture placements, so any
 * floor layout, department count or custom department name works.
 */
export function FloorPlan({
  floor,
  selectedDepartmentId,
  selectedZoneId,
  onSelectDepartment,
  onSelectZone,
}: FloorPlanProps) {
  const { columns, rows } = floor.grid;
  const departments = getFloorDepartments(floor);
  const selectedZone = floor.zones.find((zone) => zone.id === selectedZoneId) ?? null;
  const activeDepartmentId = selectedZone ? selectedZone.departmentId : selectedDepartmentId;

  return (
    <div
      role="group"
      aria-label={`Interactive floor plan for ${floor.name}`}
      className="relative w-full rounded-xl border border-line"
      style={{
        aspectRatio: `${Math.max(columns, 1)} / ${Math.max(rows, 1) * PLAN_ROW_ASPECT}`,
        backgroundColor: planColors.surface,
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl"
        style={{
          backgroundImage: `linear-gradient(to right, ${planColors.gridLine} 1px, transparent 1px), linear-gradient(to bottom, ${planColors.gridLine} 1px, transparent 1px)`,
          backgroundSize: `${100 / Math.max(columns, 1)}% ${100 / Math.max(rows, 1)}%`,
        }}
      />

      {departments.map((department) => {
        const palette = planHealthColors[department.inventoryHealth];
        const rect = toPlanRect(department.placement, floor.grid);
        const isSelected = department.id === selectedDepartmentId;
        const isActive = department.id === activeDepartmentId;

        return (
          <button
            key={department.id}
            type="button"
            aria-pressed={isSelected}
            aria-label={describeDepartment(department)}
            onClick={() => onSelectDepartment(department.id)}
            className={cn(
              'absolute flex cursor-pointer items-start justify-start rounded-[10px] p-1.5 text-left transition-shadow duration-150 hover:shadow-[0_0_0_2px_rgba(31,104,80,0.35)]',
              isSelected ? 'z-20 border-2' : 'z-10 border',
              isActive && 'z-20',
            )}
            style={{
              left: `${rect.left}%`,
              top: `${rect.top}%`,
              width: `${rect.width}%`,
              height: `${rect.height}%`,
              backgroundColor: palette.surface,
              borderColor: isSelected
                ? planColors.selected
                : isActive
                  ? palette.strong
                  : palette.border,
              boxShadow: isSelected ? `inset 0 0 0 1px ${planColors.selected}` : undefined,
            }}
          >
            <span
              className="pointer-events-none line-clamp-2 text-[11px] font-semibold leading-[1.2]"
              style={{ color: palette.strong }}
            >
              {department.name}
            </span>
          </button>
        );
      })}

      {departments.flatMap((department) =>
        getDepartmentZones(floor, department.id).map((zone) => {
          const palette = planHealthColors[getZoneStatus(zone)];
          const rect = toPlanRect(zone.placement, floor.grid);
          const isSelected = zone.id === selectedZoneId;

          return (
            <button
              key={zone.id}
              type="button"
              aria-pressed={isSelected}
              aria-label={describeZone(floor, zone)}
              onClick={() => onSelectZone(zone.id)}
              className={cn(
                'absolute z-30 flex cursor-pointer items-center justify-center overflow-hidden rounded-[5px] px-1 transition-shadow duration-150 hover:z-40 hover:shadow-[0_0_0_2px_rgba(31,104,80,0.4)] focus-visible:z-50',
                zone.type === 'storage' ? 'border border-dashed' : 'border',
                isSelected && 'z-50',
              )}
              style={{
                left: `${rect.left}%`,
                top: `${rect.top}%`,
                width: `${rect.width}%`,
                height: `${rect.height}%`,
                backgroundColor: palette.surface,
                borderColor: isSelected ? planColors.selected : palette.border,
                boxShadow: isSelected
                  ? `0 0 0 2px #ffffff, 0 0 0 4px ${planColors.selected}`
                  : undefined,
                color: palette.strong,
                ...zonePattern(zone, palette.border),
              }}
            >
              <span
                className={cn(
                  'pointer-events-none truncate rounded px-1 py-px text-[10px] font-semibold leading-tight',
                  isSelected ? 'bg-white' : 'bg-white/80',
                )}
              >
                {zone.shortLabel}
              </span>
            </button>
          );
        }),
      )}
    </div>
  );
}
