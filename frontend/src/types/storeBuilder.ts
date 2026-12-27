/** Store formats offered in the vendor store builder. */
export type BuilderStoreType =
  | 'supermarket'
  | 'grocery'
  | 'clothing'
  | 'electronics'
  | 'general';

/** Physical fixture kinds that can be placed on a builder floor canvas. */
export type LayoutElementType =
  | 'aisle'
  | 'section'
  | 'shelf'
  | 'rack'
  | 'counter'
  | 'storage';

export interface BuilderFloor {
  id: string;
  name: string;
  description: string;
  /** 1-based display order. */
  number: number;
}

export interface BuilderDepartment {
  id: string;
  name: string;
  floorId: string;
  description: string;
  color: string;
}

/** A placed physical element on a floor canvas. Coordinates use a 12 by 8 grid. */
export interface LayoutElement {
  id: string;
  type: LayoutElementType;
  name: string;
  floorId: string;
  departmentId: string | null;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface VariantLocationMapping {
  variantId: string;
  color: string;
  elementId: string | null;
  shelfPosition: string;
}

export interface ProductLocationMapping {
  productId: string;
  floorId: string | null;
  departmentId: string | null;
  elementId: string | null;
  shelfPosition: string;
  variantLocations: VariantLocationMapping[];
}

export interface StoreConfiguration {
  id: string;
  name: string;
  logoUrl: string;
  storeType: BuilderStoreType;
  address: string;
  branchName: string;
  branchDetails: string;
  floors: BuilderFloor[];
  departments: BuilderDepartment[];
  layoutElements: LayoutElement[];
  productMappings: ProductLocationMapping[];
  updatedAt: string;
  savedAt: string | null;
}

export interface StoreTemplate {
  id: BuilderStoreType | 'blank';
  label: string;
  description: string;
  create: () => StoreConfiguration;
}

export const BUILDER_GRID = { columns: 12, rows: 8 } as const;

export type BuilderWizardStepId =
  | 'store-details'
  | 'floors'
  | 'departments'
  | 'layout'
  | 'product-mapping'
  | 'preview';