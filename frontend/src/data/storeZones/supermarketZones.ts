import { p, z, type ZoneDef } from './shared';

/** Green Valley Market — supermarket aisles, counters and storage bays. */
export const supermarketZones: Record<string, ZoneDef[]> = {
  'gv-ground': [
    // Produce & Greens
    z('gv-produce-p1', 'gv-produce', 'Aisle P1 · Fruits', 'P1', 'aisle', [
      p('FRU-1001', 'Bananas (dozen)', 140, 'healthy'),
      p('FRU-1004', 'Royal Gala Apples 1kg', 56, 'healthy'),
    ]),
    z('gv-produce-p2', 'gv-produce', 'Aisle P2 · Vegetables', 'P2', 'aisle', [
      p('VEG-2001', 'Onions 1kg', 180, 'healthy'),
      p('VEG-2006', 'Tomatoes 500g', 38, 'at-risk'),
    ]),
    // Dairy & Chilled
    z('gv-dairy-d1', 'gv-dairy', 'Aisle D1 · Milk & Curd', 'D1', 'aisle', [
      p('DAI-1001', 'Amul Gold Full Cream Milk 500ml', 86, 'healthy'),
      p('DAI-1002', 'Amul Taaza Toned Milk 1L', 24, 'low'),
    ]),
    z('gv-dairy-d2', 'gv-dairy', 'Aisle D2 · Cheese & Butter', 'D2', 'aisle', [
      p('DAI-1010', 'Amul Butter 100g', 40, 'healthy'),
      p('DAI-1021', 'Britannia Cheese Slices 200g', 44, 'healthy'),
    ]),
    // Bakery
    z('gv-bakery-b1', 'gv-bakery', 'Aisle B1 · Breads & Buns', 'B1', 'aisle', [
      p('BAK-2001', 'Britannia Brown Bread 400g', 18, 'low'),
      p('BAK-2004', 'Modern Pav Buns 6pc', 26, 'healthy'),
    ]),
    z('gv-bakery-b2', 'gv-bakery', 'Aisle B2 · Cakes & Sweets', 'B2', 'aisle', [
      p('BAK-2010', 'Fresh Cream Pastry', 12, 'at-risk'),
      p('BAK-2015', 'Plum Cake 250g', 20, 'healthy'),
    ]),
    // Checkout & Convenience
    z('gv-checkout-c1', 'gv-checkout', 'Billing Counter 1', 'C1', 'counter', [
      p('CHK-3001', 'Reusable Carry Bag', 260, 'healthy'),
      p('CHK-3002', 'Gift Card ₹500', 35, 'healthy'),
    ]),
    z('gv-checkout-c2', 'gv-checkout', 'Billing Counter 2', 'C2', 'counter', [
      p('CHK-3005', 'Mint Candies Jar', 90, 'healthy'),
      p('CHK-3006', 'Phone Charging Cable', 22, 'at-risk'),
    ]),
    z('gv-checkout-s1', 'gv-checkout', 'Convenience Shelves', 'S1', 'shelf', [
      p('CNV-3101', 'AA Batteries 4pc', 48, 'healthy'),
      p('CNV-3104', 'Travel Tissue Pack', 70, 'healthy'),
    ]),
  ],

  'gv-mezzanine': [
    // Beverages
    z('gv-beverages-b1', 'gv-beverages', 'Aisle B1 · Soft Drinks', 'B1', 'aisle', [
      p('BEV-4008', 'Coca-Cola 750ml', 96, 'healthy'),
      p('BEV-4012', 'Sprite 750ml', 64, 'healthy'),
    ]),
    z('gv-beverages-b2', 'gv-beverages', 'Aisle B2 · Juices & Water', 'B2', 'aisle', [
      p('BEV-4003', 'Tropicana Orange Juice 1L', 12, 'critical'),
      p('BEV-4020', 'Bisleri Water 1L', 150, 'healthy'),
    ]),
    // Snacks & Confectionery
    z('gv-snacks-s1', 'gv-snacks', 'Aisle S1 · Chips & Namkeen', 'S1', 'aisle', [
      p('SNK-5001', "Lay's Classic Salted 52g", 84, 'healthy'),
      p('SNK-5007', "Haldiram's Aloo Bhujia 200g", 46, 'at-risk'),
    ]),
    z('gv-snacks-s2', 'gv-snacks', 'Aisle S2 · Biscuits & Chocolate', 'S2', 'aisle', [
      p('SNK-5011', 'Parle-G Biscuits 800g', 120, 'healthy'),
      p('SNK-5018', 'Dairy Milk Silk 60g', 28, 'low'),
    ]),
    // Household & Personal Care
    z('gv-household-h1', 'gv-household', 'Aisle H1 · Cleaning', 'H1', 'aisle', [
      p('HOM-6001', 'Surf Excel Easy Wash 1kg', 66, 'healthy'),
      p('HOM-6005', 'Vim Dishwash Bar 3pc', 90, 'healthy'),
    ]),
    z('gv-household-h2', 'gv-household', 'Aisle H2 · Personal Care', 'H2', 'aisle', [
      p('HOM-6010', 'Colgate Strong Teeth 200g', 58, 'healthy'),
      p('HOM-6014', 'Dove Shampoo 340ml', 32, 'healthy'),
    ]),
    // Staples & Grains
    z('gv-staples-st1', 'gv-staples', 'Aisle ST1 · Rice & Pulses', 'ST1', 'aisle', [
      p('STA-7001', 'India Gate Basmati Rice 5kg', 40, 'low'),
      p('STA-7004', 'Toor Dal 1kg', 52, 'healthy'),
    ]),
    z('gv-staples-st2', 'gv-staples', 'Aisle ST2 · Flour & Oils', 'ST2', 'aisle', [
      p('GRO-3002', 'Aashirvaad Whole Wheat Atta 5kg', 64, 'healthy'),
      p('GRO-3011', 'Fortune Sunflower Oil 1L', 48, 'healthy'),
    ]),
    z('gv-staples-st3', 'gv-staples', 'Aisle ST3 · Spices & Salt', 'ST3', 'aisle', [
      p('GRO-3007', 'Tata Salt 1kg', 120, 'healthy'),
      p('STA-7020', 'Everest Turmeric 200g', 36, 'at-risk'),
    ]),
    // Frozen Foods
    z('gv-frozen-f1', 'gv-frozen', 'Freezer 1 · Frozen Snacks', 'F1', 'shelf', [
      p('FRZ-8001', 'McCain French Fries 420g', 42, 'healthy'),
      p('FRZ-8004', 'Safal Green Peas 500g', 38, 'healthy'),
    ]),
    z('gv-frozen-f2', 'gv-frozen', 'Freezer 2 · Frozen Meals', 'F2', 'shelf', [
      p('FRZ-8010', 'ID Malabar Parota 400g', 30, 'healthy'),
      p('FRZ-8014', "Kwality Wall's Tub 700ml", 24, 'healthy'),
    ]),
  ],

  'gv-upper': [
    // Bulk Storage
    z('gv-bulk-bay1', 'gv-bulk-storage', 'Bulk Bay 1 · Staples', 'B1', 'storage', [
      p('BUL-9001', 'Rice Bags 25kg (lot)', 64, 'healthy'),
      p('BUL-9003', 'Atta Bags 10kg (lot)', 48, 'healthy'),
    ]),
    z('gv-bulk-bay2', 'gv-bulk-storage', 'Bulk Bay 2 · Beverages', 'B2', 'storage', [
      p('BUL-9010', 'Soft Drink Crates (lot)', 72, 'healthy'),
      p('BUL-9012', 'Water Cartons (lot)', 58, 'healthy'),
    ]),
    z('gv-bulk-bay3', 'gv-bulk-storage', 'Bulk Bay 3 · Home Care', 'B3', 'storage', [
      p('BUL-9020', 'Detergent Cartons (lot)', 46, 'healthy'),
      p('BUL-9024', 'Tissue Cases (lot)', 50, 'healthy'),
    ]),
    // Returns & Damages
    z('gv-returns-cage', 'gv-returns', 'Returns Cage', 'RC', 'storage', [
      p('RET-9101', 'Customer Returns (unchecked)', 22, 'critical'),
      p('RET-9104', 'Damaged Biscuit Packs', 14, 'critical'),
    ]),
    z('gv-returns-damages', 'gv-returns', 'Damages Bay', 'DB', 'storage', [
      p('RET-9110', 'Leaking Milk Cartons', 9, 'critical'),
      p('RET-9112', 'Broken Glass Jars', 6, 'low'),
    ]),
    // Packaged Reserves
    z('gv-reserves-a1', 'gv-reserves', 'Reserve Aisle 1', 'RA1', 'aisle', [
      p('RES-9201', 'Festive Gift Hampers', 70, 'at-risk'),
      p('RES-9204', 'Dry Fruit Boxes 500g', 44, 'healthy'),
    ]),
    z('gv-reserves-a2', 'gv-reserves', 'Reserve Aisle 2', 'RA2', 'aisle', [
      p('RES-9210', 'Cooking Oil Bulk Packs', 52, 'healthy'),
      p('RES-9213', 'Sugar 5kg Bags', 60, 'healthy'),
    ]),
    z('gv-reserves-shelf', 'gv-reserves', 'Overflow Shelves', 'OS', 'shelf', [
      p('RES-9220', 'Pickle & Sauce Jars', 34, 'healthy'),
      p('RES-9222', 'Instant Noodles Multipacks', 66, 'healthy'),
    ]),
    // Seasonal Overflow
    z('gv-overflow-bay', 'gv-overflow', 'Seasonal Bay', 'SB', 'storage', [
      p('SEA-9301', 'Puja Essentials Kit', 28, 'low'),
      p('SEA-9304', 'Holi Colour Packs', 18, 'low'),
    ]),
    z('gv-overflow-shelf', 'gv-overflow', 'Festive Shelves', 'FS', 'shelf', [
      p('SEA-9310', 'Rakhi Gift Sets', 20, 'low'),
      p('SEA-9312', 'Diwali Diya Packs', 26, 'healthy'),
    ]),
  ],
};
