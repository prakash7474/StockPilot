import type { IconName } from '@/components/ui/Icon';
import type { StatusTone } from './navigation';
import type {
  InventoryHealthSegment,
  Product,
  RiskAlert,
  TopSellingProduct,
} from './inventory';

export type KpiValueFormat = 'number' | 'currency';

export interface KpiCardData {
  id: string;
  label: string;
  value: number;
  format: KpiValueFormat;
  icon: IconName;
  tone: StatusTone;
  context: string;
  contextTrend?: 'up' | 'down' | 'flat';
}

export interface SalesPoint {
  /** ISO date string (YYYY-MM-DD). */
  date: string;
  revenue: number;
  orders: number;
}

export interface DemoStore {
  id: string;
  name: string;
  location: string;
  type: string;
}

export interface DemoUser {
  name: string;
  role: string;
  email: string;
  initials: string;
}

export interface DemoNotification {
  id: string;
  title: string;
  body: string;
  timeLabel: string;
  tone: StatusTone;
  icon: IconName;
}

export interface DashboardOverview {
  /** Always true until real API data replaces the fixtures. */
  isDemo: boolean;
  generatedAt: string;
  store: DemoStore;
  kpis: KpiCardData[];
  salesSeries: SalesPoint[];
  inventoryHealth: InventoryHealthSegment[];
  alerts: RiskAlert[];
  topProducts: TopSellingProduct[];
  searchableProducts: Product[];
}
