import type {
  Department,
  DepartmentPlacement,
  Floor,
  FloorGrid,
  FloorZone,
  StockHealth,
  ZoneProduct,
} from '@/types';

/** Extra vertical space per grid cell on the 2D plan, so rows stay readable. */
export const PLAN_ROW_ASPECT = 1.2;

const statusSeverity: Record<StockHealth, number> = {
  healthy: 0,
  'at-risk': 1,
  low: 2,
  critical: 3,
};

/**
 * Stock status of a zone: the worst status across its sampled products.
 * A zone without products counts as healthy.
 */
export function getZoneStatus(zone: Pick<FloorZone, 'products'>): StockHealth {
  return zone.products.reduce<StockHealth>(
    (worst, product) =>
      statusSeverity[product.status] > statusSeverity[worst] ? product.status : worst,
    'healthy',
  );
}

/** Count sampled products by stock status. */
export function countProductsByStatus(products: ZoneProduct[]): Record<StockHealth, number> {
  const counts: Record<StockHealth, number> = {
    healthy: 0,
    'at-risk': 0,
    low: 0,
    critical: 0,
  };
  products.forEach((product) => {
    counts[product.status] += 1;
  });
  return counts;
}

function comparePlacement(
  a: { placement: DepartmentPlacement },
  b: { placement: DepartmentPlacement },
): number {
  return a.placement.y - b.placement.y || a.placement.x - b.placement.x;
}

/** Departments in reading order: top to bottom, then left to right. */
export function getFloorDepartments(floor: Floor): Department[] {
  return [...floor.departments].sort(comparePlacement);
}

/** Zones of one department in reading order: top to bottom, then left to right. */
export function getDepartmentZones(floor: Floor, departmentId: string): FloorZone[] {
  return floor.zones.filter((zone) => zone.departmentId === departmentId).sort(comparePlacement);
}

export interface ZoneLocation {
  department: Department | undefined;
  /** 1-based row of the zone inside its department. */
  row: number;
  rowCount: number;
}

/** Human-readable position of a zone: its department and its row inside it. */
export function getZoneLocation(floor: Floor, zone: FloorZone): ZoneLocation {
  const department = floor.departments.find((item) => item.id === zone.departmentId);
  const zones = getDepartmentZones(floor, zone.departmentId);
  const index = zones.findIndex((item) => item.id === zone.id);
  return {
    department,
    row: index >= 0 ? index + 1 : 1,
    rowCount: Math.max(zones.length, 1),
  };
}

/** A rectangle on the plan, in percent of the plan width and height. */
export interface PlanRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Convert a grid placement on a floor into percent coordinates for the 2D plan. */
export function toPlanRect(placement: DepartmentPlacement, grid: FloorGrid): PlanRect {
  const columns = Math.max(grid.columns, 1);
  const rows = Math.max(grid.rows, 1);
  return {
    left: (placement.x / columns) * 100,
    top: (placement.y / rows) * 100,
    width: (placement.width / columns) * 100,
    height: (placement.depth / rows) * 100,
  };
}
