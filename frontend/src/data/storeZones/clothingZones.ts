import { p, z, type ZoneDef } from './shared';

/** Aurelle Apparel — clothing racks, shelves, billing counters and stock bays. */
export const clothingZones: Record<string, ZoneDef[]> = {
  'aa-ground': [
    // Women's Wear
    z('aa-womens-r1', 'aa-womenswear', 'Rack W1 · Kurtas & Tops', 'W1', 'rack', [
      p('CLO-5014', "Women's Floral Kurta Set", 22, 'at-risk'),
      p('CLO-5101', "Women's Cotton Top", 48, 'healthy'),
    ]),
    z('aa-womens-r2', 'aa-womenswear', 'Rack W2 · Sarees & Lehengas', 'W2', 'rack', [
      p('CLO-5110', 'Banarasi Silk Saree', 16, 'healthy'),
      p('CLO-5114', 'Georgette Lehenga Set', 14, 'healthy'),
    ]),
    // Ethnic & Festive
    z('aa-ethnic-r1', 'aa-ethnic', 'Rack E1 · Festive Wear', 'E1', 'rack', [
      p('CLO-5201', 'Embroidered Anarkali Set', 12, 'at-risk'),
      p('CLO-5204', 'Festive Sherwani Set', 8, 'at-risk'),
    ]),
    z('aa-ethnic-r2', 'aa-ethnic', 'Rack E2 · Ethnic Sets', 'E2', 'rack', [
      p('CLO-5210', 'Chikankari Kurta Set', 18, 'at-risk'),
      p('CLO-5214', 'Printed Palazzo Set', 24, 'healthy'),
    ]),
    // Accessories & Bags
    z('aa-accessories-shelf', 'aa-accessories', 'Accessories Shelf', 'AS', 'shelf', [
      p('CLO-5301', 'Embellished Clutch', 28, 'healthy'),
      p('CLO-5304', 'Kundan Earrings', 36, 'healthy'),
    ]),
    z('aa-accessories-rack', 'aa-accessories', 'Bag Rack', 'BR', 'rack', [
      p('CLO-5310', "Women's Tote Bag", 22, 'healthy'),
      p('CLO-5314', "Women's Sling Bag", 19, 'healthy'),
    ]),
    // Children's Wear
    z('aa-kids-r1', 'aa-kids', 'Rack K1 · T-Shirts & Tops', 'K1', 'rack', [
      p('CLO-5901', "Kids' Cotton T-Shirt", 32, 'healthy'),
      p('CLO-5904', "Kids' Polo T-Shirt", 24, 'at-risk'),
    ]),
    z('aa-kids-r2', 'aa-kids', 'Rack K2 · Bottoms & Sets', 'K2', 'rack', [
      p('CLO-5910', "Kids' Denim Shorts", 18, 'healthy'),
      p('CLO-5914', "Kids' Co-ord Set", 14, 'low'),
    ]),
    // Billing & Alterations
    z('aa-billing-counter', 'aa-billing', 'Billing Counter', 'BC', 'counter', [
      p('BIL-5401', 'Aurelle Gift Card ₹1000', 30, 'healthy'),
      p('BIL-5402', 'Fabric Care Kit', 24, 'healthy'),
    ]),
    z('aa-billing-alterations', 'aa-billing', 'Alterations Desk', 'AD', 'counter', [
      p('BIL-5410', 'Alteration Service Token', 50, 'healthy'),
      p('BIL-5412', 'Spare Buttons Kit', 18, 'at-risk'),
    ]),
  ],

  'aa-first': [
    // Men's Wear
    z('aa-mens-r1', 'aa-menswear', 'Rack M1 · Shirts', 'M1', 'rack', [
      p('CLO-5001', "Men's Linen Shirt - Sky Blue", 34, 'at-risk'),
      p('CLO-5504', "Men's Formal Shirt - White", 46, 'healthy'),
      p('CLO-5000', 'Classic Cotton T-shirt', 120, 'healthy'),
    ]),
    z('aa-mens-r2', 'aa-menswear', 'Rack M2 · Trousers & Suits', 'M2', 'rack', [
      p('CLO-5510', "Men's Chinos - Navy", 30, 'healthy'),
      p('CLO-5514', "Men's Blazer - Charcoal", 12, 'healthy'),
    ]),
    // Denim & Casuals
    z('aa-denim-r1', 'aa-denim', 'Rack D1 · Jeans', 'D1', 'rack', [
      p('CLO-5601', "Men's Slim Fit Jeans", 28, 'at-risk'),
      p('CLO-5604', "Women's High-Rise Jeans", 20, 'at-risk'),
    ]),
    z('aa-denim-r2', 'aa-denim', 'Rack D2 · Casuals', 'D2', 'rack', [
      p('CLO-5610', 'Unisex Cotton Hoodie - Charcoal', 41, 'healthy'),
      p('CLO-5614', "Kids' Printed T-Shirt Pack of 2", 9, 'critical'),
    ]),
    // Footwear
    z('aa-footwear-r1', 'aa-footwear', 'Shoe Rack 1 · Sneakers', 'F1', 'rack', [
      p('CLO-5701', "Men's Running Sneakers", 22, 'low'),
      p('CLO-5704', "Women's Canvas Shoes", 18, 'low'),
    ]),
    z('aa-footwear-r2', 'aa-footwear', 'Shoe Rack 2 · Sandals', 'F2', 'rack', [
      p('CLO-5710', "Women's Flat Sandals", 16, 'low'),
      p('CLO-5714', "Men's Leather Loafers", 14, 'healthy'),
    ]),
    // Stockroom
    z('aa-stock-bay1', 'aa-stockroom', 'Stock Bay 1 · Folded Apparel', 'S1', 'storage', [
      p('STK-5801', 'Folded Shirts (cartons)', 64, 'healthy'),
      p('STK-5804', 'Folded Denim (cartons)', 42, 'healthy'),
    ]),
    z('aa-stock-bay2', 'aa-stockroom', 'Stock Bay 2 · New Arrivals', 'S2', 'storage', [
      p('STK-5810', 'Winterwear Cartons', 36, 'healthy'),
      p('STK-5814', 'Footwear Cartons', 28, 'healthy'),
    ]),
  ],
};
