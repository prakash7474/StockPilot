import { useMemo, useState } from 'react';
import type { Floor, StoreLayout } from '@/types';
import { departmentTypeMeta } from '@/data/storeLayoutMeta';
import { getFloorSummary } from '@/utils/storeLayout';
import { buildIsoDiagram, isoMetrics, type IsoPoint } from '@/utils/isometric';
import { healthColors, isoFloorColors, isoHealthColors } from '@/styles/tokens';
import { healthMeta } from '@/utils/inventory';
import { formatNumber } from '@/utils/format';

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function pointsAttr(points: IsoPoint[]): string {
  return points.map((point) => `${round(point.x)},${round(point.y)}`).join(' ');
}

function describeFloor(floor: Floor): string {
  const summary = getFloorSummary(floor);
  const departmentLabel = `${summary.departmentCount} ${
    summary.departmentCount === 1 ? 'department' : 'departments'
  }`;
  const productLabel = `${formatNumber(summary.productCount)} ${
    summary.productCount === 1 ? 'product' : 'products'
  }`;
  return `${floor.name}, ${departmentLabel}, ${productLabel}, stock health: ${healthMeta[
    summary.health
  ].label.toLowerCase()}`;
}

export interface StoreIsometricProps {
  store: StoreLayout;
  selectedFloorId: string | null;
  onSelectFloor: (floorId: string) => void;
}

/**
 * 2.5D isometric store model drawn with SVG.
 *
 * The drawing itself is decorative (`aria-hidden`) and is driven only by the
 * store floors, their grids and department placements. Every floor has a real
 * HTML button over it, so pointer, touch, keyboard and screen reader users all
 * get the same floor controls with `aria-pressed` selection state.
 */
export function StoreIsometric({
  store,
  selectedFloorId,
  onSelectFloor,
}: StoreIsometricProps) {
  const diagram = useMemo(() => buildIsoDiagram(store.floors), [store.floors]);
  const [hoveredFloorId, setHoveredFloorId] = useState<string | null>(null);
  const [focusedFloorId, setFocusedFloorId] = useState<string | null>(null);

  if (diagram.floors.length === 0) return null;

  const { width, height } = diagram;

  return (
    <div className="overflow-x-auto scrollbar-thin">
      <div
        className="relative min-w-[36rem]"
        style={{ aspectRatio: `${width} / ${height}` }}
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="absolute inset-0 h-full w-full font-sans"
          aria-hidden="true"
          focusable="false"
        >
          {diagram.guides.map((guide, index) => (
            <line
              key={index}
              x1={guide.x}
              x2={guide.x}
              y1={guide.y1}
              y2={guide.y2}
              stroke={isoFloorColors.guide}
              strokeWidth={1}
              strokeDasharray="3 5"
            />
          ))}

          {diagram.floors.map((shape) => {
            const isSelected = shape.floor.id === selectedFloorId;
            const isHovered =
              shape.floor.id === hoveredFloorId || shape.floor.id === focusedFloorId;
            const isDimmed = Boolean(selectedFloorId) && !isSelected;
            const summary = getFloorSummary(shape.floor);
            const active = isSelected || isHovered;

            const strokeColor = isSelected
              ? isoFloorColors.strokeSelected
              : isHovered
                ? isoFloorColors.strokeHover
                : isoFloorColors.stroke;
            const strokeWidth = isSelected ? 2 : isHovered ? 1.6 : 1;
            const translateY = isSelected ? -isoMetrics.selectedLift : 0;

            return (
              <g
                key={shape.floor.id}
                style={{
                  transform: `translateY(${translateY}px)`,
                  opacity: isDimmed && !isHovered ? 0.6 : 1,
                  transition: 'transform 200ms ease, opacity 200ms ease',
                }}
              >
                <polygon
                  points={pointsAttr(shape.shadow)}
                  fill={isoFloorColors.shadow}
                  opacity={0.055}
                />

                <polygon
                  points={pointsAttr(shape.left)}
                  fill={isSelected ? isoFloorColors.leftSelected : isoFloorColors.left}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeLinejoin="round"
                />
                <polygon
                  points={pointsAttr(shape.right)}
                  fill={isSelected ? isoFloorColors.rightSelected : isoFloorColors.right}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeLinejoin="round"
                />
                <polygon
                  points={pointsAttr(shape.top)}
                  fill={
                    isSelected
                      ? isoFloorColors.topSelected
                      : active
                        ? isoFloorColors.topHover
                        : isoFloorColors.top
                  }
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeLinejoin="round"
                />

                {shape.departments.map((departmentShape) => {
                  const department = departmentShape.department;
                  const palette = isoHealthColors[department.inventoryHealth];
                  return (
                    <g key={department.id}>
                      <polygon
                        points={pointsAttr(departmentShape.left)}
                        fill={palette.left}
                      />
                      <polygon
                        points={pointsAttr(departmentShape.right)}
                        fill={palette.right}
                      />
                      <polygon
                        points={pointsAttr(departmentShape.top)}
                        fill={palette.top}
                        stroke="#ffffff"
                        strokeOpacity={0.5}
                        strokeWidth={0.75}
                        strokeLinejoin="round"
                      />
                      <text
                        x={departmentShape.labelAnchor.x}
                        y={departmentShape.labelAnchor.y}
                        dy="0.35em"
                        textAnchor="middle"
                        fontSize={8.5}
                        fontWeight={600}
                        fill="#14382c"
                        stroke="#ffffff"
                        strokeWidth={2.2}
                        strokeLinejoin="round"
                        paintOrder="stroke"
                      >
                        {departmentTypeMeta[department.type].mapLabel}
                      </text>
                    </g>
                  );
                })}

                {isSelected || isHovered ? (
                  <rect
                    x={shape.labelAnchor.x - 9}
                    y={shape.labelAnchor.y - 17}
                    width={3}
                    height={44}
                    rx={1.5}
                    fill={
                      isSelected ? isoFloorColors.labelAccent : isoFloorColors.strokeHover
                    }
                  />
                ) : null}

                <text
                  x={shape.labelAnchor.x}
                  y={shape.labelAnchor.y - 11}
                  fontSize={7.5}
                  fontWeight={700}
                  letterSpacing={0.8}
                  fill={isSelected ? isoFloorColors.labelAccent : isoFloorColors.labelMuted}
                >
                  FLOOR {shape.floor.number}
                </text>
                <text
                  x={shape.labelAnchor.x}
                  y={shape.labelAnchor.y + 3}
                  fontSize={12}
                  fontWeight={600}
                  fill={isSelected ? isoFloorColors.labelSelected : isoFloorColors.label}
                >
                  {shape.floor.name}
                </text>
                <circle
                  cx={shape.labelAnchor.x + 3}
                  cy={shape.labelAnchor.y + 13}
                  r={3}
                  fill={healthColors[summary.health]}
                />
                <text
                  x={shape.labelAnchor.x + 10}
                  y={shape.labelAnchor.y + 16}
                  fontSize={9}
                  fontWeight={500}
                  fill={isoFloorColors.labelMuted}
                >
                  {formatNumber(summary.productCount)}{' '}
                  {summary.productCount === 1 ? 'product' : 'products'}
                </text>
              </g>
            );
          })}
        </svg>

        {diagram.floors.map((shape) => {
          const isSelected = shape.floor.id === selectedFloorId;
          return (
            <button
              key={shape.floor.id}
              type="button"
              aria-pressed={isSelected}
              aria-label={describeFloor(shape.floor)}
              onClick={() => onSelectFloor(shape.floor.id)}
              onMouseEnter={() => setHoveredFloorId(shape.floor.id)}
              onMouseLeave={() =>
                setHoveredFloorId((current) => (current === shape.floor.id ? null : current))
              }
              onFocus={() => setFocusedFloorId(shape.floor.id)}
              onBlur={() =>
                setFocusedFloorId((current) => (current === shape.floor.id ? null : current))
              }
              className="absolute cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              style={{
                left: `${(shape.bounds.x / width) * 100}%`,
                top: `${(shape.bounds.y / height) * 100}%`,
                width: `${(shape.bounds.width / width) * 100}%`,
                height: `${(shape.bounds.height / height) * 100}%`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
