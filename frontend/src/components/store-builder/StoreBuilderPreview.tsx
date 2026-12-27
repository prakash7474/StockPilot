import { useState } from 'react';
import type { StoreConfiguration } from '@/types';
import { builderStoreTypeLabels } from '@/data/storeBuilderTemplates';
import { findDiscoveryProduct } from '@/data/productDiscovery';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { EmptyState } from '@/components/common/EmptyState';
import { ProductImage } from '@/components/common/ProductImage';
import { LayoutCanvas } from './LayoutCanvas';

export interface StoreBuilderPreviewProps {
  config: StoreConfiguration;
  onEditStep: (stepIndex: number) => void;
  onSave: () => void;
  savedLocally: boolean;
}

/** Read-only preview of the vendor-defined store before or after saving. */
export function StoreBuilderPreview({
  config,
  onEditStep,
  onSave,
  savedLocally,
}: StoreBuilderPreviewProps) {
  const [selectedFloorId, setSelectedFloorId] = useState<string | null>(
    config.floors[0]?.id ?? null,
  );

  const activeFloor =
    config.floors.find((floor) => floor.id === selectedFloorId) ?? config.floors[0] ?? null;
  const activeDepartments = activeFloor
    ? config.departments.filter((department) => department.floorId === activeFloor.id)
    : [];
  const activeElements = activeFloor
    ? config.layoutElements.filter((element) => element.floorId === activeFloor.id)
    : [];
  const mappedProducts = config.productMappings.filter(
    (mapping) => mapping.floorId && mapping.elementId,
  );

  const locationText = (elementId: string | null, shelfPosition: string) => {
    if (!elementId) return 'Not mapped';
    const element = config.layoutElements.find((item) => item.id === elementId);
    const floor = config.floors.find((item) => item.id === element?.floorId);
    const department = config.departments.find((item) => item.id === element?.departmentId);
    return [element?.name, department?.name, floor?.name, shelfPosition]
      .filter(Boolean)
      .join(' · ');
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader
          title="Store preview"
          description="Review the configured store before saving or return to edit a step."
          icon={<Icon name="eye" className="h-4 w-4" />}
          action={
            savedLocally ? (
              <Badge tone="success" withDot>
                Saved locally
              </Badge>
            ) : (
              <Badge tone="warning">Preview before save</Badge>
            )
          }
        />
        <div className="space-y-5 p-5">
          <div className="flex flex-col gap-4 rounded-xl border border-line bg-canvas/60 p-4 sm:flex-row sm:items-center">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-primary-700 text-xl font-semibold text-white">
              {config.logoUrl ? (
                <img src={config.logoUrl} alt={`${config.name || 'Store'} logo`} className="h-full w-full object-cover" />
              ) : (
                (config.name || 'S').slice(0, 2).toUpperCase()
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary-700">
                {builderStoreTypeLabels[config.storeType]}
              </p>
              <h2 className="mt-0.5 break-words text-xl font-semibold tracking-tight text-ink">
                {config.name || 'Untitled store'}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                {config.address || 'No address added yet.'}
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">
                {config.branchName || 'No branch name'} · {config.branchDetails || 'No branch details'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 sm:justify-end">
              <Badge tone="neutral">{config.floors.length} floors</Badge>
              <Badge tone="neutral">{config.departments.length} departments</Badge>
              <Badge tone="neutral">{config.layoutElements.length} layout elements</Badge>
            </div>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Edit preview sections">
            <Button variant="secondary" size="sm" onClick={() => onEditStep(0)}>
              <Icon name="store" className="h-3.5 w-3.5" />
              Edit store details
            </Button>
            <Button variant="secondary" size="sm" onClick={() => onEditStep(1)}>
              <Icon name="layers" className="h-3.5 w-3.5" />
              Edit floors
            </Button>
            <Button variant="secondary" size="sm" onClick={() => onEditStep(2)}>
              <Icon name="grid" className="h-3.5 w-3.5" />
              Edit departments
            </Button>
            <Button variant="secondary" size="sm" onClick={() => onEditStep(3)}>
              <Icon name="layout" className="h-3.5 w-3.5" />
              Edit layout
            </Button>
            <Button variant="secondary" size="sm" onClick={() => onEditStep(4)}>
              <Icon name="package" className="h-3.5 w-3.5" />
              Edit product mapping
            </Button>
          </div>
        </div>
      </Card>

      {config.floors.length === 0 ? (
        <EmptyState
          icon="layers"
          title="No floors to preview"
          description="Add at least one floor to render the configured store."
          action={
            <Button variant="primary" onClick={() => onEditStep(1)}>
              <Icon name="plus" className="h-4 w-4" />
              Add floors
            </Button>
          }
        />
      ) : (
        <>
          <Card>
            <CardHeader
              title="Floor layout preview"
              description={
                activeFloor ? `${activeFloor.name} · ${activeFloor.description || 'No description'}` : ''
              }
              icon={<Icon name="layout" className="h-4 w-4" />}
              action={
                activeFloor ? (
                  <Badge tone="primary">
                    {activeElements.length} {activeElements.length === 1 ? 'element' : 'elements'}
                  </Badge>
                ) : null
              }
            />

            <div className="space-y-4 p-5">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Preview floors">
                {config.floors.map((floor) => {
                  const isActive = floor.id === activeFloor?.id;
                  return (
                    <button
                      key={floor.id}
                      type="button"
                      aria-pressed={isActive}
                      aria-label={`Preview floor ${floor.name}`}
                      onClick={() => setSelectedFloorId(floor.id)}
                      className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? 'border-primary-200 bg-primary-50 text-primary-800'
                          : 'border-line bg-surface text-ink-muted hover:bg-canvas hover:text-ink'
                      }`}
                    >
                      {floor.number}. {floor.name}
                    </button>
                  );
                })}
              </div>

              {activeFloor ? (
                <div className="overflow-x-auto scrollbar-thin">
                  <div className="min-w-[32rem] p-1">
                    <LayoutCanvas
                      floor={activeFloor}
                      departments={activeDepartments}
                      elements={activeElements}
                      readOnly
                    />
                  </div>
                </div>
              ) : null}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <h3 className="text-sm font-semibold text-ink">
                    Departments on {activeFloor?.name}
                  </h3>
                  {activeDepartments.length === 0 ? (
                    <p className="mt-2 rounded-lg border border-dashed border-line px-3 py-2 text-xs text-ink-muted">
                      No departments assigned to this floor.
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-1.5">
                      {activeDepartments.map((department) => (
                        <li
                          key={department.id}
                          className="flex items-start gap-2 rounded-lg border border-line px-3 py-2 text-sm"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: department.color }}
                          />
                          <span className="min-w-0">
                            <span className="block font-medium text-ink">{department.name}</span>
                            {department.description ? (
                              <span className="block text-xs text-ink-muted">
                                {department.description}
                              </span>
                            ) : null}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-ink">Layout elements</h3>
                  {activeElements.length === 0 ? (
                    <p className="mt-2 rounded-lg border border-dashed border-line px-3 py-2 text-xs text-ink-muted">
                      No aisles, shelves or counters on this floor.
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-1.5">
                      {activeElements.map((element) => {
                        const department = config.departments.find(
                          (item) => item.id === element.departmentId,
                        );
                        return (
                          <li
                            key={element.id}
                            className="flex items-start justify-between gap-2 rounded-lg border border-line px-3 py-2 text-sm"
                          >
                            <span className="min-w-0">
                              <span className="block font-medium text-ink">{element.name}</span>
                              <span className="block text-xs text-ink-muted">
                                {department?.name ?? 'Unassigned'} · {element.width}×{element.height}
                              </span>
                            </span>
                            <Badge tone="neutral" className="shrink-0">
                              {element.type}
                            </Badge>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Product locations"
              description="Products assigned to a floor location."
              icon={<Icon name="package" className="h-4 w-4" />}
              action={<Badge tone="primary">{mappedProducts.length} mapped</Badge>}
            />
            <div className="p-5">
              {mappedProducts.length === 0 ? (
                <EmptyState
                  compact
                  icon="package"
                  title="No product locations yet"
                  description="Use the Product mapping step to assign products to a location."
                  action={
                    <Button variant="secondary" size="sm" onClick={() => onEditStep(4)}>
                      Map products
                    </Button>
                  }
                />
              ) : (
                <ul className="space-y-2">
                  {mappedProducts.map((mapping) => {
                    const product = findDiscoveryProduct(mapping.productId);
                    return (
                      <li
                        key={mapping.productId}
                        className="flex items-start gap-3 rounded-lg border border-line px-3 py-2.5"
                      >
                        <span className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-line bg-canvas">
                          <ProductImage
                            seed={product?.imageSeed ?? mapping.productId}
                            alt={product?.name ?? mapping.productId}
                          />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-ink">
                            {product?.name ?? mapping.productId}
                          </p>
                          <p className="mt-0.5 break-words text-xs text-ink-muted">
                            {locationText(mapping.elementId, mapping.shelfPosition || 'No shelf position')}
                          </p>
                          {mapping.variantLocations.length > 0 ? (
                            <p className="mt-0.5 text-xs text-ink-muted">
                              Variants: {mapping.variantLocations.filter((variant) => variant.elementId).length} configured
                            </p>
                          ) : null}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </Card>
        </>
      )}

      <div className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink">
            {savedLocally
              ? 'Configuration saved locally'
              : 'Ready to save this configuration'}
          </p>
          <p className="mt-0.5 text-xs text-ink-muted">
            {savedLocally
              ? 'This demo stores the configuration in this browser only. No server call is made.'
              : 'Saving stores the configuration in this browser only. No server call is made.'}
          </p>
        </div>
        <Button variant="primary" onClick={onSave} className="w-full sm:w-auto">
          <Icon name="save" className="h-4 w-4" />
          Save configuration
        </Button>
      </div>
    </div>
  );
}