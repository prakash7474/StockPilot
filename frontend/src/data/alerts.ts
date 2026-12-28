import type { RiskAlert } from '@/types';
import { isoDateFromToday } from '@/utils/date';

/**
 * Demo expiry and stock-risk alerts, already prioritised by risk.
 * Grocery items carry batch and expiry data.
 * Clothing items carry age and seasonal demand data only (never an expiry date).
 */
export const riskAlerts: RiskAlert[] = [
  {
    id: 'alt-001',
    kind: 'grocery',
    name: 'Amul Taaza Toned Milk 1L',
    category: 'Dairy',
    quantity: 24,
    riskLevel: 'critical',
    batchCode: 'B-2412',
    expiryDate: isoDateFromToday(1),
    daysToExpiry: 1,
    suggestedAction: 'Apply a 25% markdown today and move stock to the front display.',
  },
  {
    id: 'alt-002',
    kind: 'grocery',
    name: 'Britannia Brown Bread 400g',
    category: 'Bakery',
    quantity: 18,
    riskLevel: 'critical',
    batchCode: 'B-2418',
    expiryDate: isoDateFromToday(0),
    daysToExpiry: 0,
    suggestedAction: 'Clear the remaining batch today at a bundle discount.',
  },
  {
    id: 'alt-003',
    kind: 'grocery',
    name: 'FreshCorner Paneer 200g',
    category: 'Dairy',
    quantity: 32,
    riskLevel: 'high',
    batchCode: 'B-2421',
    expiryDate: isoDateFromToday(3),
    daysToExpiry: 3,
    suggestedAction: 'Plan a 15% markdown for the next 48 hours.',
  },
  {
    id: 'alt-004',
    kind: 'clothing',
    name: "Men's Linen Shirt - Sky Blue",
    category: 'Clothing',
    quantity: 34,
    riskLevel: 'high',
    daysInInventory: 96,
    seasonNote: 'Summer peak has passed; demand is falling.',
    suggestedAction: 'Add to the end-of-season markdown and stop reordering.',
  },
  {
    id: 'alt-005',
    kind: 'clothing',
    name: "Women's Floral Kurta Set",
    category: 'Clothing',
    quantity: 22,
    riskLevel: 'medium',
    daysInInventory: 74,
    seasonNote: 'Festive demand is active in the local market.',
    suggestedAction: 'Bundle with a festive offer and place near the entrance.',
  },
  {
    id: 'alt-006',
    kind: 'grocery',
    name: 'Tropicana Orange Juice 1L',
    category: 'Beverages',
    quantity: 12,
    riskLevel: 'medium',
    batchCode: 'B-2430',
    expiryDate: isoDateFromToday(6),
    daysToExpiry: 6,
    suggestedAction: 'Reorder after this batch clears; review shelf placement.',
  },
];
