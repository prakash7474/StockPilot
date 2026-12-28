import type { StockHealth } from './inventory';

/** Exact physical location for one product or variant. */
export interface ProductDiscoveryLocation {
  storeId: string;
  storeName: string;
  floorId: string;
  floorName: string;
  departmentId: string;
  departmentName: string;
  zoneId: string;
  zoneName: string;
  zoneType: string;
  aisle: string;
  shelf: string;
  position: string;
}

export interface ProductDiscoveryBatch {
  id: string;
  batchNumber: string;
  quantity: number;
  expiryDate: string;
  riskStatus: StockHealth;
}

export interface ProductDiscoveryVariantSize {
  size: string;
  stock: number;
  location?: ProductDiscoveryLocation;
}

export interface ProductDiscoveryVariant {
  id: string;
  color: string;
  colorHex: string;
  imageSeed: string;
  sizes: ProductDiscoveryVariantSize[];
  location?: ProductDiscoveryLocation;
}

export interface DiscoveryProduct {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  category: string;
  kind: 'grocery' | 'clothing';
  imageSeed: string;
  quantity: number;
  stockHealth: StockHealth;
  sellingPrice: number;
  supplier: string;
  location: ProductDiscoveryLocation;
  variants?: ProductDiscoveryVariant[];
  batches?: ProductDiscoveryBatch[];
  description?: string;
}