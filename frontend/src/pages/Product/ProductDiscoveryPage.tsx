import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, buttonClasses } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/common/EmptyState';
import { ProductImage } from '@/components/common/ProductImage';
import { FloorPlan } from '@/components/store/FloorPlan';

import { healthMeta } from '@/utils/inventory';
import { formatCurrency, formatNumber } from '@/utils/format';
import { floorLocationHref } from '@/utils/storeRoutes';
import { cn } from '@/utils/cn';
import {
  DISCOVERY_PRODUCTS,
  findDiscoveryProduct,
  findFloorForProduct,
  remainingShelfLifeDays,
} from '@/data/productDiscovery';
import type { DiscoveryProduct, ProductDiscoveryVariant } from '@/types';

const CATEGORIES = ['All', 'Grocery', 'Dairy', 'Bakery', 'Beverages', 'Clothing', 'Electronics'];

function matchesQuery(product: DiscoveryProduct, query: string): boolean {
  if (!query) return true;
  const needle = query.toLowerCase();
  return [product.name, product.sku, product.barcode, product.category, product.supplier].some((value) =>
    value.toLowerCase().includes(needle),
  );
}

function colorImageSeed(product: DiscoveryProduct, variant: ProductDiscoveryVariant | undefined): string {
  return variant?.imageSeed ?? product.imageSeed;
}

export function ProductDiscoveryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('search') ?? '';
  const urlProductId = searchParams.get('product');

  const [query, setQuery] = useState(urlQuery);
  const [category, setCategory] = useState('All');
  const [selectedColorId, setSelectedColorId] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  const selectedProduct = findDiscoveryProduct(urlProductId) ?? null;

  useEffect(() => {
    if (selectedProduct?.variants?.length) {
      setSelectedColorId(selectedProduct.variants[0].id);
      setSelectedSize(selectedProduct.variants[0].sizes[0]?.size ?? null);
    } else {
      setSelectedColorId(null);
      setSelectedSize(null);
    }
  }, [selectedProduct?.id, selectedProduct?.variants]);

  const filteredProducts = useMemo(() => {
    return DISCOVERY_PRODUCTS.filter((product) => {
      if (category !== 'All' && product.category !== category) return false;
      return matchesQuery(product, query.trim());
    });
  }, [category, query]);

  const selectedVariant = selectedProduct?.variants?.find((variant) => variant.id === selectedColorId);
  const selectedSizeStock =
    selectedVariant?.sizes.find((size) => size.size === selectedSize)?.stock ?? 0;
  const selectedFloor = findFloorForProduct(selectedProduct ?? undefined);

  const selectProduct = (productId: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('product', productId);
    setSearchParams(next);
  };

  const clearSelection = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('product');
    setSearchParams(next);
  };

  const updateQuery = (value: string) => {
    setQuery(value);
    const next = new URLSearchParams(searchParams);
    if (value.trim()) next.set('search', value.trim());
    else next.delete('search');
    setSearchParams(next, { replace: true });
  };

  return (
    <div
      className={cn(
        'space-y-6',
        selectedProduct?.variants?.length ? 'pb-24 xl:pb-0' : undefined,
      )}
    >
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary-700">
          Product discovery
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-[1.75rem]">
          Product Discovery
        </h1>
        <p className="text-sm leading-relaxed text-ink-muted">
          Search by name, SKU, barcode or category, then inspect details, variants and the exact
          physical location.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className={cn('min-w-0 space-y-4', selectedProduct && 'hidden xl:block')}>
          <Card>
            <CardHeader
              title="Search products"
              description="Type a product name, SKU, barcode or category."
              icon={<Icon name="search" className="h-4 w-4" />}
              action={
                <Badge tone="neutral">
                  {filteredProducts.length} {filteredProducts.length === 1 ? 'match' : 'matches'}
                </Badge>
              }
            />
            <div className="p-5">
              <label htmlFor="product-discovery-search" className="sr-only">
                Search products
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle">
                  <Icon name="search" className="h-4 w-4" />
                </span>
                <input
                  id="product-discovery-search"
                  type="search"
                  value={query}
                  onChange={(event) => updateQuery(event.target.value)}
                  placeholder="Search products, SKU, barcode or category"
                  className="h-10 w-full rounded-lg border border-line bg-canvas/70 pl-9 pr-3 text-sm text-ink placeholder:text-ink-subtle focus:border-primary-500 focus:bg-surface"
                />
              </div>

              <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Product categories">
                {CATEGORIES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    aria-pressed={category === item}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                      category === item
                        ? 'border-primary-200 bg-primary-50 text-primary-800'
                        : 'border-line bg-surface text-ink-muted hover:bg-canvas hover:text-ink'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Products"
              description="Select a product to inspect it."
              icon={<Icon name="package" className="h-4 w-4" />}
            />
            <div className="divide-y divide-line">
              {filteredProducts.length === 0 ? (
                <div className="p-5">
                  <EmptyState
                    compact
                    icon="search"
                    title="No products found"
                    description={`Nothing matches "${query.trim() || category}". Try another name, SKU, barcode or category.`}
                  />
                </div>
              ) : (
                filteredProducts.map((product) => {
                  const isSelected = selectedProduct?.id === product.id;
                  const variantImageSeed =
                    product.variants?.[0]?.imageSeed ?? product.imageSeed;
                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => selectProduct(product.id)}
                      aria-pressed={isSelected}
                      className={`flex w-full items-start gap-3 px-5 py-3 text-left transition-colors hover:bg-canvas ${
                        isSelected ? 'bg-primary-50/60' : ''
                      }`}
                    >
                      <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-line bg-canvas">
                        <ProductImage
                          seed={variantImageSeed}
                          alt={product.name}
                          color={healthMeta[product.stockHealth].tone === 'success' ? '#1f6850' : '#6b7280'}
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-ink">
                          {product.name}
                        </span>
                        <span className="mt-0.5 block text-xs text-ink-muted">
                          {product.sku} · {product.category}
                        </span>
                        <span className="mt-0.5 block text-xs text-ink-muted">
                          {formatNumber(product.quantity)} in stock · {product.location.storeName} →{' '}
                          {product.location.floorName} → {product.location.departmentName} →{' '}
                          {product.location.aisle}
                        </span>
                      </span>
                      <Badge tone={healthMeta[product.stockHealth].tone} className="shrink-0">
                        {healthMeta[product.stockHealth].label}
                      </Badge>
                    </button>
                  );
                })
              )}
            </div>
          </Card>
        </div>

        <aside aria-label="Product details" className="min-w-0 space-y-4">
          <Card>
            <CardHeader
              title="Product details"
              description={
                selectedProduct
                  ? 'Selected product information and physical location.'
                  : 'Select a product to see its details.'
              }
              icon={<Icon name="package" className="h-4 w-4" />}
            />
            <div className="p-5">
              {selectedProduct ? (
                <div className="mb-4 xl:hidden">
                  <Button variant="secondary" onClick={clearSelection} className="w-full sm:w-auto">
                    <Icon name="arrow-left" className="h-4 w-4" />
                    Back to products
                  </Button>
                </div>
              ) : null}
              {!selectedProduct ? (
                <EmptyState
                  compact
                  icon="package"
                  title="No product selected"
                  description="Choose a product from the list to inspect it."
                />
              ) : (
                <div className="space-y-5">
                  <div className="flex items-start gap-4">
                    <span className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-line bg-canvas">
                      <ProductImage
                        seed={colorImageSeed(selectedProduct, selectedVariant)}
                        alt={selectedProduct.name}
                        color={
                          selectedVariant?.colorHex ??
                          (selectedProduct.kind === 'clothing' ? '#374151' : '#1f6850')
                        }
                      />
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-lg font-semibold tracking-tight text-ink">
                        {selectedProduct.name}
                      </h2>
                      <p className="mt-1 text-xs text-ink-muted">{selectedProduct.description}</p>
                      <div className="mt-2">
                        <Badge tone={healthMeta[selectedProduct.stockHealth].tone} withDot>
                          {healthMeta[selectedProduct.stockHealth].label}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-line bg-canvas/60 px-3 py-2.5">
                      <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-subtle">
                        SKU
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-ink">{selectedProduct.sku}</dd>
                    </div>
                    <div className="rounded-lg border border-line bg-canvas/60 px-3 py-2.5">
                      <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-subtle">
                        Barcode
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-ink">{selectedProduct.barcode}</dd>
                    </div>
                    <div className="rounded-lg border border-line bg-canvas/60 px-3 py-2.5">
                      <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-subtle">
                        Selling price
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-ink">
                        {formatCurrency(selectedProduct.sellingPrice)}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-line bg-canvas/60 px-3 py-2.5">
                      <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-subtle">
                        Quantity
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-ink">
                        {formatNumber(
                          selectedVariant
                            ? selectedVariant.sizes.reduce((sum, size) => sum + size.stock, 0)
                            : selectedProduct.quantity,
                        )}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-line bg-canvas/60 px-3 py-2.5">
                      <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-subtle">
                        Stock status
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-ink">
                        {healthMeta[selectedProduct.stockHealth].label}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-line bg-canvas/60 px-3 py-2.5">
                      <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-subtle">
                        Category
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-ink">{selectedProduct.category}</dd>
                    </div>
                    <div className="rounded-lg border border-line bg-canvas/60 px-3 py-2.5">
                      <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-subtle">
                        Supplier
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-ink">{selectedProduct.supplier}</dd>
                    </div>
                    <div className="rounded-lg border border-line bg-canvas/60 px-3 py-2.5 sm:col-span-2">
                      <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-subtle">
                        Physical location
                      </dt>
                      <dd className="mt-2">
                        <ol
                          aria-label="Physical location hierarchy"
                          className="space-y-1 text-sm text-ink"
                        >
                          <li>
                            <span className="font-medium">Store:</span> {selectedProduct.location.storeName}
                          </li>
                          <li>
                            <span className="font-medium">Floor:</span> {selectedProduct.location.floorName}
                          </li>
                          <li>
                            <span className="font-medium">Department:</span>{' '}
                            {selectedProduct.location.departmentName}
                          </li>
                          <li>
                            <span className="font-medium">Aisle:</span> {selectedProduct.location.aisle}
                          </li>
                          <li>
                            <span className="font-medium">Shelf:</span> {selectedProduct.location.shelf}
                          </li>
                          <li>
                            <span className="font-medium">Position:</span>{' '}
                            {selectedProduct.location.position}
                          </li>
                        </ol>
                      </dd>
                    </div>
                  </dl>

                  {selectedProduct.variants?.length ? (
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm font-semibold text-ink">Colour</p>
                        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Colour options">
                          {selectedProduct.variants.map((variant) => (
                            <button
                              key={variant.id}
                              type="button"
                              onClick={() => {
                                setSelectedColorId(variant.id);
                                setSelectedSize(variant.sizes[0]?.size ?? null);
                              }}
                              aria-pressed={selectedColorId === variant.id}
                              aria-label={variant.color}
                              title={variant.color}
                              className={`h-11 w-11 rounded-full border-2 transition-transform ${
                                selectedColorId === variant.id
                                  ? 'scale-110 border-primary-700'
                                  : 'border-line hover:scale-105'
                              }`}
                              style={{ backgroundColor: variant.colorHex }}
                            />
                          ))}
                        </div>
                        <p className="mt-2 text-xs text-ink-muted">
                          Selected colour: {selectedVariant?.color ?? 'None'}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-ink">Sizes and stock</p>
                        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Sizes">
                          {(selectedVariant?.sizes ?? []).map((size) => (
                            <button
                              key={size.size}
                              type="button"
                              disabled={size.stock === 0}
                              onClick={() => setSelectedSize(size.size)}
                              aria-pressed={selectedSize === size.size}
                              aria-label={`Size ${size.size}, ${size.stock} in stock`}
                              className={`min-h-[2.75rem] min-w-[4.5rem] rounded-lg border px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                                selectedSize === size.size
                                  ? 'border-primary-200 bg-primary-50 text-primary-800'
                                  : 'border-line bg-surface text-ink-muted hover:bg-canvas hover:text-ink'
                              }`}
                            >
                              {size.size}
                              <span className="ml-1 text-xs tabular">{size.stock}</span>
                            </button>
                          ))}
                        </div>
                        <p className="mt-2 text-xs text-ink-muted">
                          {selectedSize
                            ? `${selectedSize}: ${
                                selectedVariant?.sizes.find((size) => size.size === selectedSize)
                                  ?.stock ?? 0
                              } in stock`
                            : 'Select a size to see its stock.'}
                        </p>
                        {selectedVariant?.location ? (
                          <p className="mt-1 text-xs text-ink-muted">
                            Variant location: {selectedVariant.location.storeName} →{' '}
                            {selectedVariant.location.floorName} →{' '}
                            {selectedVariant.location.departmentName} →{' '}
                            {selectedVariant.location.aisle} → {selectedVariant.location.shelf} →{' '}
                            {selectedVariant.location.position}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  ) : null}

                  {selectedProduct.kind === 'grocery' && selectedProduct.batches?.length ? (
                    <section aria-label="Batch and expiry information" className="space-y-2">
                      <h3 className="text-sm font-semibold text-ink">Batch and expiry information</h3>
                      <ul className="space-y-2">
                        {selectedProduct.batches.map((batch) => (
                          <li
                            key={batch.id}
                            className="rounded-lg border border-line bg-canvas/60 px-3 py-2.5 text-sm"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-medium text-ink">
                                Batch number: {batch.batchNumber}
                              </span>
                              <Badge tone={healthMeta[batch.riskStatus].tone}>
                                {healthMeta[batch.riskStatus].label}
                              </Badge>
                            </div>
                            <p className="mt-1 text-xs text-ink-muted">
                              Expiry date: {batch.expiryDate} · Batch quantity:{' '}
                              {formatNumber(batch.quantity)} · Remaining shelf life:{' '}
                              {remainingShelfLifeDays(batch.expiryDate)} days · Risk status:{' '}
                              {healthMeta[batch.riskStatus].label}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ) : null}

                  <Button variant="secondary" onClick={clearSelection} className="w-full">
                    <Icon name="x" className="h-4 w-4" />
                    Clear selection
                  </Button>
                </div>
              )}
            </div>
          </Card>

          {selectedProduct && selectedFloor ? (
            <Card>
              <CardHeader
                title="Location on floor plan"
                description={`${selectedProduct.location.storeName} · ${selectedProduct.location.floorName}`}
                icon={<Icon name="layers" className="h-4 w-4" />}
                action={
                  <Link
                    to={floorLocationHref(
                      selectedProduct.location.storeId,
                      selectedProduct.location.floorId,
                      selectedProduct.location.departmentId,
                      selectedProduct.location.zoneId,
                    )}
                    className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                  >
                    Open floor plan
                  </Link>
                }
              />
              <div className="px-2 py-4 sm:px-4 sm:py-5">
                <FloorPlan
                  floor={selectedFloor.floor}
                  selectedDepartmentId={selectedProduct.location.departmentId}
                  selectedZoneId={selectedProduct.location.zoneId}
                  onSelectDepartment={() => undefined}
                  onSelectZone={() => undefined}
                />
              </div>
            </Card>
          ) : null}
        </aside>
      </div>

      {selectedProduct?.variants?.length ? (
        <div
          role="region"
          aria-label="Selected variant summary"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-4 py-3 shadow-popover backdrop-blur xl:hidden"
        >
          <div className="mx-auto flex max-w-content items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <span
                aria-hidden="true"
                className="h-5 w-5 shrink-0 rounded-full border border-line"
                style={{ backgroundColor: selectedVariant?.colorHex }}
              />
              <p className="truncate text-xs text-ink">
                <span className="font-semibold">{selectedVariant?.color ?? 'Colour'}</span> ·{' '}
                {selectedSize ?? 'Size'} · {selectedSizeStock} in stock
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={clearSelection} className="shrink-0">
              Change product
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}