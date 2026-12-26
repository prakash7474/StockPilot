import type { Department, Floor } from '@/types';

export interface IsoPoint {
  x: number;
  y: number;
}

export interface IsoRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Shared proportions for the 2.5D store model, in SVG user units.
 * The diagrams are drawn on a 2:1 isometric grid.
 */
export const isoMetrics = {
  tileWidth: 32,
  tileHeight: 16,
  floorThickness: 10,
  floorGap: 18,
  departmentHeight: 9,
  selectedLift: 6,
  padding: 16,
  labelGap: 24,
  labelColumnWidth: 148,
} as const;

export interface IsoDepartmentShape {
  department: Department;
  top: IsoPoint[];
  left: IsoPoint[];
  right: IsoPoint[];
  /** Centre of the department's top face, used to anchor its label. */
  labelAnchor: IsoPoint;
}

export interface IsoFloorShape {
  floor: Floor;
  /** Slab top face, left (front-left) face and right (front-right) face. */
  top: IsoPoint[];
  left: IsoPoint[];
  right: IsoPoint[];
  shadow: IsoPoint[];
  departments: IsoDepartmentShape[];
  /** Top-left corner of the floor label column. */
  labelAnchor: IsoPoint;
  /** Area covered by the floor in diagram coordinates, used for the click target. */
  bounds: IsoRect;
  /** Back corner of the slab top face. */
  origin: IsoPoint;
}

export interface IsoDiagram {
  width: number;
  height: number;
  /** Floors ordered from bottom (index 0) to top. */
  floors: IsoFloorShape[];
  /** Dashed vertical guide lines that link the corners of stacked floors. */
  guides: Array<{ x: number; y1: number; y2: number }>;
}

const EMPTY_DIAGRAM: IsoDiagram = { width: 0, height: 0, floors: [], guides: [] };

function offsetPoints(points: IsoPoint[], dx: number, dy: number): IsoPoint[] {
  return points.map((point) => ({ x: point.x + dx, y: point.y + dy }));
}

/**
 * Build the full isometric diagram for a list of floors.
 * Geometry is derived only from the floor grids and department placements,
 * so any floor count and any store format can be rendered.
 */
export function buildIsoDiagram(floors: Floor[]): IsoDiagram {
  if (floors.length === 0) return EMPTY_DIAGRAM;

  const {
    tileWidth,
    tileHeight,
    floorThickness,
    floorGap,
    departmentHeight,
    selectedLift,
    padding,
    labelGap,
    labelColumnWidth,
  } = isoMetrics;
  const halfWidth = tileWidth / 2;
  const halfHeight = tileHeight / 2;

  const maxColumns = Math.max(...floors.map((floor) => floor.grid.columns), 1);
  const maxRows = Math.max(...floors.map((floor) => floor.grid.rows), 1);
  const originX = padding + maxRows * halfWidth;
  const maxSlabWidth = (maxColumns + maxRows) * halfWidth;
  const width = padding * 2 + maxSlabWidth + labelGap + labelColumnWidth;

  // Stack floors bottom to top, then shift so the stack starts at the top padding.
  let cursorTop = 0;
  let lowestBottom = 0;
  const topOffsets: number[] = [];
  floors.forEach((floor, index) => {
    const slabHeight = (floor.grid.columns + floor.grid.rows) * halfHeight;
    if (index > 0) {
      cursorTop -= slabHeight + floorThickness + floorGap;
    }
    topOffsets.push(cursorTop);
    lowestBottom = Math.max(lowestBottom, cursorTop + slabHeight + floorThickness);
  });
  const highestTop = Math.min(...topOffsets);
  const shiftY = padding - highestTop;
  const height = padding * 2 + (lowestBottom - highestTop);

  const shapes: IsoFloorShape[] = floors.map((floor, index) => {
    const { columns, rows } = floor.grid;
    const slabHeight = (columns + rows) * halfHeight;
    const baseY = topOffsets[index] + shiftY;

    const project = (gridX: number, gridY: number, lift = 0): IsoPoint => ({
      x: originX + (gridX - gridY) * halfWidth,
      y: baseY + (gridX + gridY) * halfHeight - lift,
    });

    const back = project(0, 0);
    const rightCorner = project(columns, 0);
    const front = project(columns, rows);
    const leftCorner = project(0, rows);
    const top = [back, rightCorner, front, leftCorner];
    const left = [
      leftCorner,
      front,
      { x: front.x, y: front.y + floorThickness },
      { x: leftCorner.x, y: leftCorner.y + floorThickness },
    ];
    const right = [
      rightCorner,
      front,
      { x: front.x, y: front.y + floorThickness },
      { x: rightCorner.x, y: rightCorner.y + floorThickness },
    ];
    const shadow = offsetPoints(top, 0, floorThickness + 6);

    const departments: IsoDepartmentShape[] = [...floor.departments]
      .sort((a, b) => {
        const depthA = a.placement.x + a.placement.y + (a.placement.width + a.placement.depth) / 2;
        const depthB = b.placement.x + b.placement.y + (b.placement.width + b.placement.depth) / 2;
        return depthA - depthB;
      })
      .map((department) => {
        const { x: gridX, y: gridY, width: cellWidth, depth: cellDepth } = department.placement;
        const corner = (cx: number, cy: number): IsoPoint => ({
          x: originX + (cx - cy) * halfWidth,
          y: baseY + (cx + cy) * halfHeight - departmentHeight,
        });
        const drop = (point: IsoPoint): IsoPoint => ({
          x: point.x,
          y: point.y + departmentHeight,
        });

        const a = corner(gridX, gridY);
        const b = corner(gridX + cellWidth, gridY);
        const c = corner(gridX + cellWidth, gridY + cellDepth);
        const d = corner(gridX, gridY + cellDepth);

        return {
          department,
          top: [a, b, c, d],
          left: [d, c, drop(c), drop(d)],
          right: [c, b, drop(b), drop(c)],
          labelAnchor: corner(gridX + cellWidth / 2, gridY + cellDepth / 2),
        };
      });

    const labelAnchor: IsoPoint = {
      x: originX + maxSlabWidth + labelGap,
      y: baseY + slabHeight / 2 + floorThickness / 2,
    };

    const bounds: IsoRect = {
      x: 4,
      y: baseY - selectedLift - 2,
      width: width - 8,
      height: slabHeight + floorThickness + selectedLift + 6,
    };

    return {
      floor,
      top,
      left,
      right,
      shadow,
      departments,
      labelAnchor,
      bounds,
      origin: back,
    };
  });

  const topFloor = shapes[shapes.length - 1];
  const bottomFloor = shapes[0];
  const guides =
    shapes.length > 1
      ? [
          {
            x: originX,
            y1: topFloor.origin.y,
            y2: bottomFloor.origin.y,
          },
          {
            x: originX - floors[0].grid.rows * halfWidth,
            y1: topFloor.origin.y + floors[0].grid.rows * halfHeight,
            y2: bottomFloor.origin.y + floors[0].grid.rows * halfHeight,
          },
          {
            x: originX + floors[0].grid.columns * halfWidth,
            y1: topFloor.origin.y + floors[0].grid.columns * halfHeight,
            y2: bottomFloor.origin.y + floors[0].grid.columns * halfHeight,
          },
        ]
      : [];

  return { width, height, floors: shapes, guides };
}
