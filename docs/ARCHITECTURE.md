# Auliro — Architecture & Database Design

> Demo store name: **Auliro** (editable via Settings > General).  
> Target market: Bangladesh (BDT `৳`, `Asia/Dhaka` display timezone, UTC storage, English default + Bangla translations).  
> Baseline reference: WooCommerce Core **`11.4.1`** (released December 2026) — functional parity checklist, **not** binary/plugin compatibility with WordPress.

## 1. Stack & Runtime Decisions

| Layer | Choice | Notes |
| --- | --- | --- |
| Backend | Laravel PHP Monolith (PHP 8.3.37) | Modular namespaces under `app/Domains/*` |
| Database | MySQL 8+ (InnoDB, `utf8mb4_unicode_ci`) | SQLite in-memory/file supported for isolated fast tests when MySQL service is unavailable locally |
| Frontend | React 18/19 (JSX) + Inertia.js + Vite | Independent layouts for Storefront and Admin |
| Styling | Semantic HTML5 + CSS Custom Properties | Two contrasting design systems (editorial ivory vs. WP-style `#1D2327` / `#F0F0F1` / `#2271B1`) |
| SSR Fallback | Server-rendered Blade meta & initial catalog shell + React/Inertia hydration | Guarantees product title, price, canonical, and JSON-LD in initial HTML even without Node SSR daemon |
| Queue / Jobs | Laravel `database` queue by default | Redis optional via `.env` |
| Auth / RBAC | Laravel session auth + Policies + Gates | Roles: Administrator, Shop Manager, Product Editor, Order Agent, Warehouse, Finance, Support, Content Editor, Customer |
| Money | Integer minor units (`paisa`, 1 BDT = 100 paisa) + `currency` (`BDT`) | Formatted as `৳1,350` (omits `.00` when whole) or `৳1,350.50` when fractional |
| Time | Stored in UTC, rendered in `Asia/Dhaka` | Scheduled sales, banners, and reports convert consistently |

## 2. Domain Modules (`app/Domains/`)

1. **Catalog** — Products (simple, variable, grouped, external/affiliate, virtual, downloadable), SKUs/variants, categories (nested), brands, tags, attributes & terms, reviews, media library, CSV import/export.
2. **Inventory** — Parent vs. variant stock ownership, reservations with expiry, committed deductions, low/out-of-stock thresholds, backorders, immutable `inventory_movements` ledger.
3. **Pricing** — Regular/scheduled sale prices, coupons (percentage, fixed cart, fixed product, free shipping, usage limits), quantity breaks & curated combos, deterministic rounding & minor-unit allocation.
4. **Checkout** — Guest server-persisted carts, safe login merge, separate Buy Now intent, shipping zone calculation, tax rules, idempotent order creation.
5. **Orders** — Immutable order snapshots, line items, adjustments, order notes, audit events, fulfillment lifecycle (confirmation, packing, dispatched, delivered, failed delivery, RTO), returns, exchanges, refunds.
6. **Payments** — COD, bank transfer, cheque, and provider interface (bKash, Nagad, SSLCommerz local sandbox adapters labeled `Sandbox` and disabled in production). Manual verification with unique references.
7. **Shipping** — Zones matched in priority order, Dhaka city / surrounding / outside-Dhaka rules, flat rates, free shipping thresholds, local pickup, shipping classes, courier booking (manual + CSV + adapter interfaces for Pathao/Steadfast/RedX), COD settlement reconciliation.
8. **Customers** — Accounts, saved addresses, wishlist, downloads, order history, privacy export/erase requests.
9. **Content** — Posts, pages, comments, reusable homepage sections (reorderable, schedulable, hideable, previewable), menus, theme presets, announcements.
10. **Reporting** — Sales/revenue reconciliation (gross, returns, discounts, net, tax, shipping, total, AOV), COD receivables vs. collected cash vs. courier settlements, stock & coupon reports, background CSV export.
11. **Integrations** — Versioned JSON API (`/api/v1`), scoped revocable tokens, signed outgoing webhooks with retry & logs, module registry (Plugins > Installed Modules), settings store.

## 3. Core Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ USER_ROLES : has
    ROLES ||--o{ USER_ROLES : grants
    USERS ||--o{ ADDRESSES : owns
    USERS ||--o{ ORDERS : places
    USERS ||--o{ REVIEWS : writes
    USERS ||--o{ WISHLIST_ITEMS : saves

    CATEGORIES ||--o{ CATEGORIES : parent_of
    PRODUCTS ||--o{ PRODUCT_VARIANTS : has
    PRODUCTS }o--o{ CATEGORIES : categorized_in
    PRODUCTS }o--o{ TAGS : tagged_with
    BRANDS ||--o{ PRODUCTS : owns
    PRODUCTS ||--o{ PRODUCT_ATTRIBUTES : defines
    ATTRIBUTES ||--o{ ATTRIBUTE_TERMS : contains
    PRODUCT_VARIANTS ||--o{ VARIANT_ATTRIBUTE_VALUES : maps
    ATTRIBUTE_TERMS ||--o{ VARIANT_ATTRIBUTE_VALUES : selected_by
    PRODUCTS ||--o{ PRODUCT_MEDIA : gallery
    MEDIA ||--o{ PRODUCT_MEDIA : references
    PRODUCTS ||--o{ DOWNLOADABLE_FILES : attaches

    PRODUCT_VARIANTS ||--o{ INVENTORY_MOVEMENTS : logs
    PRODUCT_VARIANTS ||--o{ STOCK_RESERVATIONS : reserves

    CARTS ||--o{ CART_ITEMS : contains
    PRODUCT_VARIANTS ||--o{ CART_ITEMS : references

    ORDERS ||--o{ ORDER_ITEMS : snapshots
    ORDERS ||--o{ ORDER_ADJUSTMENTS : adjusts
    ORDERS ||--o{ ORDER_NOTES : annotates
    ORDERS ||--o{ ORDER_EVENTS : audits
    ORDERS ||--o{ PAYMENTS : records
    ORDERS ||--o{ REFUNDS : refunds
    ORDERS ||--o{ SHIPMENTS : ships
    ORDERS ||--o{ RETURNS : returns
    ORDERS ||--o{ COUPON_REDEMPTIONS : redeems
    COUPONS ||--o{ COUPON_REDEMPTIONS : tracks

    SHIPPING_ZONES ||--o{ SHIPPING_METHODS : defines
    PAGES ||--o{ CONTENT_REVISIONS : versions
    WEBHOOKS ||--o{ WEBHOOK_DELIVERIES : logs
```

## 4. Order, Payment & Fulfillment State Machines

Payment, Fulfillment, and Return states are tracked **independently** alongside the WooCommerce-compatible core order status so that a COD delivery can be `delivered` while financially `unpaid` until cash settlement is recorded.

```mermaid
stateDiagram-v2
    [*] --> checkout_draft
    checkout_draft --> pending_payment : Online payment initiated
    checkout_draft --> processing : COD placed / confirmed
    pending_payment --> on_hold : Bank transfer / Manual review
    pending_payment --> processing : Verified server-side payment
    pending_payment --> failed : Gateway failed / expired
    on_hold --> processing : Payment verified
    on_hold --> cancelled : Expired or operator cancel
    processing --> completed : Delivered & payment settled
    processing --> cancelled : Cancelled before dispatch
    processing --> refunded : Fully refunded
    completed --> refunded : Full post-delivery refund
    failed --> pending_payment : Retry payment
    cancelled --> [*]
    refunded --> [*]
```

**Fulfillment events (independent of core status):**
`unfulfilled` -> `confirmed` -> `packing` -> `dispatched` -> `delivered` | `failed_delivery` -> `return_to_origin`

**Payment states:**
`unpaid` -> `partial` -> `paid` -> `partially_refunded` | `refunded` (COD remains `unpaid` until courier/cash collection is recorded).

## 5. Pricing, Tax & Rounding Rules

1. **All amounts stored as integer minor units (`paisa`)** to eliminate floating-point drift.
2. **Line subtotal**: `unit_price_minor * quantity` using active scheduled sale price (checked against UTC now, displayed in `Asia/Dhaka`).
3. **Rule stacking order**:
   - Curated combo / quantity break discount (applied at line level if eligible)
   - Coupon discounts (`fixed_product`, `fixed_cart`, `percentage`), respecting `individual_use`, `exclude_sale_items`, min/max spend, product/category includes/excludes, email restrictions, global & per-customer usage limits.
   - Residual minor units allocated deterministically across eligible lines using largest-remainder method so `sum(line_discounts) === total_discount`.
4. **Prevent negative totals**: Discounts are capped at eligible merchandise subtotal.
5. **Shipping**: Zone matched in configured priority order (`Dhaka City`, `Dhaka Suburbs`, `Outside Dhaka`, fallback). Virtual-only orders skip shipping. Free shipping coupon or threshold applies only when eligible.
6. **Tax**: Standard, reduced, zero, and custom classes. Unverified Bangladesh VAT rules are disabled by default (0% tax) until configured by the merchant.
7. **Refunds**: Full/partial by line quantity, amount, tax, and shipping. Capped at remaining paid amount.
   - *Demo verification rule*: Two `৳1,000` items (`200000` paisa) + 10% eligible coupon (`-20000`) + `৳80` shipping (`8000`) + `0` tax = **`৳1,880` (`188000`)**. Returning one item refunds **`৳900` (`90000`)** when shipping is retained; remaining net merchandise is **`৳900` (`90000`)**.

## 6. Design Tokens

### Storefront (Quiet Fashion Editorial)
- `--sf-bg`: `#FAF8F4` (warm ivory)
- `--sf-surface`: `#FFFFFF` (paper)
- `--sf-ink`: `#211F1D`
- `--sf-muted`: `#635E58`
- `--sf-accent`: `#682838` (oxblood)
- `--sf-hairline`: `#E5DFD7`
- Fonts: serif display (`Georgia`, `Playfair Display` fallback stack) for English editorial headings, clean sans (`Inter`, system-ui) for controls/prices, `Noto Sans Bengali` stack for Bangla.
- Max width: `1440px` outside full-bleed hero; gutters `16px` mobile, `40–64px` desktop; `3:4` catalog cards, `2:3` PDP gallery.

### Admin (WordPress-style Operator Experience)
- `--adm-rail`: `#1D2327` (collapsible `160px` left rail, `32px` top toolbar)
- `--adm-canvas`: `#F0F0F1`
- `--adm-panel`: `#FFFFFF` with `#C3C4C7` borders
- `--adm-accent`: `#2271B1` (hover `#135E96`)
- `--adm-ink`: `#1D2327`, `--adm-muted`: `#50575E`
- Typography: compact `13–14px` system sans stack.

## 7. Security & Operational Controls

- **Roles & Permissions**: Server-enforced Laravel Policies (`Administrator`, `Shop Manager`, `Product Editor`, `Order Agent`, `Warehouse`, `Finance`, `Support`, `Content Editor`, `Customer`).
- **Concurrency & Idempotency**: DB transactions + row locking (`lockForUpdate()`) in ascending variant ID order + unique `idempotency_key` on checkout submissions, payments, and refunds. No DB locks held across HTTP calls.
- **Guest Tracking Protection**: Order number + normalized Bangladesh phone (`+8801XXXXXXXXX`) or signed URL token, rate-limited.
- **Data Safety**: No card numbers/PINs stored. No arbitrary executable plugin uploads. Production disables local Sandbox payment adapters.
- **Phone Normalization**: Converts Bangla digits (`০-৯`) to ASCII (`0-9`), strips spaces/dashes, normalizes `01XXXXXXXXX` / `8801XXXXXXXXX` / `+8801XXXXXXXXX` to `+8801XXXXXXXXX`.
