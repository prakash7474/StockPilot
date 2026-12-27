import type { DepartmentType, StoreType, ZoneType } from '@/types';

/** Human-readable labels for each retail format. */
export const storeTypeLabels: Record<StoreType, string> = {
  supermarket: 'Supermarket',
  clothing: 'Clothing store',
  electronics: 'Electronics store',
};

/**
 * Presentation labels for department types.
 * `label` is used in lists and details; `mapLabel` is the short label drawn
 * on the isometric floor model where space is limited.
 */
export const departmentTypeMeta: Record<
  DepartmentType,
  { label: string; mapLabel: string }
> = {
  produce: { label: 'Fresh produce', mapLabel: 'Produce' },
  dairy: { label: 'Dairy & chilled', mapLabel: 'Dairy' },
  bakery: { label: 'Bakery', mapLabel: 'Bakery' },
  checkout: { label: 'Checkout & billing', mapLabel: 'Checkout' },
  beverages: { label: 'Beverages', mapLabel: 'Beverages' },
  snacks: { label: 'Snacks & confectionery', mapLabel: 'Snacks' },
  household: { label: 'Household & personal care', mapLabel: 'Home care' },
  staples: { label: 'Staples & grains', mapLabel: 'Staples' },
  frozen: { label: 'Frozen foods', mapLabel: 'Frozen' },
  storage: { label: 'Storage & reserve', mapLabel: 'Storage' },
  womenswear: { label: "Women's wear", mapLabel: "Women's" },
  ethnicwear: { label: 'Ethnic & festive wear', mapLabel: 'Ethnic' },
  accessories: { label: 'Accessories & bags', mapLabel: 'Accessories' },
  menswear: { label: "Men's wear", mapLabel: "Men's" },
  kidswear: { label: "Children's wear", mapLabel: 'Kids' },
  denim: { label: 'Denim & casuals', mapLabel: 'Denim' },
  footwear: { label: 'Footwear', mapLabel: 'Footwear' },
  stockroom: { label: 'Stockroom', mapLabel: 'Stockroom' },
  mobiles: { label: 'Mobile phones', mapLabel: 'Mobiles' },
  computing: { label: 'Computing', mapLabel: 'Computing' },
  gaming: { label: 'Gaming', mapLabel: 'Gaming' },
  television: { label: 'Televisions', mapLabel: 'Televisions' },
  audio: { label: 'Audio & speakers', mapLabel: 'Audio' },
  appliances: { label: 'Smart home & appliances', mapLabel: 'Smart home' },
  service: { label: 'Service & support', mapLabel: 'Service' },
};

/** Human-readable labels for the fixture kinds shown on the floor plan. */
export const zoneTypeLabels: Record<ZoneType, string> = {
  aisle: 'Aisle',
  rack: 'Rack',
  shelf: 'Shelf',
  counter: 'Counter',
  storage: 'Storage area',
};
