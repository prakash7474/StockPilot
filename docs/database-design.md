# StockPilot Database Design

## Entity Relationship Diagram (Mermaid)

```mermaid
erDiagram
    users {
        int id PK
        string email UK "unique"
        string username UK "unique"
        string full_name
        bool is_active
        bool is_superuser
        datetime created_at
        datetime updated_at
    }

    stores {
        int id PK
        string name
        string code UK "unique"
        text address
        string phone
        bool is_active
        int owner_id FK
        datetime created_at
    }

    categories {
        int id PK
        string name
        text description
        int store_id FK
        bool is_active
        datetime created_at
    }

    products {
        int id PK
        string sku UK "unique"
        string name
        text description
        int category_id FK
        int store_id FK
        bool is_active
        bool track_inventory
        datetime created_at
    }

    product_batches {
        int id PK
        int product_id FK
        string batch_number
        int quantity
        date manufacture_date
        date expiry_date
        numeric cost_price
        string status
        datetime created_at
    }

    suppliers {
        int id PK
        string name
        string contact_name
        string email
        string phone
        text address
        bool is_active
        datetime created_at
    }

    stock_movements {
        int id PK
        int batch_id FK
        int product_id FK
        int store_id FK
        string movement_type
        int quantity
        string reference_type
        int reference_id
        text notes
        datetime created_at
    }

    sales {
        int id PK
        int store_id FK
        int cashier_id FK
        numeric subtotal
        numeric tax
        numeric total
        string payment_method
        string status
        text notes
        datetime created_at
    }

    sale_items {
        int id PK
        int sale_id FK
        int product_id FK
        int batch_id FK
        int quantity
        numeric unit_price
        numeric discount_amount
        numeric total_price
    }

    payments {
        int id PK
        int sale_id FK
        numeric amount
        string payment_method
        string transaction_id UK
        string status
        datetime created_at
    }

    discounts {
        int id PK
        string code UK "unique"
        string name
        text description
        numeric percentage
        int minimum_quantity
        int maximum_quantity
        date start_date
        date end_date
        bool is_active
        datetime created_at
    }

    risk_assessments {
        int id PK
        int product_id FK
        int store_id FK
        datetime assessment_date
        numeric expiry_risk_score "0-100"
        numeric slow_moving_score "0-100"
        numeric overstock_risk "0-100"
        numeric overall_risk_score "0-100"
        string recommended_action
        numeric discount_percentage
        string status
        text notes
    }
```