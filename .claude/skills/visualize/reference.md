# Mermaid reference & error checklist

Load this before writing any non-trivial diagram. Mermaid fails silently on
small syntax errors, so the checklist at the bottom matters as much as the
syntax.

## flowchart — components & connections

```mermaid
flowchart LR
    user([User]) -->|HTTP| api[API Gateway]
    api --> auth{Authenticated?}
    auth -->|yes| svc[Order Service]
    auth -->|no| reject[401]
    svc --> db[(Postgres)]
    svc --> cache[(Redis)]

    subgraph Backend
        api
        auth
        svc
    end
```

- Directions: `TB` (top-bottom), `LR` (left-right), `BT`, `RL`.
- Node shapes: `[rect]`, `(round)`, `([stadium])`, `[(database)]`,
  `{diamond/decision}`, `{{hexagon}}`, `>flag]`, `((circle))`.
- Edges: `-->` arrow, `---` line, `-.->` dotted, `==>` thick,
  `-->|label|` or `-- label -->` labeled.
- Group with `subgraph Name ... end`. Give a node an id once, reuse the id.

## sequenceDiagram — interaction over time

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant API
    participant DB
    U->>API: POST /login
    API->>DB: SELECT user
    DB-->>API: row
    alt valid password
        API-->>U: 200 + token
    else invalid
        API-->>U: 401
    end
    Note over API,DB: token cached 15m
```

- `->>` solid call, `-->>` dashed return, `-x` lost message.
- Blocks: `alt/else/end`, `opt/end`, `loop/end`, `par/and/end`.
- Declare participants/actors up front to control left-to-right order.

## stateDiagram-v2 — lifecycle

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Paid: payment ok
    Pending --> Cancelled: timeout
    Paid --> Shipped
    Shipped --> Delivered
    Delivered --> [*]
```

- `[*]` is the start/end pseudostate. Transition labels after `:`.
- Nest with `state Name { ... }`.

## erDiagram — database schema

```mermaid
erDiagram
    USERS ||--o{ ORDERS : places
    ORDERS ||--|{ LINE_ITEMS : contains
    PRODUCTS ||--o{ LINE_ITEMS : "appears in"
    USERS {
        uuid id PK
        string email
        timestamp created_at
    }
    ORDERS {
        uuid id PK
        uuid user_id FK
        numeric total
    }
```

- Cardinality (left char = "one" side): `||` exactly one, `o{` zero-or-many,
  `|{` one-or-many, `o|` zero-or-one. Pattern: `LEFT CARD--CARD RIGHT : label`.
- Use real table/column names from schema, models, or migrations.

## gantt / pie / gitGraph

```mermaid
gantt
    title Roadmap
    dateFormat YYYY-MM-DD
    section Phase 1
    Design   :a1, 2026-01-01, 14d
    Build    :after a1, 21d
```

```mermaid
pie title Spend by category
    "Rent" : 45
    "Food" : 25
    "Other" : 30
```

## Common-error checklist — verify every diagram against this

1. **First line declares the type** (`flowchart LR`, `sequenceDiagram`, …) with
   nothing before it inside the fence.
2. **Reserved word as a node id**: `end`, `class`, `state` etc. break parsing.
   Capitalize or quote: `End`, or `e1[end]`.
3. **Special chars in labels** (`()`, `:`, `,`, `-`, `/`, `#`, `<`, `>`):
   wrap the label in double quotes — `api["GET /v1/users"]`.
4. **Edge text with spaces**: use `-->|"two words"|` or `-- two words -->`.
5. **Consistent ids**: define a node's text once; afterwards reference the bare
   id. Re-declaring text can create duplicate ghost nodes.
6. **Sequence participants** with spaces or symbols need an alias:
   `participant DB as "Primary DB"`.
7. **No trailing semicolons needed**; don't mix `;` and newlines randomly.
8. **Comments** are `%% like this` on their own line, never inline after code.
9. **Subgraph ids** can't contain spaces unless quoted: `subgraph "My Group"`.
10. **Keep it under ~12 nodes per view** — split or use subgraphs instead.

When `mmdc` is installed, `scripts/render.sh file.mmd` is the ground truth:
if it renders, the syntax is valid.
