import type { Floor, FloorGrid, StoreLayout } from '@/types';
import { buildFloorZones } from './storeZones';

/** Shared footprint for every floor in the demonstration fixtures. */
const STANDARD_GRID: FloorGrid = { columns: 10, rows: 5 };

function grid(): FloorGrid {
  return { ...STANDARD_GRID };
}

/**
 * Centrally managed demonstration stores.
 * Each store has a different retail format and a different number of floors,
 * so the Store Overview can be checked against several configurations.
 */
type StoreSeed = Omit<StoreLayout, 'floors'> & { floors: Array<Omit<Floor, 'zones'>> };

const STORE_SEEDS: StoreSeed[] = [
  {
    id: 'green-valley-market',
    name: 'Green Valley Market',
    type: 'supermarket',
    location: 'Indiranagar, Bengaluru',
    floors: [
      {
        id: 'gv-ground',
        name: 'Ground Floor',
        number: 1,
        purpose: 'Everyday essentials, fresh food and billing.',
        grid: grid(),
        departments: [
          {
            id: 'gv-produce',
            name: 'Produce & Greens',
            type: 'produce',
            productCount: 420,
            inventoryHealth: 'healthy',
            inventoryValue: 185000,
            placement: { x: 0, y: 0, width: 4, depth: 2 },
          },
          {
            id: 'gv-dairy',
            name: 'Dairy & Chilled',
            type: 'dairy',
            productCount: 310,
            inventoryHealth: 'healthy',
            inventoryValue: 162000,
            placement: { x: 5, y: 0, width: 5, depth: 2 },
          },
          {
            id: 'gv-bakery',
            name: 'Bakery',
            type: 'bakery',
            productCount: 140,
            inventoryHealth: 'at-risk',
            inventoryValue: 54000,
            placement: { x: 0, y: 3, width: 3, depth: 2 },
          },
          {
            id: 'gv-checkout',
            name: 'Checkout & Convenience',
            type: 'checkout',
            productCount: 220,
            inventoryHealth: 'healthy',
            inventoryValue: 88000,
            placement: { x: 4, y: 3, width: 6, depth: 2 },
          },
        ],
      },
      {
        id: 'gv-mezzanine',
        name: 'Mezzanine',
        number: 2,
        purpose: 'Packaged foods, beverages and home care.',
        grid: grid(),
        departments: [
          {
            id: 'gv-beverages',
            name: 'Beverages',
            type: 'beverages',
            productCount: 380,
            inventoryHealth: 'healthy',
            inventoryValue: 210000,
            placement: { x: 0, y: 0, width: 3, depth: 2 },
          },
          {
            id: 'gv-snacks',
            name: 'Snacks & Confectionery',
            type: 'snacks',
            productCount: 460,
            inventoryHealth: 'at-risk',
            inventoryValue: 148000,
            placement: { x: 4, y: 0, width: 3, depth: 2 },
          },
          {
            id: 'gv-household',
            name: 'Household & Personal Care',
            type: 'household',
            productCount: 350,
            inventoryHealth: 'healthy',
            inventoryValue: 175000,
            placement: { x: 8, y: 0, width: 2, depth: 2 },
          },
          {
            id: 'gv-staples',
            name: 'Staples & Grains',
            type: 'staples',
            productCount: 520,
            inventoryHealth: 'low',
            inventoryValue: 196000,
            placement: { x: 0, y: 3, width: 5, depth: 2 },
          },
          {
            id: 'gv-frozen',
            name: 'Frozen Foods',
            type: 'frozen',
            productCount: 260,
            inventoryHealth: 'healthy',
            inventoryValue: 132000,
            placement: { x: 6, y: 3, width: 4, depth: 2 },
          },
        ],
      },
      {
        id: 'gv-upper',
        name: 'Upper Floor',
        number: 3,
        purpose: 'Bulk stock, backroom reserve and returns.',
        grid: grid(),
        departments: [
          {
            id: 'gv-bulk-storage',
            name: 'Bulk Storage',
            type: 'storage',
            productCount: 640,
            inventoryHealth: 'healthy',
            inventoryValue: 420000,
            placement: { x: 0, y: 0, width: 5, depth: 2 },
          },
          {
            id: 'gv-returns',
            name: 'Returns & Damages',
            type: 'storage',
            productCount: 85,
            inventoryHealth: 'critical',
            inventoryValue: 21000,
            placement: { x: 6, y: 0, width: 4, depth: 2 },
          },
          {
            id: 'gv-reserves',
            name: 'Packaged Reserves',
            type: 'staples',
            productCount: 480,
            inventoryHealth: 'at-risk',
            inventoryValue: 310000,
            placement: { x: 0, y: 3, width: 6, depth: 2 },
          },
          {
            id: 'gv-overflow',
            name: 'Seasonal Overflow',
            type: 'storage',
            productCount: 120,
            inventoryHealth: 'low',
            inventoryValue: 46000,
            placement: { x: 7, y: 3, width: 3, depth: 2 },
          },
        ],
      },
    ],
  },
  {
    id: 'aurelle-apparel',
    name: 'Aurelle Apparel',
    type: 'clothing',
    location: 'Koramangala, Bengaluru',
    floors: [
      {
        id: 'aa-ground',
        name: 'Ground Floor',
        number: 1,
        purpose: 'Womenswear, occasion wear and accessories.',
        grid: grid(),
        departments: [
          {
            id: 'aa-womenswear',
            name: "Women's Wear",
            type: 'womenswear',
            productCount: 640,
            inventoryHealth: 'healthy',
            inventoryValue: 780000,
            placement: { x: 0, y: 0, width: 4, depth: 2 },
          },
          {
            id: 'aa-ethnic',
            name: 'Ethnic & Festive',
            type: 'ethnicwear',
            productCount: 280,
            inventoryHealth: 'at-risk',
            inventoryValue: 410000,
            placement: { x: 5, y: 0, width: 3, depth: 2 },
          },
          {
            id: 'aa-accessories',
            name: 'Accessories & Bags',
            type: 'accessories',
            productCount: 190,
            inventoryHealth: 'healthy',
            inventoryValue: 165000,
            placement: { x: 8, y: 0, width: 2, depth: 2 },
          },
          {
            id: 'aa-kids',
            name: "Children's Wear",
            type: 'kidswear',
            productCount: 230,
            inventoryHealth: 'healthy',
            inventoryValue: 195000,
            placement: { x: 4, y: 3, width: 4, depth: 2 },
          },
          {
            id: 'aa-billing',
            name: 'Billing & Alterations',
            type: 'checkout',
            productCount: 40,
            inventoryHealth: 'healthy',
            inventoryValue: 18000,
            placement: { x: 0, y: 3, width: 3, depth: 2 },
          },
        ],
      },
      {
        id: 'aa-first',
        name: 'First Floor',
        number: 2,
        purpose: 'Menswear, denim and footwear.',
        grid: grid(),
        departments: [
          {
            id: 'aa-menswear',
            name: "Men's Wear",
            type: 'menswear',
            productCount: 520,
            inventoryHealth: 'healthy',
            inventoryValue: 620000,
            placement: { x: 0, y: 0, width: 4, depth: 2 },
          },
          {
            id: 'aa-denim',
            name: 'Denim & Casuals',
            type: 'denim',
            productCount: 300,
            inventoryHealth: 'at-risk',
            inventoryValue: 290000,
            placement: { x: 5, y: 0, width: 5, depth: 2 },
          },
          {
            id: 'aa-footwear',
            name: 'Footwear',
            type: 'footwear',
            productCount: 360,
            inventoryHealth: 'low',
            inventoryValue: 420000,
            placement: { x: 0, y: 3, width: 4, depth: 2 },
          },
          {
            id: 'aa-stockroom',
            name: 'Stockroom',
            type: 'stockroom',
            productCount: 410,
            inventoryHealth: 'healthy',
            inventoryValue: 460000,
            placement: { x: 5, y: 3, width: 5, depth: 2 },
          },
        ],
      },
    ],
  },
  {
    id: 'volt-electronics',
    name: 'Volt Electronics',
    type: 'electronics',
    location: 'MG Road, Bengaluru',
    floors: [
      {
        id: 've-ground',
        name: 'Ground Floor',
        number: 1,
        purpose: 'Mobiles, accessories and customer service.',
        grid: grid(),
        departments: [
          {
            id: 've-mobiles',
            name: 'Mobile Phones',
            type: 'mobiles',
            productCount: 210,
            inventoryHealth: 'healthy',
            inventoryValue: 1850000,
            placement: { x: 0, y: 0, width: 4, depth: 2 },
          },
          {
            id: 've-accessories',
            name: 'Mobile Accessories',
            type: 'accessories',
            productCount: 340,
            inventoryHealth: 'at-risk',
            inventoryValue: 280000,
            placement: { x: 5, y: 0, width: 5, depth: 2 },
          },
          {
            id: 've-service',
            name: 'Trade-in & Service',
            type: 'service',
            productCount: 60,
            inventoryHealth: 'healthy',
            inventoryValue: 95000,
            placement: { x: 0, y: 3, width: 4, depth: 2 },
          },
          {
            id: 've-billing',
            name: 'Billing & Pickup',
            type: 'checkout',
            productCount: 45,
            inventoryHealth: 'healthy',
            inventoryValue: 32000,
            placement: { x: 5, y: 3, width: 5, depth: 2 },
          },
        ],
      },
      {
        id: 've-first',
        name: 'First Floor',
        number: 2,
        purpose: 'Laptops, computing and gaming.',
        grid: grid(),
        departments: [
          {
            id: 've-laptops',
            name: 'Laptops & Desktops',
            type: 'computing',
            productCount: 160,
            inventoryHealth: 'healthy',
            inventoryValue: 2450000,
            placement: { x: 0, y: 0, width: 5, depth: 2 },
          },
          {
            id: 've-printers',
            name: 'Printers & Supplies',
            type: 'computing',
            productCount: 120,
            inventoryHealth: 'low',
            inventoryValue: 380000,
            placement: { x: 6, y: 0, width: 4, depth: 2 },
          },
          {
            id: 've-networking',
            name: 'Networking',
            type: 'computing',
            productCount: 90,
            inventoryHealth: 'healthy',
            inventoryValue: 310000,
            placement: { x: 0, y: 3, width: 4, depth: 2 },
          },
          {
            id: 've-gaming',
            name: 'Gaming',
            type: 'gaming',
            productCount: 140,
            inventoryHealth: 'healthy',
            inventoryValue: 680000,
            placement: { x: 5, y: 3, width: 5, depth: 2 },
          },
        ],
      },
      {
        id: 've-second',
        name: 'Second Floor',
        number: 3,
        purpose: 'Televisions, audio and smart home.',
        grid: grid(),
        departments: [
          {
            id: 've-televisions',
            name: 'Televisions',
            type: 'television',
            productCount: 85,
            inventoryHealth: 'at-risk',
            inventoryValue: 1250000,
            placement: { x: 0, y: 0, width: 4, depth: 2 },
          },
          {
            id: 've-audio',
            name: 'Audio & Speakers',
            type: 'audio',
            productCount: 130,
            inventoryHealth: 'healthy',
            inventoryValue: 720000,
            placement: { x: 5, y: 0, width: 5, depth: 2 },
          },
          {
            id: 've-smart-home',
            name: 'Smart Home & Appliances',
            type: 'appliances',
            productCount: 95,
            inventoryHealth: 'low',
            inventoryValue: 540000,
            placement: { x: 0, y: 3, width: 3, depth: 2 },
          },
        ],
      },
      {
        id: 've-third',
        name: 'Third Floor',
        number: 4,
        purpose: 'Reserve stock, returns and dispatch.',
        grid: grid(),
        departments: [
          {
            id: 've-reserve',
            name: 'Reserve Stock',
            type: 'stockroom',
            productCount: 380,
            inventoryHealth: 'healthy',
            inventoryValue: 2100000,
            placement: { x: 0, y: 0, width: 6, depth: 2 },
          },
          {
            id: 've-returns',
            name: 'Open-Box & Returns',
            type: 'stockroom',
            productCount: 55,
            inventoryHealth: 'critical',
            inventoryValue: 180000,
            placement: { x: 7, y: 0, width: 3, depth: 2 },
          },
          {
            id: 've-dispatch',
            name: 'Dispatch Bay',
            type: 'service',
            productCount: 25,
            inventoryHealth: 'healthy',
            inventoryValue: 65000,
            placement: { x: 0, y: 3, width: 4, depth: 2 },
          },
        ],
      },
    ],
  },
];

/**
 * Attach the placed aisles, racks, shelves, counters and storage areas to every
 * floor. Zone placements are computed from the department placements.
 */
export const DEMO_STORES: StoreLayout[] = STORE_SEEDS.map((store) => ({
  ...store,
  floors: store.floors.map((floor) => ({
    ...floor,
    zones: buildFloorZones(floor.id, floor.departments),
  })),
}));

export const DEFAULT_STORE_ID = DEMO_STORES[0].id;

/** Find a demonstration store by id. Returns undefined for unknown ids. */
export function findStoreById(storeId: string | null | undefined): StoreLayout | undefined {
  if (!storeId) return undefined;
  return DEMO_STORES.find((store) => store.id === storeId);
}
