import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Department, Floor, FloorZone, StockHealth } from '@/types';
import { departmentTypeMeta, zoneTypeLabels } from '@/data/storeLayoutMeta';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import {
  countProductsByStatus,
  getDepartmentZones,
  getFloorDepartments,
  getZoneLocation,
  getZoneStatus,
} from '@/utils/floorPlan';
import { formatCurrency, formatNumber } from '@/utils/format';
import { productDiscoveryHref } from '@/utils/storeRoutes';
import { healthMeta } from '@/utils/inventory';
import { healthColors } from '@/styles/tokens';

const statuses: StockHealth[] = ['healthy', 'at-risk', 'low', 'critical'];

function HealthBadge({ status, className }: { status: StockHealth; className?: string }) {
  const meta = healthMeta[status];
  return (
    <Badge tone={meta.tone} withDot className={className}>
      {meta.label}
    </Badge>
  );
}

function Heading({
  eyebrow,
  title,
  badge,
}: {
  eyebrow: string;
  title: string;
  badge?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-primary-700">
          {eyebrow}
        </p>
        <h2 className="mt-0.5 break-words text-lg font-semibold tracking-tight text-ink">
          {title}
        </h2>
      </div>
      {badge}
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-lg border border-line bg-canvas/60 px-3 py-2.5">
      <p className="text-[11px] font-medium uppercase tracking-wide text-ink-subtle">{label}</p>
      <p className="mt-1 break-words text-lg font-semibold tracking-tight text-ink tabular">
        {value}
      </p>
    </div>
  );
}

function ZoneList({
  floor,
  zones,
  onSelectZone,
}: {
  floor: Floor;
  zones: FloorZone[];
  onSelectZone: (zoneId: string) => void;
}) {
  return (
    <ul
      className="mt-2 divide-y divide-line overflow-hidden rounded-lg border border-line"
      aria-label={`Locations on ${floor.name}`}
    >
      {zones.map((zone) => {
        const status = getZoneStatus(zone);
        const count = zone.products.length;
        return (
          <li key={zone.id}>
            <button
              type="button"
              onClick={() => onSelectZone(zone.id)}
              className="flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-canvas"
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: healthColors[status] }}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">
                <span className="block break-words text-sm font-medium text-ink">
                  {zone.name}
                </span>
                <span className="block text-xs text-ink-muted">
                  {zoneTypeLabels[zone.type]} · {formatNumber(count)}{' '}
                  {count === 1 ? 'product' : 'products'}
                </span>
              </span>
              <Badge tone={healthMeta[status].tone} className="shrink-0">
                {healthMeta[status].label}
              </Badge>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function OverviewContent({
  floor,
  onSelectDepartment,
}: {
  floor: Floor;
  onSelectDepartment: (departmentId: string) => void;
}) {
  const departments = getFloorDepartments(floor);

  return (
    <div>
      <Heading eyebrow="Floor overview" title="Explore this floor" />
      <p className="mt-3 text-sm leading-relaxed text-ink-muted">
        Select a department, aisle or rack on the map. Use the list below to pick a department,
        then choose a location inside it.
      </p>

      <div className="mt-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-ink">
            Departments on {floor.name}
          </h3>
          <span className="text-xs text-ink-muted">{departments.length}</span>
        </div>
        {departments.length === 0 ? (
          <p className="mt-2 rounded-lg border border-dashed border-line px-3 py-3 text-xs text-ink-muted">
            This floor has no departments yet.
          </p>
        ) : (
          <ul
            className="mt-2 divide-y divide-line overflow-hidden rounded-lg border border-line"
            aria-label={`Departments on ${floor.name}`}
          >
            {departments.map((department) => (
              <li key={department.id}>
                <button
                  type="button"
                  onClick={() => onSelectDepartment(department.id)}
                  className="flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-canvas"
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: healthColors[department.inventoryHealth] }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block break-words text-sm font-medium text-ink">
                      {department.name}
                    </span>
                    <span className="block text-xs text-ink-muted">
                      {departmentTypeMeta[department.type].label} ·{' '}
                      {formatNumber(department.productCount)}{' '}
                      {department.productCount === 1 ? 'product' : 'products'}
                    </span>
                  </span>
                  <Badge
                    tone={healthMeta[department.inventoryHealth].tone}
                    className="shrink-0"
                  >
                    {healthMeta[department.inventoryHealth].label}
                  </Badge>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="mt-4 flex items-start gap-2 rounded-lg bg-primary-50 px-3 py-2 text-xs leading-relaxed text-primary-800">
        <Icon name="info" className="mt-0.5 h-3.5 w-3.5" />
        Every department and location is a button on the map. Use Tab to move between them and
        Enter to select.
      </p>
    </div>
  );
}

function DepartmentContent({
  floor,
  department,
  onSelectZone,
  onClearSelection,
  onStartInspect,
}: {
  floor: Floor;
  department: Department;
  onSelectZone: (zoneId: string) => void;
  onClearSelection: () => void;
  onStartInspect: () => void;
}) {
  const zones = getDepartmentZones(floor, department.id);

  return (
    <div>
      <Heading
        eyebrow="Department"
        title={department.name}
        badge={<HealthBadge status={department.inventoryHealth} className="shrink-0" />}
      />
      <p className="mt-1 text-xs text-ink-muted">
        {departmentTypeMeta[department.type].label}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <StatBox label="Products" value={formatNumber(department.productCount)} />
        <StatBox label="Inventory value" value={formatCurrency(department.inventoryValue)} />
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-ink">Locations</h3>
          <span className="text-xs text-ink-muted">{zones.length}</span>
        </div>
        {zones.length === 0 ? (
          <p className="mt-2 rounded-lg border border-dashed border-line px-3 py-3 text-xs text-ink-muted">
            No aisles, racks or storage areas are mapped for this department yet.
          </p>
        ) : (
          <ZoneList floor={floor} zones={zones} onSelectZone={onSelectZone} />
        )}
      </div>

      <div className="mt-5 flex flex-col gap-2">
        <Button variant="primary" onClick={onStartInspect} className="w-full">
          <Icon name="search" className="h-4 w-4" />
          Inspect department
        </Button>
        <Button variant="secondary" onClick={onClearSelection} className="w-full">
          <Icon name="arrow-left" className="h-4 w-4" />
          Back to floor
        </Button>
      </div>
    </div>
  );
}

function ZoneContent({
  floor,
  zone,
  onSelectDepartment,
}: {
  floor: Floor;
  zone: FloorZone;
  onSelectDepartment: (departmentId: string) => void;
}) {
  const status = getZoneStatus(zone);
  const location = getZoneLocation(floor, zone);
  const department = location.department;
  const typeLabel = zoneTypeLabels[zone.type];

  return (
    <div>
      <Heading
        eyebrow={typeLabel}
        title={zone.name}
        badge={<HealthBadge status={status} className="shrink-0" />}
      />

      <div className="mt-4 rounded-lg border border-line bg-canvas/60 px-3 py-2.5">
        <p className="text-[11px] font-medium uppercase tracking-wide text-ink-subtle">
          Location
        </p>
        <p className="mt-1 break-words text-sm font-medium text-ink">
          {department?.name ?? 'Unassigned'}
        </p>
        <p className="mt-0.5 text-xs text-ink-muted">
          Row {location.row} of {location.rowCount} on {floor.name}
        </p>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-ink">
            Products in this {typeLabel.toLowerCase()}
          </h3>
          <span className="text-xs text-ink-muted">{zone.products.length}</span>
        </div>
        <ul
          className="mt-2 divide-y divide-line overflow-hidden rounded-lg border border-line"
          aria-label={`Products in ${zone.name}`}
        >
          {zone.products.map((product) => (
            <li key={product.sku}>
              <Link
                to={productDiscoveryHref(product.sku)}
                className="flex items-start gap-3 px-3 py-2.5 transition-colors hover:bg-canvas focus-visible:bg-canvas"
              >
                <span
                  className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: healthColors[product.status] }}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">
                  <span className="block break-words text-sm font-medium text-ink">
                    {product.name}
                  </span>
                  <span className="mt-0.5 block text-xs text-ink-muted">
                    {product.sku} · {formatNumber(product.stock)} units in stock
                  </span>
                </span>
                <Badge tone={healthMeta[product.status].tone} className="shrink-0">
                  {healthMeta[product.status].label}
                </Badge>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs leading-relaxed text-ink-muted">
          Showing a sample of products assigned to this location. Select a product to open its
          product details and batch information.
        </p>
      </div>

      {department ? (
        <div className="mt-5">
          <Button
            variant="secondary"
            onClick={() => onSelectDepartment(department.id)}
            className="w-full"
            aria-label={`Back to ${department.name} department`}
          >
            <Icon name="arrow-left" className="h-4 w-4" />
            Back to department
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function InspectionContent({
  floor,
  department,
  onStopInspect,
}: {
  floor: Floor;
  department: Department;
  onStopInspect: () => void;
}) {
  const zones = getDepartmentZones(floor, department.id);
  const products = zones.flatMap((zone) => zone.products);
  const counts = countProductsByStatus(products);

  return (
    <div>
      <Heading
        eyebrow="Department inspection"
        title={department.name}
        badge={<HealthBadge status={department.inventoryHealth} className="shrink-0" />}
      />
      <p className="mt-1 text-xs text-ink-muted">
        {departmentTypeMeta[department.type].label}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <StatBox label="Products" value={formatNumber(department.productCount)} />
        <StatBox label="Inventory value" value={formatCurrency(department.inventoryValue)} />
      </div>

      <div className="mt-4">
        <h3 className="text-sm font-semibold text-ink">Sampled products by status</h3>
        <ul className="mt-2 flex flex-wrap gap-2" aria-label="Sampled products by status">
          {statuses.map((status) => (
            <li key={status}>
              <Badge tone={healthMeta[status].tone} withDot>
                {healthMeta[status].label}: {counts[status]}
              </Badge>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-ink">Locations and products</h3>
          <span className="text-xs text-ink-muted">{zones.length}</span>
        </div>
        {zones.length === 0 ? (
          <p className="mt-2 rounded-lg border border-dashed border-line px-3 py-3 text-xs text-ink-muted">
            No locations are mapped for this department yet.
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {zones.map((zone) => {
              const zoneStatus = getZoneStatus(zone);
              return (
                <li key={zone.id} className="rounded-lg border border-line px-3 py-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="break-words text-sm font-medium text-ink">{zone.name}</p>
                      <p className="text-xs text-ink-muted">
                        {zoneTypeLabels[zone.type]} · {formatNumber(zone.products.length)}{' '}
                        {zone.products.length === 1 ? 'product' : 'products'} sampled
                      </p>
                    </div>
                    <Badge tone={healthMeta[zoneStatus].tone} className="shrink-0">
                      {healthMeta[zoneStatus].label}
                    </Badge>
                  </div>
                  <ul className="mt-2 space-y-1.5 border-t border-line pt-2">
                    {zone.products.map((product) => (
                      <li key={product.sku}>
                        <Link
                          to={productDiscoveryHref(product.sku)}
                          className="flex items-start justify-between gap-2 rounded px-1 py-0.5 text-xs transition-colors hover:bg-canvas focus-visible:bg-canvas"
                        >
                          <span className="min-w-0">
                            <span className="font-medium text-ink">{product.name}</span>
                            <span className="block text-ink-muted">
                              {product.sku} · {formatNumber(product.stock)} units
                            </span>
                          </span>
                          <span className="shrink-0 text-ink-muted">
                            {healthMeta[product.status].label}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        )}
        <p className="mt-2 text-xs leading-relaxed text-ink-muted">
          This inspection uses a sample of products in each location. Full product details
          and stock actions come in a later phase.
        </p>
      </div>

      <div className="mt-5">
        <Button variant="secondary" onClick={onStopInspect} className="w-full">
          <Icon name="arrow-left" className="h-4 w-4" />
          Back to department
        </Button>
      </div>
    </div>
  );
}

export interface FloorExplorePanelProps {
  floor: Floor;
  selectedDepartment: Department | null;
  selectedZone: FloorZone | null;
  inspecting: boolean;
  onSelectDepartment: (departmentId: string) => void;
  onSelectZone: (zoneId: string) => void;
  onClearSelection: () => void;
  onStartInspect: () => void;
  onStopInspect: () => void;
}

/**
 * Detail panel of floor exploration. It follows the current selection:
 * floor overview, selected department, selected aisle/rack, or the
 * department inspection view.
 */
export function FloorExplorePanel({
  floor,
  selectedDepartment,
  selectedZone,
  inspecting,
  onSelectDepartment,
  onSelectZone,
  onClearSelection,
  onStartInspect,
  onStopInspect,
}: FloorExplorePanelProps) {
  return (
    <Card className="p-5 xl:sticky xl:top-24">
      {selectedZone ? (
        <ZoneContent floor={floor} zone={selectedZone} onSelectDepartment={onSelectDepartment} />
      ) : selectedDepartment && inspecting ? (
        <InspectionContent
          floor={floor}
          department={selectedDepartment}
          onStopInspect={onStopInspect}
        />
      ) : selectedDepartment ? (
        <DepartmentContent
          floor={floor}
          department={selectedDepartment}
          onSelectZone={onSelectZone}
          onClearSelection={onClearSelection}
          onStartInspect={onStartInspect}
        />
      ) : (
        <OverviewContent floor={floor} onSelectDepartment={onSelectDepartment} />
      )}
    </Card>
  );
}
