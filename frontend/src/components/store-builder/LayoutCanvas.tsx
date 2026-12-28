import type { BuilderDepartment, BuilderFloor, LayoutElement, LayoutElementType } from '@/types';
import { BUILDER_GRID } from '@/types';
import { layoutElementTypeLabels } from '@/data/storeBuilderTemplates';
import { toCanvasRect } from '@/utils/storeBuilder';
import { cn } from '@/utils/cn';

const elementTone: Record<LayoutElementType, string> = {
  aisle: 'border-primary-300 bg-primary-50 text-primary-800',
  section: 'border-info/30 bg-info-soft text-info',
  shelf: 'border-success/30 bg-success-soft text-success',
  rack: 'border-warning/30 bg-warning-soft text-warning',
  counter: 'border-line bg-canvas text-ink',
  storage: 'border-primary-300 border-dashed bg-primary-50 text-primary-700',
};

export interface LayoutCanvasProps {
  floor: BuilderFloor;
  departments: BuilderDepartment[];
  elements: LayoutElement[];
  selectedElementId?: string | null;
  onSelectElement?: (elementId: string) => void;
  readOnly?: boolean;
  className?: string;
}

/**
 * Lightweight 2D layout canvas drawn with CSS-positioned HTML elements.
 * No CAD, drag engine or canvas library is used. Every element is a button in
 * edit mode, so selection works with mouse, touch and keyboard.
 */
export function LayoutCanvas({
  floor,
  departments,
  elements,
  selectedElementId = null,
  onSelectElement,
  readOnly = false,
  className,
}: LayoutCanvasProps) {
  const departmentName = (departmentId: string | null) =>
    departments.find((department) => department.id === departmentId)?.name ?? 'Unassigned';

  return (
    <div
      role="group"
      aria-label={`Layout canvas for ${floor.name}`}
      className={cn(
        'relative w-full overflow-hidden rounded-xl border border-line bg-canvas',
        className,
      )}
      style={{ aspectRatio: `${BUILDER_GRID.columns} / ${BUILDER_GRID.rows}` }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(28, 37, 33, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(28, 37, 33, 0.06) 1px, transparent 1px)',
          backgroundSize: `${100 / BUILDER_GRID.columns}% ${100 / BUILDER_GRID.rows}%`,
        }}
      />

      {elements.length === 0 ? (
        <div className="absolute inset-0 flex items-center justify-center p-4 text-center">
          <p className="max-w-xs text-xs leading-relaxed text-ink-muted">
            No layout elements on {floor.name} yet. Use the component palette to add an aisle,
            shelf, rack, section, counter or storage area.
          </p>
        </div>
      ) : null}

      {elements.map((element) => {
        const rect = toCanvasRect(element);
        const isSelected = element.id === selectedElementId;
        const label = `${element.name}, ${layoutElementTypeLabels[element.type].toLowerCase()}, ${departmentName(
          element.departmentId,
        )}`;

        if (readOnly) {
          return (
            <div
              key={element.id}
              aria-label={label}
              className={cn(
                'absolute flex items-start overflow-hidden rounded-[5px] border p-1 text-left',
                elementTone[element.type],
              )}
              style={{
                left: `${rect.left}%`,
                top: `${rect.top}%`,
                width: `${rect.width}%`,
                height: `${rect.height}%`,
              }}
            >
              <span className="line-clamp-2 break-words text-[10px] font-semibold leading-tight">
                {element.name}
              </span>
            </div>
          );
        }

        return (
          <button
            key={element.id}
            type="button"
            aria-pressed={isSelected}
            aria-label={label}
            onClick={() => onSelectElement?.(element.id)}
            className={cn(
              'absolute flex cursor-pointer items-start overflow-hidden rounded-[5px] border p-1 text-left transition-shadow duration-150 hover:z-20 hover:shadow-[0_0_0_2px_rgba(31,104,80,0.35)] focus-visible:z-30',
              elementTone[element.type],
              isSelected && 'z-20 shadow-[0_0_0_2px_#ffffff,0_0_0_4px_#1a5440]',
            )}
            style={{
              left: `${rect.left}%`,
              top: `${rect.top}%`,
              width: `${rect.width}%`,
              height: `${rect.height}%`,
            }}
          >
            <span className="line-clamp-2 break-words text-[10px] font-semibold leading-tight">
              {element.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}