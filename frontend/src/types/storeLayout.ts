import type { StockHealth } from './inventory';

/** Retail formats supported by the store model. */
export type StoreType = 'supermarket' | 'clothing' | 'electronics';

/** Department categories used to label and group store areas. */
export type DepartmentType =
  | 'produce'
  | 'dairy'
  | 'bakery'
  | 'checkout'
  | 'beverages'
  | 'snacks'
  | 'household'
  | 'staples'
  | 'frozen'
  | 'storage'
  | 'womenswear'
  | 'ethnicwear'
  | 'accessories'
  | 'menswear'
  | 'kidswear'
  | 'denim'
  | 'footwear'
  | 'stockroom'
  | 'mobiles'
  | 'computing'
  | 'gaming'
  | 'television'
  | 'audio'
  | 'appliances'
  | 'service';

/** Position of a department on a floor grid, in whole grid cells. */
export interface DepartmentPlacement {
  x: number;
  y: number;
  width: number;
  depth: number;
}

export interface Department {
  id: string;
  name: string;
  type: DepartmentType;
  productCount: number;
  inventoryHealth: StockHealth;
  /** Value of the stock held in this department, in INR. */
  inventoryValue: number;
  /** Location of the department on its floor grid, used for the isometric view. */
  placement: DepartmentPlacement;
}

/** Footprint of a floor in grid cells, used to draw the isometric slab and the 2D plan. */
export interface FloorGrid {
  columns: number;
  rows: number;
}

/** Kind of physical fixture drawn on the 2D floor plan. */
export type ZoneType = 'aisle' | 'rack' | 'shelf' | 'counter' | 'storage';

export interface ZoneProduct {
  sku: string;
  name: string;
  stock: number;
  status: StockHealth;
}

/**
 * A selectable location on a floor plan (aisle, rack, shelf, counter or storage area).
 * Zones belong to a department by id and may be placed anywhere inside it.
 */
export interface FloorZone {
  id: string;
  name: string;
  /** Very short label drawn on the plan, for example "P1". */
  shortLabel: string;
  type: ZoneType;
  departmentId: string;
  /** Position on the floor grid in grid cells. May use fractions of a cell. */
  placement: DepartmentPlacement;
  /** Sample of products assigned to this location. */
  products: ZoneProduct[];
}

export interface Floor {
  id: string;
  name: string;
  /** 1-based position of the floor, starting with the ground floor. */
  number: number;
  purpose: string;
  grid: FloorGrid;
  departments: Department[];
  zones: FloorZone[];
}

export interface StoreLayout {
  id: string;
  name: string;
  type: StoreType;
  location: string;
  floors: Floor[];
}

export interface FloorSummary {
  departmentCount: number;
  productCount: number;
  inventoryValue: number;
  /** Product-weighted stock health from 0 to 100. */
  healthPercent: number;
  health: StockHealth;
}

export interface StoreSummary extends FloorSummary {
  floorCount: number;
}
