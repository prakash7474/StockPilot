import type {
  Department,
  Floor,
  FloorSummary,
  StockHealth,
  StoreLayout,
  StoreSummary,
} from '@/types';

/** Product-weighted contribution of each stock health status to the health score. */
const healthWeights: Record<StockHealth, number> = {
  healthy: 1,
  'at-risk': 0.7,
  low: 0.4,
  critical: 0.1,
};

/** Convert a weighted stock health percentage (0-100) to a status. */
export function healthFromPercent(percent: number): StockHealth {
  if (percent >= 85) return 'healthy';
  if (percent >= 70) return 'at-risk';
  if (percent >= 50) return 'low';
  return 'critical';
}

function summarizeDepartments(departments: Department[]): FloorSummary {
  const productCount = departments.reduce((sum, department) => sum + department.productCount, 0);
  const inventoryValue = departments.reduce(
    (sum, department) => sum + department.inventoryValue,
    0,
  );
  const weightedHealth = departments.reduce(
    (sum, department) => sum + department.productCount * healthWeights[department.inventoryHealth],
    0,
  );
  // An empty department list has no stock at risk, so it counts as fully healthy.
  const healthPercent =
    productCount === 0 ? 100 : Math.round((weightedHealth / productCount) * 1000) / 10;

  return {
    departmentCount: departments.length,
    productCount,
    inventoryValue,
    healthPercent,
    health: healthFromPercent(healthPercent),
  };
}

/** Aggregate product counts, value and stock health for one floor. */
export function getFloorSummary(floor: Floor): FloorSummary {
  return summarizeDepartments(floor.departments);
}

/** Aggregate the summary values shown on the Store Overview for a whole store. */
export function getStoreSummary(store: StoreLayout): StoreSummary {
  const departments = store.floors.flatMap((floor) => floor.departments);
  return {
    ...summarizeDepartments(departments),
    floorCount: store.floors.length,
  };
}
