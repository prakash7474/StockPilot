import type {
  DashboardOverview,
  DateRange,
  InventoryHealthSegment,
  KpiCardData,
  SalesPoint,
} from '@/types';
import { addDays, startOfDay, toISODate } from '@/utils/date';
import { formatPercent, formatSignedPercent } from '@/utils/format';
import { demoStore } from './store';
import { demoProducts, demoTopSellingProducts } from './products';
import { riskAlerts } from './alerts';

/** Store-level totals for the demo store. */
const storeStats = {
  totalProducts: 1284,
  nearExpiryProducts: 23,
  lowStockAlerts: 14,
  inventoryValue: 1_867_400,
  potentialLoss: 64_280,
} as const;

export const inventoryHealth: InventoryHealthSegment[] = [
  {
    status: 'healthy',
    label: 'Healthy stock',
    count: 1120,
    description: 'Above reorder level with no expiry or age risk.',
  },
  {
    status: 'at-risk',
    label: 'At-risk stock',
    count: 86,
    description: 'Slow-moving, overstocked or nearing expiry.',
  },
  {
    status: 'low',
    label: 'Low stock',
    count: 54,
    description: 'At or below reorder level. Reorder soon.',
  },
  {
    status: 'critical',
    label: 'Critical stock',
    count: 24,
    description: 'Almost out of stock or already at expiry.',
  },
];

const SALES_DAYS = 30;
const TODAY_REVENUE = 86_450;

/**
 * Builds a deterministic 30-day revenue series ending today.
 * This keeps demo data stable while dates stay current.
 */
export function buildSalesSeries(referenceDate: Date = new Date()): SalesPoint[] {
  const today = startOfDay(referenceDate);

  return Array.from({ length: SALES_DAYS }, (_, index) => {
    const isLast = index === SALES_DAYS - 1;
    const date = addDays(today, index - (SALES_DAYS - 1));
    const weekendBoost = index % 7 === 5 || index % 7 === 6 ? 9_000 : 0;
    const wave = Math.sin(index * 0.9) * 6_500;
    const trend = index * 420;
    const raw = 64_000 + trend + wave + weekendBoost;
    const revenue = isLast ? TODAY_REVENUE : Math.round(raw / 50) * 50;

    return {
      date: toISODate(date),
      revenue,
      orders: Math.round(revenue / 640),
    };
  });
}

export function sliceSalesSeries(series: SalesPoint[], range: DateRange): SalesPoint[] {
  return series.slice(-range);
}

export function buildKpis(salesSeries: SalesPoint[]): KpiCardData[] {
  const todayRevenue = salesSeries[salesSeries.length - 1]?.revenue ?? 0;
  const yesterdayRevenue = salesSeries[salesSeries.length - 2]?.revenue ?? 0;
  const revenueChange =
    yesterdayRevenue > 0 ? ((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100 : 0;
  const revenueUp = revenueChange >= 0;

  return [
    {
      id: 'total-products',
      label: 'Total products',
      value: storeStats.totalProducts,
      format: 'number',
      icon: 'package',
      tone: 'primary',
      context: 'Active SKUs across 5 categories',
    },
    {
      id: 'todays-revenue',
      label: "Today's revenue",
      value: todayRevenue,
      format: 'currency',
      icon: 'rupee',
      tone: 'success',
      context: `${formatSignedPercent(revenueChange)} vs yesterday`,
      contextTrend: revenueUp ? 'up' : 'down',
    },
    {
      id: 'near-expiry',
      label: 'Near-expiry products',
      value: storeStats.nearExpiryProducts,
      format: 'number',
      icon: 'clock',
      tone: 'warning',
      context: `${formatPercent((storeStats.nearExpiryProducts / storeStats.totalProducts) * 100)} of total SKUs expire within 7 days`,
    },
    {
      id: 'low-stock',
      label: 'Low-stock alerts',
      value: storeStats.lowStockAlerts,
      format: 'number',
      icon: 'alert-triangle',
      tone: 'critical',
      context: 'At or below reorder level',
    },
    {
      id: 'inventory-value',
      label: 'Total inventory value',
      value: storeStats.inventoryValue,
      format: 'currency',
      icon: 'wallet',
      tone: 'neutral',
      context: 'Valued at current cost price',
    },
    {
      id: 'potential-loss',
      label: 'Potential inventory loss',
      value: storeStats.potentialLoss,
      format: 'currency',
      icon: 'trending-down',
      tone: 'critical',
      context: 'If at-risk stock is not sold',
    },
  ];
}

let cachedOverview: DashboardOverview | null = null;

/** Build the full demo dashboard snapshot. Data is generated relative to today. */
export function buildDashboardOverview(): DashboardOverview {
  const generatedAt = new Date();
  const salesSeries = buildSalesSeries(generatedAt);

  return {
    isDemo: true,
    generatedAt: generatedAt.toISOString(),
    store: demoStore,
    kpis: buildKpis(salesSeries),
    salesSeries,
    inventoryHealth,
    alerts: riskAlerts,
    topProducts: demoTopSellingProducts,
    searchableProducts: demoProducts,
  };
}

/** Reuse one snapshot per session so charts and KPIs stay consistent. */
export function getDemoDashboardOverview(): DashboardOverview {
  if (!cachedOverview) {
    cachedOverview = buildDashboardOverview();
  }
  return cachedOverview;
}
