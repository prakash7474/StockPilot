import type {
  Department,
  FloorZone,
  StockHealth,
  ZoneProduct,
  ZoneType,
} from '@/types';

/** Zone data without its computed placement. */
export type ZoneDef = Omit<FloorZone, 'placement'>;

/** Compact product builder. The SKU is unique, so it also serves as the product id. */
export function p(sku: string, name: string, stock: number, status: StockHealth): ZoneProduct {
  return { sku, name, stock, status };
}

/** Compact zone builder; placement is computed inside the parent department. */
export function z(
  id: string,
  departmentId: string,
  name: string,
  shortLabel: string,
  type: ZoneType,
  products: ZoneProduct[],
): ZoneDef {
  return { id, departmentId, name, shortLabel, type, products };
}

const ZONE_TOP_OFFSET = 0.62;
const ZONE_AREA_HEIGHT = 1.26;
const ZONE_GAP = 0.12;
const ZONE_SIDE_PADDING = 0.25;

/**
 * Turn zone definitions into placed zones. Each zone becomes a horizontal bar
 * inside its department, below the department label. The order of the
 * definitions for a department is the top-to-bottom order on the plan.
 */
export function attachZones(departments: Department[], defs: ZoneDef[]): FloorZone[] {
  const zones: FloorZone[] = [];

  for (const department of departments) {
    const rows = defs.filter((def) => def.departmentId === department.id);
    if (rows.length === 0) continue;

    const rowHeight = (ZONE_AREA_HEIGHT - ZONE_GAP * (rows.length - 1)) / rows.length;
    rows.forEach((def, index) => {
      zones.push({
        ...def,
        placement: {
          x: department.placement.x + ZONE_SIDE_PADDING,
          y: department.placement.y + ZONE_TOP_OFFSET + index * (rowHeight + ZONE_GAP),
          width: department.placement.width - ZONE_SIDE_PADDING * 2,
          depth: rowHeight,
        },
      });
    });
  }

  return zones;
}
