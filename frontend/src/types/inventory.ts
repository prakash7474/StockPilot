import type { StatusTone } from './navigation';

export type ProductCategory =
  | 'Grocery'
  | 'Dairy'
  | 'Bakery'
  | 'Beverages'
  | 'Clothing';

export type InventoryKind = 'grocery' | 'clothing';

export type StockHealth = 'healthy' | 'at-risk' | 'low' | 'critical';

export type RiskLevel = 'critical' | 'high' | 'medium' | 'low';

export type PerformanceTrend = 'up' | 'down' | 'flat';

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: ProductCategory;
  kind: InventoryKind;
  stock: number;
  reorderLevel: number;
  unitPrice: number;
  stockHealth: StockHealth;
}

export interface TopSellingProduct {
  id: string;
  name: string;
  category: ProductCategory;
  unitsSold: number;
  revenue: number;
  performance: string;
  trend: PerformanceTrend;
  performanceTone: StatusTone;
}

interface AlertBase {
  id: string;
  name: string;
  category: ProductCategory;
  quantity: number;
  riskLevel: RiskLevel;
  suggestedAction: string;
  batchCode?: string;
}

export interface GroceryAlert extends AlertBase {
  kind: 'grocery';
  /** ISO date string (YYYY-MM-DD). Only grocery items have expiry dates. */
  expiryDate: string;
  daysToExpiry: number;
}

export interface ClothingAlert extends AlertBase {
  kind: 'clothing';
  /** Clothing is tracked by age in inventory, never by an expiry date. */
  daysInInventory: number;
  seasonNote: string;
}

export type RiskAlert = GroceryAlert | ClothingAlert;

export interface InventoryHealthSegment {
  status: StockHealth;
  label: string;
  count: number;
  description: string;
}

export interface StockStatusMeta {
  label: string;
  tone: StatusTone;
}
