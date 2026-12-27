import type { StockHealth } from './inventory';

export interface BranchAlert {
  id: string;
  title: string;
  detail: string;
}

export interface FranchiseBranch {
  id: string;
  storeId: string;
  name: string;
  location: string;
  typeLabel: string;
  tagline: string;
  criticalAlerts: BranchAlert[];
  nearExpiryAlerts: BranchAlert[];
  /** Short note shown when a branch has no near-expiry tracking. */
  nearExpiryNote?: string;
}

export interface FranchiseBranchSummary {
  branch: FranchiseBranch;
  floorCount: number;
  departmentCount: number;
  productCount: number;
  inventoryValue: number;
  healthPercent: number;
  health: StockHealth;
  criticalAlertCount: number;
  nearExpiryAlertCount: number;
}