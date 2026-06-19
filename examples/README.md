# Examples

Real-world diagrams the `visualize` skill produces. Every block below renders
live on GitHub — this is exactly what you get back in chat, ready to paste into
your own docs.

## 1. Service architecture (`flowchart`)

> Prompt: *"map the architecture of this service"*

```mermaid
flowchart TB
    client([Web / Mobile]) -->|HTTPS| gw[API Gateway]
    gw --> authz{JWT valid?}
    authz -->|no| deny[401 Unauthorized]
    authz -->|yes| router[Router]
    router --> orders[Orders Service]
    router --> payments[Payments Service]
    router --> users[Users Service]
    orders --> pg[(PostgreSQL)]
    payments --> pg
    payments -->|webhook| psp{{Stripe}}
    users --> pg
    orders -.cache.-> redis[(Redis)]

    subgraph Core Services
        orders
        payments
        users
    end
```

## 2. Login flow (`sequenceDiagram`)

> Prompt: *"show how login works as a sequence diagram"*

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant API as Auth API
    participant DB as Users DB
    participant J as JWT Signer
    U->>API: POST /login {email, password}
    API->>DB: SELECT user WHERE email
    DB-->>API: user row (hash)
    alt password matches
        API->>J: sign(claims)
        J-->>API: access + refresh token
        API-->>U: 200 {tokens}
    else no match
        API-->>U: 401 Invalid credentials
    end
    Note over API,DB: failed attempts rate-limited
```

## 3. Order lifecycle (`stateDiagram-v2`)

> Prompt: *"what states can an order be in?"*

```mermaid
stateDiagram-v2
    [*] --> Cart
    Cart --> Pending: checkout
    Pending --> Paid: payment ok
    Pending --> Cancelled: timeout / user cancel
    Paid --> Fulfilled: items shipped
    Paid --> Refunded: refund issued
    Fulfilled --> Delivered
    Delivered --> [*]
    Cancelled --> [*]
    Refunded --> [*]
```

## 4. Database schema (`erDiagram`)

> Prompt: *"diagram the database schema"*

```mermaid
erDiagram
    USERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : "appears in"
    USERS ||--o{ PAYMENT_METHODS : owns
    USERS {
        uuid id PK
        string email UK
        string password_hash
        timestamp created_at
    }
    ORDERS {
        uuid id PK
        uuid user_id FK
        string status
        numeric total
        timestamp placed_at
    }
    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        int quantity
        numeric unit_price
    }
    PRODUCTS {
        uuid id PK
        string name
        numeric price
        int stock
    }
```

## 5. CI/CD pipeline (`flowchart`)

> Prompt: *"draw the deploy pipeline"*

```mermaid
flowchart LR
    push([git push]) --> ci[CI: lint + test]
    ci -->|pass| build[Build image]
    ci -->|fail| stop[Block merge]
    build --> scan[Security scan]
    scan --> stage[Deploy: staging]
    stage --> e2e{E2E green?}
    e2e -->|yes| prod[Deploy: production]
    e2e -->|no| stop
    prod --> notify([Notify team])
```
