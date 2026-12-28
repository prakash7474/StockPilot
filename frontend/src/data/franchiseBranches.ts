import type { FranchiseBranch, FranchiseBranchSummary } from '@/types';
import { findStoreById } from './storeLayoutFixtures';
import { storeTypeLabels } from './storeLayoutMeta';
import { getStoreSummary } from '@/utils/storeLayout';

/**
 * Franchise demonstration branches. Each branch points at one of the existing
 * store layouts so switching a branch also switches floors, departments and
 * inventory summaries. Alert counts and alert text are local demo data.
 */
export const FRANCHISE_BRANCHES: FranchiseBranch[] = [
  {
    id: 'green-valley-market',
    storeId: 'green-valley-market',
    name: 'Green Valley Market',
    location: 'Indiranagar, Bengaluru',
    typeLabel: storeTypeLabels.supermarket,
    tagline: 'Three-floor supermarket with fresh food, packaged goods and bulk storage.',
    criticalAlerts: [
      {
        id: 'gv-critical-1',
        title: 'Returns & Damages needs review',
        detail: '9 leaking milk cartons and 14 damaged biscuit packs are in the returns area.',
      },
      {
        id: 'gv-critical-2',
        title: 'Bread batch reaches expiry today',
        detail: 'Britannia Brown Bread 400g batch B-2418 has 18 packs left.',
      },
    ],
    nearExpiryAlerts: [
      {
        id: 'gv-expiry-1',
        title: 'Amul Taaza Toned Milk 1L · B-2412',
        detail: '24 units expire tomorrow in Aisle D1 · Milk & Curd.',
      },
      {
        id: 'gv-expiry-2',
        title: 'Britannia Brown Bread 400g · B-2418',
        detail: '18 packs expire today in Aisle B1 · Breads & Buns.',
      },
      {
        id: 'gv-expiry-3',
        title: 'FreshCorner Paneer 200g · B-2421',
        detail: '32 packs expire in 3 days in Aisle D1 · Milk & Curd.',
      },
      {
        id: 'gv-expiry-4',
        title: 'Tropicana Orange Juice 1L · B-2430',
        detail: '12 bottles expire in 6 days in Aisle B2 · Juices & Water.',
      },
    ],
  },
  {
    id: 'aurelle-apparel',
    storeId: 'aurelle-apparel',
    name: 'Aurelle Apparel',
    location: 'Koramangala, Bengaluru',
    typeLabel: storeTypeLabels.clothing,
    tagline: 'Two-floor clothing store with menswear, womenswear, childrenswear and racks.',
    criticalAlerts: [
      {
        id: 'aa-critical-1',
        title: "Kids' Printed T-Shirt Pack of 2 is critical",
        detail: 'Only 9 units remain in Rack D2 · Casuals on the First Floor.',
      },
    ],
    nearExpiryAlerts: [],
    nearExpiryNote: 'Clothing does not use expiry dates. Age and season risk are tracked separately.',
  },
  {
    id: 'volt-electronics',
    storeId: 'volt-electronics',
    name: 'Volt Electronics',
    location: 'MG Road, Bengaluru',
    typeLabel: storeTypeLabels.electronics,
    tagline: 'Four-floor electronics store with display counters, service desks and reserve stock.',
    criticalAlerts: [
      {
        id: 've-critical-1',
        title: 'Open-Box & Returns stock is critical',
        detail: 'Open-box phones, laptops and damaged units need inspection.',
      },
      {
        id: 've-critical-2',
        title: 'Sealed 55-inch TV cartons are nearly out',
        detail: 'Only 4 sealed 55-inch TV cartons remain in TV Stock Bay.',
      },
    ],
    nearExpiryAlerts: [],
    nearExpiryNote: 'Electronics are tracked by stock and warranty, not by expiry dates.',
  },
];

export function findFranchiseBranch(id: string | null | undefined): FranchiseBranch | undefined {
  if (!id) return undefined;
  return FRANCHISE_BRANCHES.find((branch) => branch.id === id || branch.storeId === id);
}

export function getFranchiseBranchSummary(branch: FranchiseBranch): FranchiseBranchSummary {
  const store = findStoreById(branch.storeId);
  if (!store) {
    return {
      branch,
      floorCount: 0,
      departmentCount: 0,
      productCount: 0,
      inventoryValue: 0,
      healthPercent: 100,
      health: 'healthy',
      criticalAlertCount: branch.criticalAlerts.length,
      nearExpiryAlertCount: branch.nearExpiryAlerts.length,
    };
  }
  const summary = getStoreSummary(store);
  return {
    branch,
    floorCount: summary.floorCount,
    departmentCount: summary.departmentCount,
    productCount: summary.productCount,
    inventoryValue: summary.inventoryValue,
    healthPercent: summary.healthPercent,
    health: summary.health,
    criticalAlertCount: branch.criticalAlerts.length,
    nearExpiryAlertCount: branch.nearExpiryAlerts.length,
  };
}

export function getFranchiseBranchSummaries(): FranchiseBranchSummary[] {
  return FRANCHISE_BRANCHES.map(getFranchiseBranchSummary);
}