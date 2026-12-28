import type {
  Department,
  Floor,
  FloorZone,
  StoreLayout,
} from '@/types';
import type {
  DiscoveryProduct,
  ProductDiscoveryBatch,
  ProductDiscoveryLocation,
  ProductDiscoveryVariant,
} from '@/types';
import { DEMO_STORES } from './storeLayoutFixtures';
import { demoProducts } from './products';
import { departmentTypeMeta } from './storeLayoutMeta';

const demoBySku = new Map(demoProducts.map((product) => [product.sku, product]));
const demoByName = new Map(demoProducts.map((product) => [product.name, product]));

function categoryFor(store: StoreLayout, department: Department): string {
  if (store.type === 'clothing') return 'Clothing';
  if (store.type === 'electronics') return 'Electronics';
  switch (department.type) {
    case 'dairy':
      return 'Dairy';
    case 'bakery':
      return 'Bakery';
    case 'beverages':
      return 'Beverages';
    default:
      return 'Grocery';
  }
}

function supplierFor(store: StoreLayout, category: string): string {
  if (store.type === 'clothing') return 'Aurelle Textiles';
  if (store.type === 'electronics') return 'Volt Supply Co.';
  if (category === 'Dairy') return 'Amul Dairy Network';
  if (category === 'Bakery') return 'Britannia Bakery';
  if (category === 'Beverages') return 'Beverage Hub';
  return 'Green Valley Wholesale';
}

function priceFor(sku: string, name: string, category: string): number {
  const demo = demoBySku.get(sku) ?? demoByName.get(name);
  if (demo) return demo.unitPrice;
  if (category === 'Clothing') return 999;
  if (category === 'Electronics') return 4999;
  if (category === 'Beverages') return 99;
  return 149;
}

function barcodeFor(sku: string): string {
  const base = sku.replace(/[^A-Z0-9]/g, '').padEnd(9, '0').slice(0, 9);
  return `890${base}`;
}

function shelfFor(zone: FloorZone): string {
  return `${zoneTypeLabels(zone.type)} ${zone.shortLabel}`;
}

function aisleFor(zone: FloorZone): string {
  return zone.name;
}

function locationFor(
  store: StoreLayout,
  floor: Floor,
  department: Department,
  zone: FloorZone,
  index: number,
): ProductDiscoveryLocation {
  return {
    storeId: store.id,
    storeName: store.name,
    floorId: floor.id,
    floorName: floor.name,
    departmentId: department.id,
    departmentName: department.name,
    zoneId: zone.id,
    zoneName: zone.name,
    zoneType: zone.type,
    aisle: aisleFor(zone),
    shelf: shelfFor(zone),
    position: `Position ${index + 1} of ${zone.products.length} on ${zone.shortLabel}`,
  };
}

function zoneTypeLabels(type: FloorZone['type']): string {
  const labels: Record<FloorZone['type'], string> = {
    aisle: 'Aisle',
    rack: 'Rack',
    shelf: 'Shelf',
    counter: 'Counter',
    storage: 'Storage area',
  };
  return labels[type];
}

function expiryDateFor(category: string): string {
  const days: Record<string, number> = {
    Dairy: 7,
    Bakery: 5,
    Beverages: 30,
    Grocery: 180,
  };
  const offset = days[category] ?? 90;
  const date = new Date('2026-12-27T00:00:00');
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

function batchFor(product: {
  sku: string;
  quantity: number;
  category: string;
  stockHealth: (typeof demoProducts)[number]['stockHealth'];
}): ProductDiscoveryBatch {
  return {
    id: `${product.sku}-batch-1`,
    batchNumber: `B-${product.sku.replace(/[^A-Z0-9]/g, '')}-01`,
    quantity: product.quantity,
    expiryDate: expiryDateFor(product.category),
    riskStatus: product.stockHealth,
  };
}

const tshirtColors = [
  { color: 'Black', hex: '#111827' },
  { color: 'White', hex: '#e5e7eb' },
  { color: 'Navy Blue', hex: '#1e3a8a' },
  { color: 'Olive Green', hex: '#4d5a2c' },
  { color: 'Maroon', hex: '#7f1d1d' },
];

const tshirtSizes = ['S', 'M', 'L', 'XL', 'XXL'];

function tshirtVariants(location: ProductDiscoveryLocation): ProductDiscoveryVariant[] {
  return tshirtColors.map((item, colorIndex) => ({
    id: `cotton-tshirt-${item.color.toLowerCase().replace(/\s+/g, '-')}`,
    color: item.color,
    colorHex: item.hex,
    imageSeed: `Classic Cotton T-shirt ${item.color}`,
    sizes: tshirtSizes.map((size, sizeIndex) => ({
      size,
      stock: Math.max(0, 18 - colorIndex * 2 - sizeIndex + (size === 'M' ? 6 : 0)),
      location,
    })),
    location,
  }));
}

// Build one discovery record per sampled product. The first location wins when a
// SKU appears in more than one place.
const productsBySku = new Map<string, DiscoveryProduct>();

for (const store of DEMO_STORES) {
  for (const floor of store.floors) {
    for (const zone of floor.zones) {
      const department = floor.departments.find((item) => item.id === zone.departmentId);
      if (!department) continue;

      zone.products.forEach((zoneProduct, index) => {
        if (productsBySku.has(zoneProduct.sku)) return;

        const category = categoryFor(store, department);
        const kind = store.type === 'clothing' ? 'clothing' : 'grocery';
        const location = locationFor(store, floor, department, zone, index);
        const isTshirt = zoneProduct.sku === 'CLO-5000';

        const product: DiscoveryProduct = {
          id: zoneProduct.sku,
          name: zoneProduct.name,
          sku: zoneProduct.sku,
          barcode: barcodeFor(zoneProduct.sku),
          category,
          kind,
          imageSeed: zoneProduct.name,
          quantity: zoneProduct.stock,
          stockHealth: zoneProduct.status,
          sellingPrice: priceFor(zoneProduct.sku, zoneProduct.name, category),
          supplier: supplierFor(store, category),
          location,
          description: `${departmentTypeMeta[department.type].label} item in ${store.name}.`,
        };

        if (kind === 'grocery' && store.type === 'supermarket') {
          product.batches = [
          batchFor({
            sku: zoneProduct.sku,
            quantity: zoneProduct.stock,
            category,
            stockHealth: zoneProduct.status,
          }),
        ];
        }

        if (isTshirt) {
          product.name = 'Classic Cotton T-shirt';
          product.category = 'Clothing';
          product.kind = 'clothing';
          product.imageSeed = 'Classic Cotton T-shirt Black';
          product.variants = tshirtVariants(location);
          product.quantity = tshirtVariants(location).reduce(
            (total, variant) => total + variant.sizes.reduce((sum, size) => sum + size.stock, 0),
            0,
          );
        }

        productsBySku.set(zoneProduct.sku, product);
      });
    }
  }
}

// Add the dedicated clothing demonstration product even if it is not sampled in
// a zone. It is placed on the men's wear rack in Aurelle Apparel.
const tshirtLocation: ProductDiscoveryLocation = {
  storeId: 'aurelle-apparel',
  storeName: 'Aurelle Apparel',
  floorId: 'aa-first',
  floorName: 'First Floor',
  departmentId: 'aa-menswear',
  departmentName: "Men's Wear",
  zoneId: 'aa-mens-r1',
  zoneName: "Rack M1 · Shirts",
  zoneType: 'rack',
  aisle: "Rack M1 · Shirts",
  shelf: 'Rack M1',
  position: 'Position 3 of 3 on M1',
};

if (!productsBySku.has('CLO-5000')) {
  const variants = tshirtVariants(tshirtLocation);
  productsBySku.set('CLO-5000', {
    id: 'CLO-5000',
    name: 'Classic Cotton T-shirt',
    sku: 'CLO-5000',
    barcode: barcodeFor('CLO-5000'),
    category: 'Clothing',
    kind: 'clothing',
    imageSeed: 'Classic Cotton T-shirt Black',
    quantity: variants.reduce(
      (total, variant) => total + variant.sizes.reduce((sum, size) => sum + size.stock, 0),
      0,
    ),
    stockHealth: 'healthy',
    sellingPrice: 799,
    supplier: 'Aurelle Textiles',
    location: tshirtLocation,
    variants,
    description: "Men's wear item in Aurelle Apparel.",
  });
}

export const DISCOVERY_PRODUCTS: DiscoveryProduct[] = [...productsBySku.values()].sort((a, b) =>
  a.name.localeCompare(b.name),
);

export function findDiscoveryProduct(id: string | null | undefined): DiscoveryProduct | undefined {
  if (!id) return undefined;
  return DISCOVERY_PRODUCTS.find((product) => product.id === id);
}

export function findFloorForProduct(product: DiscoveryProduct | undefined) {
  if (!product) return undefined;
  for (const store of DEMO_STORES) {
    const floor = store.floors.find((item) => item.id === product.location.floorId);
    if (floor) return { store, floor };
  }
  return undefined;
}

export function remainingShelfLifeDays(expiryDate: string): number {
  const today = new Date('2026-12-27T00:00:00');
  const expiry = new Date(`${expiryDate}T00:00:00`);
  return Math.ceil((expiry.getTime() - today.getTime()) / 86_400_000);
}