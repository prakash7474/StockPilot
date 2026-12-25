# StockPilot Entity Details

## 1. users
- **Primary key**: `id`
- **Constraints**: email unique, username unique
- **Relationships**: 
  - One-to-many: stores (owner)
  - One-to-many: sales (cashier)

## 2. stores
- **Primary key**: `id`
- **Constraints**: code unique
- **Relationships**: 
  - Many-to-one: users (owner)
  - One-to-many: categories, products, sales, risk_assessments

## 3. categories
- **Primary key**: `id`
- **Relationships**: 
  - Many-to-one: stores
  - One-to-many: products

## 4. products
- **Primary key**: `id`
- **Constraints**: SKU unique
- **Relationships**: 
  - Many-to-one: category (optional)
  - Many-to-one: store
  - One-to-many: product_batches, sale_items, risk_assessments

## 5. product_batches
- **Primary key**: `id`
- **Relationships**: 
  - Many-to-one: product
  - One-to-many: stock_movements

## 6. suppliers
- **Primary key**: `id`
- **Relationships**: 
  - One-to-many: product_batches

## 7. stock_movements
- **Primary key**: `id`
- **Relationships**: 
  - Many-to-one: product, batch, store

## 8. sales
- **Primary key**: `id`
- **Relationships**: 
  - Many-to-one: store, cashier
  - One-to-many: sale_items, payments

## 9. sale_items
- **Primary key**: `id`
- **Relationships**: 
  - Many-to-one: sale, product, batch

## 10. payments
- **Primary key**: `id`
- **Constraints**: transaction_id unique when provided
- **Relationships**: 
  - Many-to-one: sale

## 11. discounts
- **Primary key**: `id`
- **Constraints**: code unique

## 12. risk_assessments
- **Primary key**: `id`
- **Relationships**: 
  - Many-to-one: product, store
- **Important**: expiry_risk_score, slow_moving_score, overstock_risk (0-100)