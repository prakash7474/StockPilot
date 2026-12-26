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

/** Footprint of a floor in grid cells, used to draw the isometric slab. */
export interface FloorGrid {
  columns: number;
  rows: number;
}

export interface Floor {
  id: string;
  name: string;
  /** 1-based position of the floor, starting with the ground floor. */
  number: number;
  purpose: string;
  grid: FloorGrid;
  departments: Department[];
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
