import type {
  BuilderDepartment,
  BuilderFloor,
  LayoutElement,
  LayoutElementType,
  StoreConfiguration,
} from '@/types';
import { BUILDER_GRID } from '@/types';
import { layoutElementDefaults } from '@/data/storeBuilderTemplates';

let idCounter = 0;

export function createBuilderId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

/** Convert an element placement in grid cells to percentage coordinates. */
export function toCanvasRect(
  element: Pick<LayoutElement, 'x' | 'y' | 'width' | 'height'>,
  grid: { columns: number; rows: number } = BUILDER_GRID,
) {
  const columns = Math.max(grid.columns, 1);
  const rows = Math.max(grid.rows, 1);
  return {
    left: (element.x / columns) * 100,
    top: (element.y / rows) * 100,
    width: (element.width / columns) * 100,
    height: (element.height / rows) * 100,
  };
}

/** Keep an element inside the canvas with a minimum size of one grid cell. */
export function clampPlacement(element: LayoutElement): LayoutElement {
  const width = Math.min(Math.max(1, Math.round(element.width)), BUILDER_GRID.columns);
  const height = Math.min(Math.max(1, Math.round(element.height)), BUILDER_GRID.rows);
  const x = Math.min(Math.max(0, Math.round(element.x)), BUILDER_GRID.columns - width);
  const y = Math.min(Math.max(0, Math.round(element.y)), BUILDER_GRID.rows - height);
  return { ...element, x, y, width, height };
}

/** Pick a simple next placement for a newly added palette element. */
export function nextPlacement(
  floorElements: LayoutElement[],
  type: LayoutElementType,
): { x: number; y: number; width: number; height: number } {
  const defaults = layoutElementDefaults[type];
  const index = floorElements.length;
  const column = index % 4;
  const row = Math.floor(index / 4) % 4;
  const x = Math.min(1 + column * 3, BUILDER_GRID.columns - defaults.width);
  const y = Math.min(1 + row * 2, BUILDER_GRID.rows - defaults.height);
  return { x, y, width: defaults.width, height: defaults.height };
}

export function normalizeFloorNumbers(floors: BuilderFloor[]): BuilderFloor[] {
  return floors.map((floor, index) => ({ ...floor, number: index + 1 }));
}

export function getFloorDepartments(
  departments: BuilderDepartment[],
  floorId: string,
): BuilderDepartment[] {
  return departments.filter((department) => department.floorId === floorId);
}

export function getFloorElements(elements: LayoutElement[], floorId: string): LayoutElement[] {
  return elements.filter((element) => element.floorId === floorId);
}

export interface StoreDetailsErrors {
  name?: string;
  address?: string;
}

/** Validate the store details step. */
export function validateStoreDetails(config: Pick<StoreConfiguration, 'name' | 'address'>): StoreDetailsErrors {
  const errors: StoreDetailsErrors = {};
  if (!config.name.trim()) errors.name = 'Enter a store name.';
  if (!config.address.trim()) errors.address = 'Enter the store address.';
  return errors;
}

/** Remove dependent records when a floor is removed. */
export function removeFloorFromConfig(config: StoreConfiguration, floorId: string): StoreConfiguration {
  const removedDepartmentIds = new Set(
    config.departments.filter((department) => department.floorId === floorId).map((department) => department.id),
  );
  return {
    ...config,
    floors: normalizeFloorNumbers(config.floors.filter((floor) => floor.id !== floorId)),
    departments: config.departments.filter((department) => department.floorId !== floorId),
    layoutElements: config.layoutElements.filter(
      (element) =>
        element.floorId !== floorId &&
        (element.departmentId === null || !removedDepartmentIds.has(element.departmentId)),
    ),
    productMappings: config.productMappings.map((mapping) => ({
      ...mapping,
      floorId: mapping.floorId === floorId ? null : mapping.floorId,
      departmentId:
        mapping.departmentId && removedDepartmentIds.has(mapping.departmentId)
          ? null
          : mapping.departmentId,
      elementId: mapping.floorId === floorId ? null : mapping.elementId,
      variantLocations: mapping.variantLocations.map((variant) => ({
        ...variant,
        elementId: mapping.floorId === floorId ? null : variant.elementId,
      })),
    })),
  };
}

/** Remove dependent records when a department is removed. */
export function removeDepartmentFromConfig(
  config: StoreConfiguration,
  departmentId: string,
): StoreConfiguration {
  return {
    ...config,
    departments: config.departments.filter((department) => department.id !== departmentId),
    layoutElements: config.layoutElements.map((element) =>
      element.departmentId === departmentId ? { ...element, departmentId: null } : element,
    ),
    productMappings: config.productMappings.map((mapping) => ({
      ...mapping,
      departmentId: mapping.departmentId === departmentId ? null : mapping.departmentId,
    })),
  };
}

/** Remove dependent records when a layout element is removed. */
export function removeElementFromConfig(config: StoreConfiguration, elementId: string): StoreConfiguration {
  return {
    ...config,
    layoutElements: config.layoutElements.filter((element) => element.id !== elementId),
    productMappings: config.productMappings.map((mapping) => ({
      ...mapping,
      elementId: mapping.elementId === elementId ? null : mapping.elementId,
      variantLocations: mapping.variantLocations.map((variant) =>
        variant.elementId === elementId ? { ...variant, elementId: null } : variant,
      ),
    })),
  };
}