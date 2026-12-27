import type {
  BuilderDepartment,
  BuilderFloor,
  BuilderStoreType,
  LayoutElement,
  LayoutElementType,
  StoreConfiguration,
  StoreTemplate,
} from '@/types';
import { BUILDER_GRID } from '@/types';

export const builderStoreTypeLabels: Record<BuilderStoreType, string> = {
  supermarket: 'Supermarket',
  grocery: 'Grocery shop',
  clothing: 'Clothing store',
  electronics: 'Electronics shop',
  general: 'General retail shop',
};

export const layoutElementTypeLabels: Record<LayoutElementType, string> = {
  aisle: 'Aisle',
  section: 'Section',
  shelf: 'Shelf',
  rack: 'Rack',
  counter: 'Billing counter',
  storage: 'Storage area',
};

export const layoutElementDefaults: Record<
  LayoutElementType,
  { width: number; height: number; label: string }
> = {
  aisle: { width: 3, height: 1, label: 'Aisle' },
  section: { width: 2, height: 2, label: 'Section' },
  shelf: { width: 2, height: 1, label: 'Shelf' },
  rack: { width: 2, height: 1, label: 'Rack' },
  counter: { width: 2, height: 1, label: 'Billing counter' },
  storage: { width: 3, height: 2, label: 'Storage area' },
};

function stamp(): string {
  return new Date().toISOString();
}

function id(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createBlankConfiguration(): StoreConfiguration {
  return {
    id: id('store'),
    name: '',
    logoUrl: '',
    storeType: 'supermarket',
    address: '',
    branchName: '',
    branchDetails: '',
    floors: [],
    departments: [],
    layoutElements: [],
    productMappings: [],
    updatedAt: stamp(),
    savedAt: null,
  };
}

interface TemplateSeed {
  storeId: string;
  name: string;
  type: BuilderStoreType;
  address: string;
  branchName: string;
  branchDetails: string;
  floors: Array<{ name: string; description: string }>;
  departments: Array<{ name: string; floor: number; description: string; color: string }>;
  elements: Array<{
    type: LayoutElementType;
    name: string;
    floor: number;
    department: string;
    x: number;
    y: number;
    width?: number;
    height?: number;
  }>;
}

const TEMPLATE_SEEDS: TemplateSeed[] = [
  {
    storeId: 'supermarket',
    name: 'Green Valley Supermarket',
    type: 'supermarket',
    address: '12 Market Road, Indiranagar',
    branchName: 'Indiranagar flagship',
    branchDetails: 'Main store with fresh food and checkout counters.',
    floors: [
      { name: 'Ground Floor', description: 'Fresh food, dairy and billing.' },
      { name: 'Mezzanine', description: 'Packaged food and home care.' },
    ],
    departments: [
      { name: 'Produce & Greens', floor: 1, description: 'Fresh fruit and vegetables.', color: '#1f8a5b' },
      { name: 'Dairy & Chilled', floor: 1, description: 'Milk, curd, butter and cheese.', color: '#3b6f8f' },
      { name: 'Bakery', floor: 1, description: 'Breads, buns and cakes.', color: '#b87410' },
      { name: 'Checkout & Billing', floor: 1, description: 'Billing counters and carry bags.', color: '#1f6850' },
      { name: 'Beverages', floor: 2, description: 'Soft drinks, juices and water.', color: '#3b6f8f' },
      { name: 'Snacks', floor: 2, description: 'Chips, biscuits and chocolate.', color: '#b87410' },
    ],
    elements: [
      { type: 'aisle', name: 'Aisle P1 · Fruits', floor: 1, department: 'Produce & Greens', x: 1, y: 1, width: 4 },
      { type: 'shelf', name: 'Aisle P2 · Vegetables', floor: 1, department: 'Produce & Greens', x: 1, y: 3, width: 4 },
      { type: 'shelf', name: 'Milk & Curd Shelf', floor: 1, department: 'Dairy & Chilled', x: 7, y: 1, width: 4 },
      { type: 'rack', name: 'Bread Rack', floor: 1, department: 'Bakery', x: 7, y: 3, width: 3 },
      { type: 'counter', name: 'Billing Counter 1', floor: 1, department: 'Checkout & Billing', x: 2, y: 6, width: 3 },
      { type: 'storage', name: 'Reserve Storage', floor: 2, department: 'Beverages', x: 8, y: 1, width: 3, height: 2 },
      { type: 'aisle', name: 'Beverage Aisle', floor: 2, department: 'Beverages', x: 1, y: 1, width: 4 },
      { type: 'shelf', name: 'Snacks Shelf', floor: 2, department: 'Snacks', x: 1, y: 4, width: 4 },
    ],
  },
  {
    storeId: 'grocery',
    name: 'Daily Basket Grocery',
    type: 'grocery',
    address: '8 Lake View Street, HSR Layout',
    branchName: 'HSR neighbourhood store',
    branchDetails: 'Compact grocery shop for daily essentials.',
    floors: [{ name: 'Shop Floor', description: 'Daily essentials and billing.' }],
    departments: [
      { name: 'Staples & Grains', floor: 1, description: 'Rice, flour, pulses and oil.', color: '#1f8a5b' },
      { name: 'Dairy', floor: 1, description: 'Milk and chilled products.', color: '#3b6f8f' },
      { name: 'Billing Counter', floor: 1, description: 'Checkout and carry bags.', color: '#1f6850' },
    ],
    elements: [
      { type: 'aisle', name: 'Staples Aisle', floor: 1, department: 'Staples & Grains', x: 1, y: 1, width: 4 },
      { type: 'shelf', name: 'Rice & Flour Shelf', floor: 1, department: 'Staples & Grains', x: 1, y: 3, width: 4 },
      { type: 'rack', name: 'Dairy Rack', floor: 1, department: 'Dairy', x: 7, y: 1, width: 3 },
      { type: 'counter', name: 'Billing Counter', floor: 1, department: 'Billing Counter', x: 2, y: 6, width: 3 },
      { type: 'storage', name: 'Stock Storage', floor: 1, department: 'Staples & Grains', x: 8, y: 4, width: 3, height: 2 },
    ],
  },
  {
    storeId: 'clothing',
    name: 'Aurelle Apparel Studio',
    type: 'clothing',
    address: '22 Fashion Avenue, Koramangala',
    branchName: 'Koramangala studio',
    branchDetails: 'Apparel store with menswear, womenswear and accessories.',
    floors: [
      { name: 'Ground Floor', description: 'Womenswear, accessories and billing.' },
      { name: 'First Floor', description: 'Menswear, denim and footwear.' },
    ],
    departments: [
      { name: "Women's Wear", floor: 1, description: 'Kurtas, tops and sarees.', color: '#1f6850' },
      { name: 'Accessories & Bags', floor: 1, description: 'Clutches, earrings and bags.', color: '#3b6f8f' },
      { name: "Men's Wear", floor: 2, description: 'Shirts, trousers and suits.', color: '#1f6850' },
      { name: 'Denim & Casuals', floor: 2, description: 'Jeans, hoodies and T-shirts.', color: '#3b6f8f' },
    ],
    elements: [
      { type: 'rack', name: 'Rack W1 · Kurtas', floor: 1, department: "Women's Wear", x: 1, y: 1, width: 3 },
      { type: 'section', name: 'Festive Section', floor: 1, department: "Women's Wear", x: 1, y: 4, width: 3, height: 2 },
      { type: 'shelf', name: 'Accessories Shelf', floor: 1, department: 'Accessories & Bags', x: 7, y: 1, width: 3 },
      { type: 'counter', name: 'Billing Counter', floor: 1, department: "Women's Wear", x: 2, y: 6, width: 3 },
      { type: 'rack', name: 'Rack M1 · Shirts', floor: 2, department: "Men's Wear", x: 1, y: 1, width: 3 },
      { type: 'rack', name: 'Rack D1 · Jeans', floor: 2, department: 'Denim & Casuals', x: 6, y: 1, width: 3 },
      { type: 'section', name: 'Casuals Section', floor: 2, department: 'Denim & Casuals', x: 1, y: 4, width: 3, height: 2 },
      { type: 'storage', name: 'Stockroom', floor: 2, department: "Men's Wear", x: 8, y: 4, width: 3, height: 2 },
    ],
  },
  {
    storeId: 'electronics',
    name: 'Volt Electronics Hub',
    type: 'electronics',
    address: '45 Tech Park Road, MG Road',
    branchName: 'MG Road experience store',
    branchDetails: 'Electronics store with display counters and service desk.',
    floors: [
      { name: 'Ground Floor', description: 'Mobiles, accessories and service.' },
      { name: 'First Floor', description: 'Laptops, audio and gaming.' },
    ],
    departments: [
      { name: 'Mobile Phones', floor: 1, description: 'Smartphones and feature phones.', color: '#1f6850' },
      { name: 'Accessories', floor: 1, description: 'Cases, chargers and cables.', color: '#3b6f8f' },
      { name: 'Service Desk', floor: 1, description: 'Repairs and trade-in support.', color: '#b87410' },
      { name: 'Laptops & Computing', floor: 2, description: 'Laptops, printers and networking.', color: '#1f6850' },
      { name: 'Audio & Gaming', floor: 2, description: 'Headphones, speakers and consoles.', color: '#3b6f8f' },
    ],
    elements: [
      { type: 'counter', name: 'Mobile Display Counter', floor: 1, department: 'Mobile Phones', x: 1, y: 1, width: 4 },
      { type: 'rack', name: 'Accessory Rack', floor: 1, department: 'Accessories', x: 7, y: 1, width: 3 },
      { type: 'counter', name: 'Service Desk', floor: 1, department: 'Service Desk', x: 2, y: 6, width: 3 },
      { type: 'shelf', name: 'Laptop Display Shelf', floor: 2, department: 'Laptops & Computing', x: 1, y: 1, width: 4 },
      { type: 'section', name: 'Gaming Section', floor: 2, department: 'Audio & Gaming', x: 7, y: 1, width: 3, height: 2 },
      { type: 'storage', name: 'Reserve Stock Bay', floor: 2, department: 'Laptops & Computing', x: 8, y: 4, width: 3, height: 2 },
    ],
  },
  {
    storeId: 'general',
    name: 'Corner Stop General Store',
    type: 'general',
    address: '3 Station Road, Jayanagar',
    branchName: 'Jayanagar branch',
    branchDetails: 'General retail shop with household, stationery and snacks.',
    floors: [{ name: 'Main Floor', description: 'Household goods, stationery, snacks and billing.' }],
    departments: [
      { name: 'Household Goods', floor: 1, description: 'Cleaning and home care.', color: '#1f6850' },
      { name: 'Stationery', floor: 1, description: 'Books, pens and office supplies.', color: '#3b6f8f' },
      { name: 'Snacks & Drinks', floor: 1, description: 'Quick snacks and beverages.', color: '#b87410' },
      { name: 'Billing', floor: 1, description: 'Checkout counter.', color: '#1f6850' },
    ],
    elements: [
      { type: 'aisle', name: 'Household Aisle', floor: 1, department: 'Household Goods', x: 1, y: 1, width: 4 },
      { type: 'shelf', name: 'Stationery Shelf', floor: 1, department: 'Stationery', x: 7, y: 1, width: 3 },
      { type: 'rack', name: 'Snacks Rack', floor: 1, department: 'Snacks & Drinks', x: 1, y: 4, width: 3 },
      { type: 'counter', name: 'Billing Counter', floor: 1, department: 'Billing', x: 3, y: 6, width: 3 },
      { type: 'storage', name: 'Back Storage', floor: 1, department: 'Household Goods', x: 8, y: 4, width: 3, height: 2 },
    ],
  },
];

function buildTemplate(seed: TemplateSeed): StoreConfiguration {
  const floors: BuilderFloor[] = seed.floors.map((floor, index) => ({
    id: `${seed.storeId}-floor-${index + 1}`,
    name: floor.name,
    description: floor.description,
    number: index + 1,
  }));

  const departments: BuilderDepartment[] = seed.departments.map((department, index) => ({
    id: `${seed.storeId}-dept-${index + 1}`,
    name: department.name,
    floorId: floors[department.floor - 1]?.id ?? floors[0].id,
    description: department.description,
    color: department.color,
  }));

  const layoutElements: LayoutElement[] = seed.elements.map((element, index) => {
    const floor = floors[element.floor - 1] ?? floors[0];
    const department = departments.find((item) => item.name === element.department && item.floorId === floor.id);
    const defaults = layoutElementDefaults[element.type];
    return {
      id: `${seed.storeId}-element-${index + 1}`,
      type: element.type,
      name: element.name,
      floorId: floor.id,
      departmentId: department?.id ?? null,
      x: Math.min(element.x, BUILDER_GRID.columns - defaults.width),
      y: Math.min(element.y, BUILDER_GRID.rows - defaults.height),
      width: element.width ?? defaults.width,
      height: element.height ?? defaults.height,
    };
  });

  return {
    id: `template-${seed.storeId}`,
    name: seed.name,
    logoUrl: '',
    storeType: seed.type,
    address: seed.address,
    branchName: seed.branchName,
    branchDetails: seed.branchDetails,
    floors,
    departments,
    layoutElements,
    productMappings: [],
    updatedAt: stamp(),
    savedAt: null,
  };
}

export const STORE_TEMPLATES: StoreTemplate[] = [
  ...TEMPLATE_SEEDS.map<StoreTemplate>((seed) => ({
    id: seed.type,
    label: builderStoreTypeLabels[seed.type],
    description: `Sample ${builderStoreTypeLabels[seed.type].toLowerCase()} layout`,
    create: () => buildTemplate(seed),
  })),
  {
    id: 'blank',
    label: 'Blank store',
    description: 'Start with no floors or departments',
    create: createBlankConfiguration,
  },
];

export function findStoreTemplate(templateId: string): StoreTemplate | undefined {
  return STORE_TEMPLATES.find((template) => template.id === templateId);
}