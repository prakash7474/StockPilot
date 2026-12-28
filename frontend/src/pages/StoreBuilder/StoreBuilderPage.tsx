import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type {
  BuilderDepartment,
  BuilderFloor,
  DiscoveryProduct,
  LayoutElement,
  LayoutElementType,
  ProductLocationMapping,
  StoreConfiguration,
} from '@/types';
import type { StoreDetailsErrors } from '@/utils/storeBuilder';
import { BUILDER_GRID } from '@/types';
import {
  builderStoreTypeLabels,
  createBlankConfiguration,
  findStoreTemplate,
  layoutElementDefaults,
  layoutElementTypeLabels,
  STORE_TEMPLATES,
} from '@/data/storeBuilderTemplates';
import { findDiscoveryProduct } from '@/data/productDiscovery';
import {
  loadLatestStoreConfiguration,
  saveStoreConfiguration,
} from '@/services/storeBuilderStorage';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Icon } from '@/components/ui/Icon';
import { EmptyState } from '@/components/common/EmptyState';
import { ProductImage } from '@/components/common/ProductImage';
import { LayoutCanvas } from '@/components/store-builder/LayoutCanvas';
import { StoreBuilderPreview } from '@/components/store-builder/StoreBuilderPreview';
import {
  clampPlacement,
  createBuilderId,
  getFloorDepartments,
  getFloorElements,
  nextPlacement,
  removeDepartmentFromConfig,
  removeElementFromConfig,
  removeFloorFromConfig,
  validateStoreDetails,
} from '@/utils/storeBuilder';
import { cn } from '@/utils/cn';

const STEPS = [
  {
    id: 'store-details',
    title: 'Store details',
    description: 'Name, logo, type, address and branch details.',
  },
  { id: 'floors', title: 'Floors', description: 'Add, rename and describe store floors.' },
  {
    id: 'departments',
    title: 'Departments',
    description: 'Create custom departments and assign them to floors.',
  },
  {
    id: 'layout',
    title: 'Physical layout',
    description: 'Place aisles, sections, shelves, racks, counters and storage areas.',
  },
  {
    id: 'product-mapping',
    title: 'Product mapping',
    description: 'Assign products, shelf positions and variant locations.',
  },
  { id: 'preview', title: 'Preview', description: 'Review the layout, edit or save the configuration.' },
] as const;

const STEP_SLUGS = [
  'store-details',
  'floors',
  'departments',
  'layout',
  'product-mapping',
  'preview',
] as const;

const MAPPING_PRODUCT_IDS = [
  'DAI-1001',
  'DAI-1002',
  'BAK-2001',
  'GRO-3002',
  'FRU-1001',
  'BEV-4008',
  'CLO-5000',
  'CLO-5001',
  'CLO-5610',
  'ELE-6001',
  'ELE-6101',
  'ELE-6910',
];

const MAPPING_PRODUCTS = MAPPING_PRODUCT_IDS.map((id) => findDiscoveryProduct(id)).filter(
  (product): product is DiscoveryProduct => Boolean(product),
);

const DEPARTMENT_COLORS = ['#1f6850', '#3b6f8f', '#b87410', '#1f8a5b', '#c2453f'];

function emptyMapping(product: DiscoveryProduct): ProductLocationMapping {
  return {
    productId: product.id,
    floorId: null,
    departmentId: null,
    elementId: null,
    shelfPosition: '',
    variantLocations:
      product.variants?.map((variant) => ({
        variantId: variant.id,
        color: variant.color,
        elementId: null,
        shelfPosition: '',
      })) ?? [],
  };
}

function inputClass(hasError = false): string {
  return cn(
    'h-10 w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-subtle focus:border-primary-500',
    hasError ? 'border-critical' : 'border-line',
  );
}

function fieldLabelClass(): string {
  return 'block text-xs font-semibold uppercase tracking-wide text-ink-muted';
}

interface InitialState {
  config: StoreConfiguration;
  restored: boolean;
}

export function StoreBuilderPage() {
  const [searchParams] = useSearchParams();
  const [initial] = useState<InitialState>(() => {
    const template = findStoreTemplate(searchParams.get('template') ?? '');
    if (template) return { config: template.create(), restored: false };
    const saved = loadLatestStoreConfiguration();
    return saved
      ? { config: saved, restored: true }
      : { config: createBlankConfiguration(), restored: false };
  });
  const [config, setConfig] = useState<StoreConfiguration>(initial.config);
  const [restoredFromSaved, setRestoredFromSaved] = useState(initial.restored);
  const [stepIndex, setStepIndex] = useState(() => {
    const requested = STEP_SLUGS.indexOf(
      (searchParams.get('step') ?? '') as (typeof STEP_SLUGS)[number],
    );
    return requested >= 0 ? requested : 0;
  });
  const [errors, setErrors] = useState<StoreDetailsErrors>({});
  const [stepError, setStepError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [templateId, setTemplateId] = useState('supermarket');

  const [newFloorName, setNewFloorName] = useState('');
  const [newFloorDescription, setNewFloorDescription] = useState('');
  const [floorFormError, setFloorFormError] = useState<string | null>(null);

  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptFloorId, setNewDeptFloorId] = useState(initial.config.floors[0]?.id ?? '');
  const [deptFormError, setDeptFormError] = useState<string | null>(null);

  const [selectedFloorId, setSelectedFloorId] = useState<string | null>(
    initial.config.floors[0]?.id ?? null,
  );
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [layoutError, setLayoutError] = useState<string | null>(null);

  const activeFloorId =
    selectedFloorId && config.floors.some((floor) => floor.id === selectedFloorId)
      ? selectedFloorId
      : (config.floors[0]?.id ?? null);
  const activeFloor = config.floors.find((floor) => floor.id === activeFloorId) ?? null;
  const activeDepartments = activeFloor
    ? getFloorDepartments(config.departments, activeFloor.id)
    : [];
  const activeElements = activeFloor ? getFloorElements(config.layoutElements, activeFloor.id) : [];
  const selectedElement =
    config.layoutElements.find(
      (element) => element.id === selectedElementId && element.floorId === activeFloorId,
    ) ?? null;
  const deptFloorId = config.floors.some((floor) => floor.id === newDeptFloorId)
    ? newDeptFloorId
    : (config.floors[0]?.id ?? '');

  const totalMapped = config.productMappings.filter((mapping) => mapping.elementId).length;

  const updateConfig = (updater: (current: StoreConfiguration) => StoreConfiguration) => {
    setConfig((current) => ({
      ...updater(current),
      updatedAt: new Date().toISOString(),
      savedAt: null,
    }));
  };

  const resetEditorState = (next: StoreConfiguration, message: string) => {
    setConfig(next);
    setRestoredFromSaved(false);
    setStepIndex(0);
    setErrors({});
    setStepError(null);
    setFloorFormError(null);
    setDeptFormError(null);
    setLayoutError(null);
    setNewFloorName('');
    setNewFloorDescription('');
    setNewDeptName('');
    setNewDeptFloorId(next.floors[0]?.id ?? '');
    setSelectedFloorId(next.floors[0]?.id ?? null);
    setSelectedElementId(null);
    setStatusMessage(message);
  };

  const handleLoadTemplate = () => {
    const template = findStoreTemplate(templateId);
    if (!template) return;
    resetEditorState(template.create(), `${template.label} template loaded. Edit it and save when ready.`);
  };

  const handleStartNew = () => {
    resetEditorState(createBlankConfiguration(), 'Started a new blank store with no floors.');
  };

  const handleSave = (label: 'draft' | 'configuration' = 'configuration') => {
    const saved = saveStoreConfiguration(config);
    setConfig(saved);
    setRestoredFromSaved(true);
    setStatusMessage(
      label === 'draft'
        ? 'Draft saved locally on this device. No server call is made.'
        : 'Configuration saved locally on this device. No server call is made.',
    );
  };

  const goToStep = (index: number) => {
    setStepIndex(index);
    setStepError(null);
  };

  const handleNext = () => {
    if (stepIndex === 0) {
      const nextErrors = validateStoreDetails(config);
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length > 0) {
        setStatusMessage('Fix the highlighted store details to continue.');
        return;
      }
    }
    if (stepIndex === 1 && config.floors.length === 0) {
      setStepError('Add at least one floor to continue.');
      return;
    }
    setErrors({});
    setStepError(null);
    setStepIndex((index) => Math.min(index + 1, STEPS.length - 1));
  };

  const handleBack = () => {
    setStepError(null);
    setStepIndex((index) => Math.max(index - 1, 0));
  };

  const updateDetail = (patch: Partial<StoreConfiguration>) => {
    updateConfig((current) => ({ ...current, ...patch }));
    if (patch.name !== undefined && errors.name) setErrors((current) => ({ ...current, name: undefined }));
    if (patch.address !== undefined && errors.address) {
      setErrors((current) => ({ ...current, address: undefined }));
    }
  };

  const handleAddFloor = () => {
    const name = newFloorName.trim();
    if (!name) {
      setFloorFormError('Enter a floor name.');
      return;
    }
    const floor: BuilderFloor = {
      id: createBuilderId('floor'),
      name,
      description: newFloorDescription.trim(),
      number: config.floors.length + 1,
    };
    updateConfig((current) => ({ ...current, floors: [...current.floors, floor] }));
    setSelectedFloorId(floor.id);
    setNewDeptFloorId(floor.id);
    setNewFloorName('');
    setNewFloorDescription('');
    setFloorFormError(null);
    setStatusMessage(`Added ${floor.name}.`);
  };

  const handleUpdateFloor = (floorId: string, patch: Partial<BuilderFloor>) => {
    updateConfig((current) => ({
      ...current,
      floors: current.floors.map((floor) =>
        floor.id === floorId ? { ...floor, ...patch } : floor,
      ),
    }));
  };

  const handleRemoveFloor = (floorId: string) => {
    const floor = config.floors.find((item) => item.id === floorId);
    updateConfig((current) => removeFloorFromConfig(current, floorId));
    if (selectedFloorId === floorId) setSelectedFloorId(null);
    setSelectedElementId(null);
    setStatusMessage(`Removed ${floor?.name ?? 'floor'} and its dependent records.`);
  };

  const handleAddDepartment = () => {
    if (config.floors.length === 0) {
      setDeptFormError('Add a floor before creating departments.');
      return;
    }
    const name = newDeptName.trim();
    if (!name) {
      setDeptFormError('Enter a department name.');
      return;
    }
    const floorId = deptFloorId;
    if (!floorId) {
      setDeptFormError('Choose a floor for this department.');
      return;
    }
    const department: BuilderDepartment = {
      id: createBuilderId('dept'),
      name,
      floorId,
      description: '',
      color: DEPARTMENT_COLORS[config.departments.length % DEPARTMENT_COLORS.length],
    };
    updateConfig((current) => ({ ...current, departments: [...current.departments, department] }));
    setNewDeptName('');
    setDeptFormError(null);
    setStatusMessage(`Added ${name}.`);
  };

  const handleUpdateDepartment = (departmentId: string, patch: Partial<BuilderDepartment>) => {
    updateConfig((current) => {
      const previous = current.departments.find((department) => department.id === departmentId);
      const floorChanged = Boolean(patch.floorId && previous && patch.floorId !== previous.floorId);
      return {
        ...current,
        departments: current.departments.map((department) =>
          department.id === departmentId ? { ...department, ...patch } : department,
        ),
        layoutElements: floorChanged
          ? current.layoutElements.map((element) =>
              element.departmentId === departmentId
                ? { ...element, floorId: patch.floorId as string }
                : element,
            )
          : current.layoutElements,
      };
    });
  };

  const handleRemoveDepartment = (departmentId: string) => {
    const department = config.departments.find((item) => item.id === departmentId);
    updateConfig((current) => removeDepartmentFromConfig(current, departmentId));
    setStatusMessage(`Removed ${department?.name ?? 'department'}.`);
  };

  const handleSelectFloor = (floorId: string) => {
    setSelectedFloorId(floorId);
    setSelectedElementId(null);
    setLayoutError(null);
  };

  const handleAddElement = (type: LayoutElementType) => {
    if (!activeFloor) {
      setLayoutError('Add a floor before placing layout elements.');
      return;
    }
    const placement = nextPlacement(activeElements, type);
    const label = layoutElementDefaults[type].label;
    const sameTypeCount = activeElements.filter((element) => element.type === type).length;
    const element = clampPlacement({
      id: createBuilderId('element'),
      type,
      name: `${label} ${sameTypeCount + 1}`,
      floorId: activeFloor.id,
      departmentId: activeDepartments[0]?.id ?? null,
      ...placement,
    });
    updateConfig((current) => ({
      ...current,
      layoutElements: [...current.layoutElements, element],
    }));
    setSelectedElementId(element.id);
    setLayoutError(null);
    setStatusMessage(`Added ${element.name} to ${activeFloor.name}.`);
  };

  const handleUpdateElement = (elementId: string, patch: Partial<LayoutElement>) => {
    updateConfig((current) => ({
      ...current,
      layoutElements: current.layoutElements.map((element) =>
        element.id === elementId ? clampPlacement({ ...element, ...patch }) : element,
      ),
    }));
  };

  const handleMoveElement = (elementId: string, dx: number, dy: number) => {
    const element = config.layoutElements.find((item) => item.id === elementId);
    if (!element) return;
    handleUpdateElement(elementId, { x: element.x + dx, y: element.y + dy });
  };

  const handleRemoveElement = (elementId: string) => {
    const element = config.layoutElements.find((item) => item.id === elementId);
    updateConfig((current) => removeElementFromConfig(current, elementId));
    if (selectedElementId === elementId) setSelectedElementId(null);
    setStatusMessage(`Removed ${element?.name ?? 'element'}.`);
  };

  const handleMappingChange = (
    product: DiscoveryProduct,
    patch: Partial<ProductLocationMapping>,
  ) => {
    updateConfig((current) => {
      const existing = current.productMappings.find((mapping) => mapping.productId === product.id);
      const base = existing ?? emptyMapping(product);
      const next = { ...base, ...patch };
      return {
        ...current,
        productMappings: existing
          ? current.productMappings.map((mapping) =>
              mapping.productId === product.id ? next : mapping,
            )
          : [...current.productMappings, next],
      };
    });
  };

  const handleVariantMappingChange = (
    product: DiscoveryProduct,
    variantId: string,
    patch: { elementId?: string | null; shelfPosition?: string },
  ) => {
    updateConfig((current) => {
      const existing = current.productMappings.find((mapping) => mapping.productId === product.id);
      const base = existing ?? emptyMapping(product);
      const next: ProductLocationMapping = {
        ...base,
        variantLocations: base.variantLocations.map((variant) =>
          variant.variantId === variantId ? { ...variant, ...patch } : variant,
        ),
      };
      return {
        ...current,
        productMappings: existing
          ? current.productMappings.map((mapping) =>
              mapping.productId === product.id ? next : mapping,
            )
          : [...current.productMappings, next],
      };
    });
  };

  const renderStepContent = () => {
    if (stepIndex === 0) {
      return (
        <Card>
          <CardHeader
            title="Store details"
            description="Set the store identity, format and branch details."
            icon={<Icon name="store" className="h-4 w-4" />}
          />
          <div className="space-y-5 p-5">
            {restoredFromSaved ? (
              <div className="rounded-lg border border-primary-100 bg-primary-50 px-3 py-2.5 text-xs leading-relaxed text-primary-800">
                Loaded the latest saved configuration from this browser. Edit it and save again,
                or start a new blank store.
              </div>
            ) : null}

            <div className="rounded-lg border border-line bg-canvas/60 p-4">
              <label htmlFor="builder-template" className={fieldLabelClass()}>
                Start from a template
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <select
                  id="builder-template"
                  value={templateId}
                  onChange={(event) => setTemplateId(event.target.value)}
                  className={inputClass()}
                >
                  {STORE_TEMPLATES.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.label} — {template.description}
                    </option>
                  ))}
                </select>
                <Button variant="secondary" onClick={handleLoadTemplate} className="shrink-0">
                  <Icon name="refresh" className="h-4 w-4" />
                  Load template
                </Button>
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                Templates show all five store formats. Choose Blank store to begin with no floors.
              </p>
            </div>

            {Object.keys(errors).length > 0 ? (
              <div
                role="alert"
                className="rounded-lg border border-critical/20 bg-critical-soft px-3 py-2.5 text-sm text-critical"
              >
                <p className="font-semibold">Fix these fields to continue:</p>
                <ul className="mt-1 list-inside list-disc text-xs">
                  {errors.name ? <li>{errors.name}</li> : null}
                  {errors.address ? <li>{errors.address}</li> : null}
                </ul>
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="store-name" className={fieldLabelClass()}>
                  Store name <span aria-hidden="true">*</span>
                </label>
                <input
                  id="store-name"
                  type="text"
                  value={config.name}
                  onChange={(event) => updateDetail({ name: event.target.value })}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'store-name-error' : undefined}
                  placeholder="For example, Green Valley Market"
                  className={cn('mt-1.5', inputClass(Boolean(errors.name)))}
                />
                {errors.name ? (
                  <p id="store-name-error" className="mt-1.5 text-xs text-critical">
                    {errors.name}
                  </p>
                ) : (
                  <p className="mt-1.5 text-xs text-ink-muted">Shown on the store header and preview.</p>
                )}
              </div>

              <div>
                <label htmlFor="store-type" className={fieldLabelClass()}>
                  Store type
                </label>
                <select
                  id="store-type"
                  value={config.storeType}
                  onChange={(event) =>
                    updateDetail({ storeType: event.target.value as StoreConfiguration['storeType'] })
                  }
                  className={cn('mt-1.5', inputClass())}
                >
                  {Object.entries(builderStoreTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="store-address" className={fieldLabelClass()}>
                  Address <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id="store-address"
                  rows={2}
                  value={config.address}
                  onChange={(event) => updateDetail({ address: event.target.value })}
                  aria-invalid={Boolean(errors.address)}
                  aria-describedby={errors.address ? 'store-address-error' : undefined}
                  placeholder="Street, area and city"
                  className={cn('mt-1.5 rounded-lg py-2', inputClass(Boolean(errors.address)))}
                />
                {errors.address ? (
                  <p id="store-address-error" className="mt-1.5 text-xs text-critical">
                    {errors.address}
                  </p>
                ) : null}
              </div>

              <div>
                <label htmlFor="store-branch-name" className={fieldLabelClass()}>
                  Branch name
                </label>
                <input
                  id="store-branch-name"
                  type="text"
                  value={config.branchName}
                  onChange={(event) => updateDetail({ branchName: event.target.value })}
                  placeholder="For example, Indiranagar flagship"
                  className={cn('mt-1.5', inputClass())}
                />
              </div>

              <div>
                <label htmlFor="store-branch-details" className={fieldLabelClass()}>
                  Branch details
                </label>
                <input
                  id="store-branch-details"
                  type="text"
                  value={config.branchDetails}
                  onChange={(event) => updateDetail({ branchDetails: event.target.value })}
                  placeholder="Opening hours, contact or branch notes"
                  className={cn('mt-1.5', inputClass())}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="store-logo" className={fieldLabelClass()}>
                  Logo URL
                </label>
                <div className="mt-1.5 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-primary-700 text-base font-semibold text-white">
                    {config.logoUrl ? (
                      <img
                        src={config.logoUrl}
                        alt={`${config.name || 'Store'} logo preview`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      (config.name || 'S').slice(0, 2).toUpperCase()
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <input
                      id="store-logo"
                      type="url"
                      value={config.logoUrl}
                      onChange={(event) => updateDetail({ logoUrl: event.target.value })}
                      placeholder="https://example.com/logo.png"
                      className={inputClass()}
                    />
                    <p className="mt-1.5 text-xs text-ink-muted">
                      Optional. Without a logo, the store initials are used.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      );
    }

    if (stepIndex === 1) {
      return (
        <Card>
          <CardHeader
            title="Floors"
            description="Add floors, rename them, remove them and add descriptions."
            icon={<Icon name="layers" className="h-4 w-4" />}
            action={
              <Badge tone="primary">
                {config.floors.length} {config.floors.length === 1 ? 'floor' : 'floors'}
              </Badge>
            }
          />
          <div className="space-y-5 p-5">
            {config.floors.length === 0 ? (
              <EmptyState
                compact
                icon="layers"
                title="No floors yet"
                description="Add your first floor to begin building the store layout."
              />
            ) : (
              <ul className="space-y-3" aria-label="Configured floors">
                {config.floors.map((floor, index) => (
                  <li key={floor.id} className="rounded-lg border border-line p-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                      <div>
                        <label
                          htmlFor={`floor-name-${floor.id}`}
                          className={fieldLabelClass()}
                        >
                          Floor {index + 1} name
                        </label>
                        <input
                          id={`floor-name-${floor.id}`}
                          type="text"
                          value={floor.name}
                          onChange={(event) =>
                            handleUpdateFloor(floor.id, { name: event.target.value })
                          }
                          className={cn('mt-1.5', inputClass())}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`floor-description-${floor.id}`}
                          className={fieldLabelClass()}
                        >
                          Description for {floor.name}
                        </label>
                        <input
                          id={`floor-description-${floor.id}`}
                          type="text"
                          value={floor.description}
                          onChange={(event) =>
                            handleUpdateFloor(floor.id, { description: event.target.value })
                          }
                          placeholder="What is on this floor?"
                          className={cn('mt-1.5', inputClass())}
                        />
                      </div>
                      <Button
                        variant="secondary"
                        onClick={() => handleRemoveFloor(floor.id)}
                        aria-label={`Remove ${floor.name}`}
                        className="border-critical/30 text-critical hover:bg-critical-soft"
                      >
                        <Icon name="trash" className="h-4 w-4" />
                        Remove
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {stepError ? (
              <p role="alert" className="rounded-lg border border-critical/20 bg-critical-soft px-3 py-2 text-sm text-critical">
                {stepError}
              </p>
            ) : null}

            <div className="rounded-lg border border-line bg-canvas/60 p-4">
              <h3 className="text-sm font-semibold text-ink">Add a floor</h3>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="new-floor-name" className={fieldLabelClass()}>
                    Floor name
                  </label>
                  <input
                    id="new-floor-name"
                    type="text"
                    value={newFloorName}
                    onChange={(event) => {
                      setNewFloorName(event.target.value);
                      if (floorFormError) setFloorFormError(null);
                    }}
                    placeholder="For example, Ground Floor"
                    className={cn('mt-1.5', inputClass(Boolean(floorFormError)))}
                  />
                </div>
                <div>
                  <label htmlFor="new-floor-description" className={fieldLabelClass()}>
                    Floor description
                  </label>
                  <input
                    id="new-floor-description"
                    type="text"
                    value={newFloorDescription}
                    onChange={(event) => setNewFloorDescription(event.target.value)}
                    placeholder="What is on this floor?"
                    className={cn('mt-1.5', inputClass())}
                  />
                </div>
              </div>
              {floorFormError ? (
                <p role="alert" className="mt-2 text-xs text-critical">
                  {floorFormError}
                </p>
              ) : null}
              <Button variant="primary" onClick={handleAddFloor} className="mt-3">
                <Icon name="plus" className="h-4 w-4" />
                Add floor
              </Button>
            </div>
          </div>
        </Card>
      );
    }

    if (stepIndex === 2) {
      return (
        <Card>
          <CardHeader
            title="Departments"
            description="Create custom departments, assign them to floors, edit or remove them."
            icon={<Icon name="grid" className="h-4 w-4" />}
            action={
              <Badge tone="primary">
                {config.departments.length}{' '}
                {config.departments.length === 1 ? 'department' : 'departments'}
              </Badge>
            }
          />
          <div className="space-y-5 p-5">
            {config.floors.length === 0 ? (
              <EmptyState
                compact
                icon="grid"
                title="Add a floor first"
                description="Departments must belong to a floor. Add a floor in the Floors step."
                action={
                  <Button variant="primary" size="sm" onClick={() => goToStep(1)}>
                    Go to Floors
                  </Button>
                }
              />
            ) : (
              <>
                {config.departments.length === 0 ? (
                  <EmptyState
                    compact
                    icon="grid"
                    title="No departments yet"
                    description="Create your first custom department and assign it to a floor."
                  />
                ) : (
                  <ul className="space-y-3" aria-label="Configured departments">
                    {config.departments.map((department, index) => (
                      <li key={department.id} className="rounded-lg border border-line p-3">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
                          <div>
                            <label
                              htmlFor={`dept-name-${department.id}`}
                              className={fieldLabelClass()}
                            >
                              Department name {index + 1}
                            </label>
                            <input
                              id={`dept-name-${department.id}`}
                              type="text"
                              value={department.name}
                              onChange={(event) =>
                                handleUpdateDepartment(department.id, { name: event.target.value })
                              }
                              className={cn('mt-1.5', inputClass())}
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`dept-floor-${department.id}`}
                              className={fieldLabelClass()}
                            >
                              Floor for {department.name}
                            </label>
                            <select
                              id={`dept-floor-${department.id}`}
                              value={department.floorId}
                              onChange={(event) =>
                                handleUpdateDepartment(department.id, {
                                  floorId: event.target.value,
                                })
                              }
                              className={cn('mt-1.5', inputClass())}
                            >
                              {config.floors.map((floor) => (
                                <option key={floor.id} value={floor.id}>
                                  {floor.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label
                              htmlFor={`dept-description-${department.id}`}
                              className={fieldLabelClass()}
                            >
                              Description for {department.name}
                            </label>
                            <input
                              id={`dept-description-${department.id}`}
                              type="text"
                              value={department.description}
                              onChange={(event) =>
                                handleUpdateDepartment(department.id, {
                                  description: event.target.value,
                                })
                              }
                              placeholder="What does this department hold?"
                              className={cn('mt-1.5', inputClass())}
                            />
                          </div>
                          <Button
                            variant="secondary"
                            onClick={() => handleRemoveDepartment(department.id)}
                            aria-label={`Remove ${department.name}`}
                            className="border-critical/30 text-critical hover:bg-critical-soft"
                          >
                            <Icon name="trash" className="h-4 w-4" />
                            Remove
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="rounded-lg border border-line bg-canvas/60 p-4">
                  <h3 className="text-sm font-semibold text-ink">Add a department</h3>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="new-dept-name" className={fieldLabelClass()}>
                        Department name
                      </label>
                      <input
                        id="new-dept-name"
                        type="text"
                        value={newDeptName}
                        onChange={(event) => {
                          setNewDeptName(event.target.value);
                          if (deptFormError) setDeptFormError(null);
                        }}
                        placeholder="For example, Pooja Essentials"
                        className={cn('mt-1.5', inputClass(Boolean(deptFormError)))}
                      />
                    </div>
                    <div>
                      <label htmlFor="new-dept-floor" className={fieldLabelClass()}>
                        Assign to floor
                      </label>
                      <select
                        id="new-dept-floor"
                        value={deptFloorId}
                        onChange={(event) => setNewDeptFloorId(event.target.value)}
                        className={cn('mt-1.5', inputClass())}
                      >
                        {config.floors.map((floor) => (
                          <option key={floor.id} value={floor.id}>
                            {floor.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  {deptFormError ? (
                    <p role="alert" className="mt-2 text-xs text-critical">
                      {deptFormError}
                    </p>
                  ) : null}
                  <Button variant="primary" onClick={handleAddDepartment} className="mt-3">
                    <Icon name="plus" className="h-4 w-4" />
                    Add department
                  </Button>
                </div>
              </>
            )}
          </div>
        </Card>
      );
    }

    if (stepIndex === 3) {
      return (
        <div className="space-y-4">
          <Card>
            <CardHeader
              title="Physical layout"
              description="Use the component palette, floor selector and canvas to arrange floor elements."
              icon={<Icon name="layout" className="h-4 w-4" />}
              action={
                <Badge tone="primary">
                  {config.layoutElements.length}{' '}
                  {config.layoutElements.length === 1 ? 'element' : 'elements'}
                </Badge>
              }
            />
            <div className="space-y-5 p-5">
              {config.floors.length === 0 ? (
                <EmptyState
                  compact
                  icon="layout"
                  title="Add a floor before editing the layout"
                  description="The layout canvas needs at least one floor. Add a floor in the Floors step."
                  action={
                    <Button variant="primary" size="sm" onClick={() => goToStep(1)}>
                      Go to Floors
                    </Button>
                  }
                />
              ) : (
                <>
                  <div>
                    <p className={fieldLabelClass()}>Floor selector</p>
                    <div
                      className="mt-2 flex flex-wrap gap-2"
                      role="group"
                      aria-label="Floor selector"
                    >
                      {config.floors.map((floor) => {
                        const isActive = floor.id === activeFloorId;
                        return (
                          <button
                            key={floor.id}
                            type="button"
                            aria-pressed={isActive}
                            aria-label={`Floor ${floor.number}: ${floor.name}`}
                            onClick={() => handleSelectFloor(floor.id)}
                            className={cn(
                              'rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
                              isActive
                                ? 'border-primary-200 bg-primary-50 text-primary-800'
                                : 'border-line bg-surface text-ink-muted hover:bg-canvas hover:text-ink',
                            )}
                          >
                            {floor.number}. {floor.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className={fieldLabelClass()}>Component palette</p>
                    <div
                      className="mt-2 flex flex-wrap gap-2"
                      role="group"
                      aria-label="Component palette"
                    >
                      {(Object.keys(layoutElementTypeLabels) as LayoutElementType[]).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => handleAddElement(type)}
                          aria-label={`Add ${layoutElementTypeLabels[type].toLowerCase()}`}
                          className="inline-flex min-h-[2.5rem] items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink-muted transition-colors hover:bg-canvas hover:text-ink"
                        >
                          <Icon name="plus" className="h-3.5 w-3.5" />
                          {layoutElementTypeLabels[type]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {layoutError ? (
                    <p role="alert" className="rounded-lg border border-critical/20 bg-critical-soft px-3 py-2 text-sm text-critical">
                      {layoutError}
                    </p>
                  ) : null}

                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-ink">
                          {activeFloor ? `${activeFloor.name} layout canvas` : 'Layout canvas'}
                        </h3>
                        <p className="text-xs text-ink-muted">
                          {activeFloor
                            ? `${activeElements.length} elements · ${BUILDER_GRID.columns}×${BUILDER_GRID.rows} grid`
                            : ''}
                        </p>
                      </div>
                      {activeFloor ? (
                        <div className="mt-2 overflow-x-auto scrollbar-thin">
                          <div className="min-w-[32rem] p-1">
                            <LayoutCanvas
                              floor={activeFloor}
                              departments={activeDepartments}
                              elements={activeElements}
                              selectedElementId={selectedElement?.id ?? null}
                              onSelectElement={setSelectedElementId}
                            />
                          </div>
                        </div>
                      ) : null}
                      <p className="mt-2 text-xs text-ink-muted sm:hidden">
                        Scroll the canvas sideways. Select an element to edit its properties below.
                      </p>
                    </div>

                    <div className="min-w-0 rounded-xl border border-line bg-canvas/50 p-4">
                      <h3 className="text-sm font-semibold text-ink">
                        Selected element properties
                      </h3>
                      {!selectedElement ? (
                        <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                          Select an element on the canvas to edit its name, type, department,
                          position and size. Every element can be selected with Tab and Enter.
                        </p>
                      ) : (
                        <div className="mt-3 space-y-3">
                          <div>
                            <label htmlFor="element-name" className={fieldLabelClass()}>
                              Element name
                            </label>
                            <input
                              id="element-name"
                              type="text"
                              value={selectedElement.name}
                              onChange={(event) =>
                                handleUpdateElement(selectedElement.id, {
                                  name: event.target.value,
                                })
                              }
                              className={cn('mt-1.5', inputClass())}
                            />
                          </div>
                          <div>
                            <label htmlFor="element-type" className={fieldLabelClass()}>
                              Element type
                            </label>
                            <select
                              id="element-type"
                              value={selectedElement.type}
                              onChange={(event) =>
                                handleUpdateElement(selectedElement.id, {
                                  type: event.target.value as LayoutElementType,
                                })
                              }
                              className={cn('mt-1.5', inputClass())}
                            >
                              {Object.entries(layoutElementTypeLabels).map(([value, label]) => (
                                <option key={value} value={value}>
                                  {label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label htmlFor="element-department" className={fieldLabelClass()}>
                              Department
                            </label>
                            <select
                              id="element-department"
                              value={selectedElement.departmentId ?? ''}
                              onChange={(event) =>
                                handleUpdateElement(selectedElement.id, {
                                  departmentId: event.target.value || null,
                                })
                              }
                              className={cn('mt-1.5', inputClass())}
                            >
                              <option value="">Unassigned</option>
                              {activeDepartments.map((department) => (
                                <option key={department.id} value={department.id}>
                                  {department.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            {(
                              [
                                ['x', 'X position', 0, BUILDER_GRID.columns - 1],
                                ['y', 'Y position', 0, BUILDER_GRID.rows - 1],
                                ['width', 'Width', 1, BUILDER_GRID.columns],
                                ['height', 'Height', 1, BUILDER_GRID.rows],
                              ] as const
                            ).map(([key, label, min, max]) => (
                              <div key={key}>
                                <label htmlFor={`element-${key}`} className={fieldLabelClass()}>
                                  {label}
                                </label>
                                <input
                                  id={`element-${key}`}
                                  type="number"
                                  min={min}
                                  max={max}
                                  value={selectedElement[key]}
                                  onChange={(event) => {
                                    const value = Number(event.target.value);
                                    if (Number.isNaN(value)) return;
                                    handleUpdateElement(selectedElement.id, { [key]: value });
                                  }}
                                  className={cn('mt-1.5 tabular', inputClass())}
                                />
                              </div>
                            ))}
                          </div>

                          <div>
                            <p className={fieldLabelClass()}>Move element</p>
                            <div className="mt-2 grid grid-cols-2 gap-2">
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => handleMoveElement(selectedElement.id, -1, 0)}
                                disabled={selectedElement.x <= 0}
                              >
                                <Icon name="arrow-left" className="h-3.5 w-3.5" />
                                Move left
                              </Button>
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => handleMoveElement(selectedElement.id, 1, 0)}
                                disabled={
                                  selectedElement.x + selectedElement.width >= BUILDER_GRID.columns
                                }
                              >
                                <Icon name="arrow-right" className="h-3.5 w-3.5" />
                                Move right
                              </Button>
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => handleMoveElement(selectedElement.id, 0, -1)}
                                disabled={selectedElement.y <= 0}
                              >
                                <Icon name="move" className="h-3.5 w-3.5" />
                                Move up
                              </Button>
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => handleMoveElement(selectedElement.id, 0, 1)}
                                disabled={
                                  selectedElement.y + selectedElement.height >= BUILDER_GRID.rows
                                }
                              >
                                <Icon name="move" className="h-3.5 w-3.5" />
                                Move down
                              </Button>
                            </div>
                          </div>

                          <Button
                            variant="secondary"
                            onClick={() => handleRemoveElement(selectedElement.id)}
                            className="w-full border-critical/30 text-critical hover:bg-critical-soft"
                          >
                            <Icon name="trash" className="h-4 w-4" />
                            Remove element
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end">
                    <Button variant="secondary" onClick={() => handleSave('draft')}>
                      <Icon name="save" className="h-4 w-4" />
                      Save draft
                    </Button>
                    <Button variant="primary" onClick={() => goToStep(STEPS.length - 1)}>
                      <Icon name="eye" className="h-4 w-4" />
                      Preview store
                    </Button>
                  </div>
                </>
              )}
            </div>
          </Card>
        </div>
      );
    }

    if (stepIndex === 4) {
      return (
        <Card>
          <CardHeader
            title="Product mapping"
            description="Assign products to locations, set shelf positions and configure variant locations."
            icon={<Icon name="package" className="h-4 w-4" />}
            action={<Badge tone="primary">{totalMapped} mapped</Badge>}
          />
          <div className="space-y-4 p-5">
            {config.floors.length === 0 ? (
              <EmptyState
                compact
                icon="package"
                title="Add a floor before mapping products"
                description="Products need a floor and layout element. Add a floor first."
                action={
                  <Button variant="primary" size="sm" onClick={() => goToStep(1)}>
                    Go to Floors
                  </Button>
                }
              />
            ) : (
              <ul className="space-y-4" aria-label="Product mappings">
                {MAPPING_PRODUCTS.map((product) => {
                  const mapping =
                    config.productMappings.find((item) => item.productId === product.id) ??
                    emptyMapping(product);
                  const floorElements = mapping.floorId
                    ? config.layoutElements.filter((element) => element.floorId === mapping.floorId)
                    : [];
                  const floorDepts = mapping.floorId
                    ? config.departments.filter((department) => department.floorId === mapping.floorId)
                    : [];

                  return (
                    <li key={product.id} className="rounded-lg border border-line p-4">
                      <div className="flex items-start gap-3">
                        <span className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-line bg-canvas">
                          <ProductImage seed={product.imageSeed} alt={product.name} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-ink">{product.name}</p>
                          <p className="mt-0.5 text-xs text-ink-muted">
                            {product.sku} · {product.category} · {product.location.storeName}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <div>
                          <label
                            htmlFor={`mapping-floor-${product.id}`}
                            className={fieldLabelClass()}
                          >
                            Floor for {product.name}
                          </label>
                          <select
                            id={`mapping-floor-${product.id}`}
                            value={mapping.floorId ?? ''}
                            onChange={(event) =>
                              handleMappingChange(product, {
                                floorId: event.target.value || null,
                                departmentId: null,
                                elementId: null,
                              })
                            }
                            className={cn('mt-1.5', inputClass())}
                          >
                            <option value="">No floor</option>
                            {config.floors.map((floor) => (
                              <option key={floor.id} value={floor.id}>
                                {floor.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor={`mapping-dept-${product.id}`}
                            className={fieldLabelClass()}
                          >
                            Department for {product.name}
                          </label>
                          <select
                            id={`mapping-dept-${product.id}`}
                            value={mapping.departmentId ?? ''}
                            onChange={(event) =>
                              handleMappingChange(product, {
                                departmentId: event.target.value || null,
                              })
                            }
                            disabled={!mapping.floorId}
                            className={cn('mt-1.5', inputClass())}
                          >
                            <option value="">No department</option>
                            {floorDepts.map((department) => (
                              <option key={department.id} value={department.id}>
                                {department.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor={`mapping-location-${product.id}`}
                            className={fieldLabelClass()}
                          >
                            Location for {product.name}
                          </label>
                          <select
                            id={`mapping-location-${product.id}`}
                            value={mapping.elementId ?? ''}
                            onChange={(event) =>
                              handleMappingChange(product, {
                                elementId: event.target.value || null,
                              })
                            }
                            disabled={!mapping.floorId}
                            className={cn('mt-1.5', inputClass())}
                          >
                            <option value="">No location</option>
                            {floorElements.map((element) => (
                              <option key={element.id} value={element.id}>
                                {element.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor={`mapping-position-${product.id}`}
                            className={fieldLabelClass()}
                          >
                            Shelf position for {product.name}
                          </label>
                          <input
                            id={`mapping-position-${product.id}`}
                            type="text"
                            value={mapping.shelfPosition}
                            onChange={(event) =>
                              handleMappingChange(product, { shelfPosition: event.target.value })
                            }
                            placeholder="For example, Shelf 2, Position 3"
                            className={cn('mt-1.5', inputClass())}
                          />
                        </div>
                      </div>

                      {product.variants?.length ? (
                        <section
                          aria-label={`Variant locations for ${product.name}`}
                          className="mt-4 rounded-lg border border-line bg-canvas/50 p-3"
                        >
                          <h3 className="text-sm font-semibold text-ink">Variant locations</h3>
                          <p className="mt-0.5 text-xs text-ink-muted">
                            Configure a location and shelf position for each colour.
                          </p>
                          <ul className="mt-3 space-y-2">
                            {product.variants.map((variant) => {
                              const variantMapping =
                                mapping.variantLocations.find(
                                  (item) => item.variantId === variant.id,
                                ) ?? {
                                  variantId: variant.id,
                                  color: variant.color,
                                  elementId: null,
                                  shelfPosition: '',
                                };
                              return (
                                <li
                                  key={variant.id}
                                  className="grid grid-cols-1 gap-2 sm:grid-cols-[7rem_1fr_1fr] sm:items-end"
                                >
                                  <div className="flex items-center gap-2 pb-2">
                                    <span
                                      aria-hidden="true"
                                      className="h-5 w-5 shrink-0 rounded-full border border-line"
                                      style={{ backgroundColor: variant.colorHex }}
                                    />
                                    <span className="text-sm font-medium text-ink">
                                      {variant.color}
                                    </span>
                                  </div>
                                  <div>
                                    <label
                                      htmlFor={`variant-location-${product.id}-${variant.id}`}
                                      className={fieldLabelClass()}
                                    >
                                      Location for {product.name} {variant.color}
                                    </label>
                                    <select
                                      id={`variant-location-${product.id}-${variant.id}`}
                                      value={variantMapping.elementId ?? ''}
                                      onChange={(event) =>
                                        handleVariantMappingChange(product, variant.id, {
                                          elementId: event.target.value || null,
                                        })
                                      }
                                      disabled={!mapping.floorId}
                                      className={cn('mt-1.5', inputClass())}
                                    >
                                      <option value="">Use product location</option>
                                      {floorElements.map((element) => (
                                        <option key={element.id} value={element.id}>
                                          {element.name}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                  <div>
                                    <label
                                      htmlFor={`variant-position-${product.id}-${variant.id}`}
                                      className={fieldLabelClass()}
                                    >
                                      Shelf position for {product.name} {variant.color}
                                    </label>
                                    <input
                                      id={`variant-position-${product.id}-${variant.id}`}
                                      type="text"
                                      value={variantMapping.shelfPosition}
                                      onChange={(event) =>
                                        handleVariantMappingChange(product, variant.id, {
                                          shelfPosition: event.target.value,
                                        })
                                      }
                                      placeholder="For example, Rack M1, Shelf 3"
                                      className={cn('mt-1.5', inputClass())}
                                    />
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        </section>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </Card>
      );
    }

    return (
      <div className="space-y-4">
        {stepError ? null : (
          <p className="text-xs text-ink-muted">
            Preview is a read-only view. Use the edit buttons to change any step, then save.
          </p>
        )}
        <StoreBuilderPreview
          config={config}
          onEditStep={goToStep}
          onSave={() => handleSave('configuration')}
          savedLocally={Boolean(config.savedAt)}
        />
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary-700">
            Store configuration
          </p>
          <Badge tone="info" withDot>
            Client-side demo
          </Badge>
        </div>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-[1.75rem]">
              Store Builder
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-ink-muted">
              Set up a vendor-defined store step by step: details, floors, departments, physical
              layout, product mapping and preview. Saved configurations stay in this browser only.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={handleStartNew}>
              <Icon name="plus" className="h-4 w-4" />
              New blank store
            </Button>
            {stepIndex !== 3 ? (
              <Button variant="secondary" onClick={() => handleSave('draft')}>
                <Icon name="save" className="h-4 w-4" />
                Save draft
              </Button>
            ) : null}
            <Link
              to="/store"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:bg-canvas"
            >
              <Icon name="store" className="h-4 w-4" />
              Back to My Store
            </Link>
          </div>
        </div>
      </header>

      <Card>
        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
              Step {stepIndex + 1} of {STEPS.length}
            </p>
            <p className="text-xs text-ink-muted">{STEPS[stepIndex].description}</p>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-canvas" aria-hidden="true">
            <div
              className="h-full rounded-full bg-primary-600 transition-[width] duration-200"
              style={{ width: `${((stepIndex + 1) / STEPS.length) * 100}%` }}
            />
          </div>
          <ol className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6" aria-label="Store setup steps">
            {STEPS.map((step, index) => {
              const isCurrent = index === stepIndex;
              const isDone = index < stepIndex;
              return (
                <li key={step.id}>
                  <button
                    type="button"
                    onClick={() => goToStep(index)}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={cn(
                      'flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors',
                      isCurrent
                        ? 'border-primary-200 bg-primary-50 text-primary-800'
                        : isDone
                          ? 'border-line bg-canvas text-ink'
                          : 'border-line bg-surface text-ink-muted hover:bg-canvas hover:text-ink',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold',
                        isCurrent
                          ? 'bg-primary-700 text-white'
                          : isDone
                            ? 'bg-primary-100 text-primary-800'
                            : 'bg-canvas text-ink-muted',
                      )}
                    >
                      {isDone ? <Icon name="check" className="h-3 w-3" /> : index + 1}
                    </span>
                    <span className="min-w-0 truncate">{step.title}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </Card>

      {stepError && stepIndex !== 1 ? (
        <p role="alert" className="rounded-lg border border-critical/20 bg-critical-soft px-3 py-2 text-sm text-critical">
          {stepError}
        </p>
      ) : null}

      {renderStepContent()}

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
        <Button variant="secondary" onClick={handleBack} disabled={stepIndex === 0}>
          <Icon name="arrow-left" className="h-4 w-4" />
          Back
        </Button>
        {stepIndex < STEPS.length - 1 ? (
          <Button variant="primary" onClick={handleNext}>
            Next: {STEPS[stepIndex + 1].title}
            <Icon name="arrow-right" className="h-4 w-4" />
          </Button>
        ) : null}
      </div>

      <p role="status" className="text-xs leading-relaxed text-ink-muted">
        {statusMessage || 'Draft changes stay in this browser only. No server call is made.'}
      </p>
    </div>
  );
}