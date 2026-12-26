import { p, z, type ZoneDef } from './shared';

/** Volt Electronics — display counters, shelves, racks, service desks and stock bays. */
export const electronicsZones: Record<string, ZoneDef[]> = {
  've-ground': [
    // Mobile Phones
    z('ve-mobiles-dc1', 've-mobiles', 'Display Counter 1 · Flagship Phones', 'D1', 'counter', [
      p('ELE-6001', 'Volt X5 5G 128GB', 18, 'healthy'),
      p('ELE-6004', 'Volt X5 Pro 256GB', 10, 'healthy'),
    ]),
    z('ve-mobiles-dc2', 've-mobiles', 'Display Counter 2 · Budget Phones', 'D2', 'counter', [
      p('ELE-6010', 'Volt Lite 5G 64GB', 24, 'healthy'),
      p('ELE-6014', 'Volt Neo 4G 32GB', 16, 'healthy'),
    ]),
    // Mobile Accessories
    z('ve-accessories-r1', 've-accessories', 'Accessory Rack 1 · Cases & Covers', 'A1', 'rack', [
      p('ELE-6101', 'Silicone Phone Case', 64, 'healthy'),
      p('ELE-6104', 'Tempered Glass Protector', 38, 'at-risk'),
    ]),
    z('ve-accessories-r2', 've-accessories', 'Accessory Rack 2 · Chargers', 'A2', 'rack', [
      p('ELE-6110', '65W GaN Charger', 22, 'at-risk'),
      p('ELE-6114', 'Type-C Cable 1m', 58, 'healthy'),
    ]),
    z('ve-accessories-shelf', 've-accessories', 'Cable & Audio Bin', 'S1', 'shelf', [
      p('ELE-6120', 'Wireless Earbuds', 26, 'healthy'),
      p('ELE-6124', 'Power Bank 10000mAh', 14, 'at-risk'),
    ]),
    // Trade-in & Service
    z('ve-service-desk', 've-service', 'Service Desk', 'SD', 'counter', [
      p('ELE-6201', 'Screen Guard Service', 80, 'healthy'),
      p('ELE-6202', 'Device Diagnostics', 60, 'healthy'),
    ]),
    z('ve-service-tradein', 've-service', 'Trade-in Counter', 'TD', 'counter', [
      p('ELE-6210', 'Trade-in Intake Kiosk', 12, 'healthy'),
      p('ELE-6214', 'Refurbished Phones', 16, 'healthy'),
    ]),
    // Billing & Pickup
    z('ve-billing-counter', 've-billing', 'Billing Counter', 'BC', 'counter', [
      p('BIL-6301', 'Volt Gift Card ₹2000', 24, 'healthy'),
      p('BIL-6302', 'Extended Warranty Plan', 40, 'healthy'),
    ]),
    z('ve-billing-pickup', 've-billing', 'Pickup Shelf', 'PS', 'shelf', [
      p('ORD-6310', 'Online Order Pickups', 18, 'healthy'),
      p('ORD-6314', 'Repaired Device Pickups', 9, 'at-risk'),
    ]),
  ],

  've-first': [
    // Laptops & Desktops
    z('ve-laptops-dt1', 've-laptops', 'Display Table 1 · Thin & Light', 'L1', 'shelf', [
      p('ELE-6401', 'Volt Book Air 14', 12, 'healthy'),
      p('ELE-6404', 'Volt Book Pro 16', 8, 'healthy'),
    ]),
    z('ve-laptops-dt2', 've-laptops', 'Display Table 2 · Gaming Laptops', 'L2', 'shelf', [
      p('ELE-6410', 'Volt GameBook 15', 6, 'healthy'),
      p('ELE-6414', 'Volt Creator 16', 5, 'healthy'),
    ]),
    z('ve-laptops-cage', 've-laptops', 'Laptop Stock Cage', 'LS', 'storage', [
      p('ELE-6420', 'Sealed Laptop Boxes', 26, 'healthy'),
      p('ELE-6422', 'Demo Units', 7, 'healthy'),
    ]),
    // Printers & Supplies
    z('ve-printers-shelf', 've-printers', 'Printer Shelf', 'P1', 'shelf', [
      p('ELE-6501', 'Volt InkJet 2200', 9, 'low'),
      p('ELE-6504', 'Volt LaserJet M200', 6, 'low'),
    ]),
    z('ve-printers-rack', 've-printers', 'Ink & Supplies Rack', 'P2', 'rack', [
      p('ELE-6510', 'Ink Cartridge 3-pack', 14, 'low'),
      p('ELE-6514', 'A4 Paper Ream 500', 16, 'healthy'),
    ]),
    // Networking
    z('ve-networking-shelf', 've-networking', 'Networking Shelf', 'N1', 'shelf', [
      p('ELE-6601', 'Dual-Band Router AX1500', 22, 'healthy'),
      p('ELE-6604', 'Mesh Wi-Fi Pack (2)', 10, 'healthy'),
    ]),
    z('ve-networking-rack', 've-networking', 'Router Rack', 'N2', 'rack', [
      p('ELE-6610', 'Network Switch 8-Port', 18, 'healthy'),
      p('ELE-6614', 'LAN Cable 5m', 40, 'healthy'),
    ]),
    // Gaming
    z('ve-gaming-dt1', 've-gaming', 'Gaming Display 1 · Consoles', 'G1', 'shelf', [
      p('ELE-6701', 'Volt Station Console', 7, 'healthy'),
      p('ELE-6704', 'Handheld Console', 9, 'healthy'),
    ]),
    z('ve-gaming-dt2', 've-gaming', 'Gaming Display 2 · Accessories', 'G2', 'shelf', [
      p('ELE-6710', 'Wireless Controller', 26, 'healthy'),
      p('ELE-6714', 'Gaming Headset', 12, 'at-risk'),
    ]),
  ],

  've-second': [
    // Televisions
    z('ve-tv-wall', 've-televisions', 'TV Display Wall', 'TV1', 'shelf', [
      p('ELE-6801', 'Volt Vision 43-inch Smart TV', 8, 'at-risk'),
      p('ELE-6804', 'Volt Vision 55-inch 4K TV', 5, 'at-risk'),
    ]),
    z('ve-tv-stock', 've-televisions', 'TV Stock Bay', 'TV2', 'storage', [
      p('ELE-6810', 'Sealed TV Cartons 32-inch', 12, 'at-risk'),
      p('ELE-6814', 'Sealed TV Cartons 55-inch', 4, 'critical'),
    ]),
    // Audio & Speakers
    z('ve-audio-demo', 've-audio', 'Audio Demo Shelf', 'AU1', 'shelf', [
      p('ELE-6901', 'Volt Soundbar 2.1', 14, 'healthy'),
      p('ELE-6904', 'Party Speaker 40W', 9, 'healthy'),
    ]),
    z('ve-audio-rack', 've-audio', 'Headphone Rack', 'AU2', 'rack', [
      p('ELE-6910', 'Over-Ear Headphones', 18, 'healthy'),
      p('ELE-6914', 'True Wireless Earbuds', 22, 'healthy'),
    ]),
    // Smart Home & Appliances
    z('ve-smart-shelf', 've-smart-home', 'Smart Home Shelf', 'SH1', 'shelf', [
      p('ELE-6951', 'Smart Bulb 4-pack', 16, 'low'),
      p('ELE-6954', 'Smart Plug 2-pack', 9, 'low'),
    ]),
    z('ve-smart-rack', 've-smart-home', 'Appliance Rack', 'SH2', 'rack', [
      p('ELE-6960', 'Robot Vacuum', 4, 'low'),
      p('ELE-6964', 'Air Purifier', 5, 'healthy'),
    ]),
  ],

  've-third': [
    // Reserve Stock
    z('ve-reserve-bay1', 've-reserve', 'Reserve Bay 1 · Phones', 'R1', 'storage', [
      p('RSV-7001', 'Sealed Phone Stock (cartons)', 42, 'healthy'),
      p('RSV-7004', 'Display Stock Boxes', 28, 'healthy'),
    ]),
    z('ve-reserve-bay2', 've-reserve', 'Reserve Bay 2 · Computing', 'R2', 'storage', [
      p('RSV-7010', 'Laptop Cartons', 24, 'healthy'),
      p('RSV-7014', 'TV Cartons', 12, 'healthy'),
    ]),
    z('ve-reserve-bay3', 've-reserve', 'Reserve Bay 3 · Accessories', 'R3', 'storage', [
      p('RSV-7020', 'Accessory Cases', 36, 'healthy'),
      p('RSV-7024', 'Cable Spools', 30, 'healthy'),
    ]),
    // Open-Box & Returns
    z('ve-returns-shelf', 've-returns', 'Open-Box Shelf', 'OB', 'shelf', [
      p('RET-7101', 'Open-Box Phones', 6, 'critical'),
      p('RET-7104', 'Open-Box Laptops', 3, 'critical'),
    ]),
    z('ve-returns-cage', 've-returns', 'Returns Cage', 'RC', 'storage', [
      p('RET-7110', 'Unchecked Returns', 10, 'critical'),
      p('RET-7114', 'Damaged Units', 4, 'critical'),
    ]),
    // Dispatch Bay
    z('ve-dispatch-desk', 've-dispatch', 'Dispatch Desk', 'DD', 'counter', [
      p('DSP-7201', 'Online Orders Ready', 16, 'healthy'),
      p('DSP-7202', 'Courier Handover Tokens', 20, 'healthy'),
    ]),
    z('ve-dispatch-packing', 've-dispatch', 'Packing Station', 'PS', 'shelf', [
      p('DSP-7210', 'Packing Cartons', 50, 'healthy'),
      p('DSP-7214', 'Bubble Wrap Rolls', 18, 'at-risk'),
    ]),
  ],
};
