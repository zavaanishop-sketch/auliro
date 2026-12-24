# Auliro — WooCommerce Core & Storefront Parity Matrix

- **WooCommerce Baseline Tag**: `11.4.1` (released December 2026)
- **Audit Date**: `2026-12-23`
- **Reference Sources**:
  - [WordPress Administration Screens](https://wordpress.org/documentation/article/administration-screens/)
  - [WooCommerce Documentation](https://woocommerce.com/documentation/woocommerce/)
  - [WooCommerce Settings](https://woocommerce.com/document/configuring-woocommerce-settings/)
  - [Managing Products](https://woocommerce.com/document/managing-products/)
  - [Variable Product](https://woocommerce.com/document/variable-product/)
  - [Managing Orders](https://woocommerce.com/document/managing-orders/)
  - [Refunds](https://woocommerce.com/document/woocommerce-refunds/)
  - [Coupon Management](https://woocommerce.com/document/coupon-management/)
  - [WooCommerce Analytics](https://woocommerce.com/document/woocommerce-analytics/)
  - [Webhooks](https://woocommerce.com/document/webhooks/)
  - [WooCommerce GitHub Releases](https://github.com/woocommerce/woocommerce/releases)

> **Reference Storefront Research Backlog**
> Live interactive browser inspection of `https://ghorerbazar.com/` and `https://zarashahjahan.com/` has **not** been executed in this CLI session. Design proposals below follow the brief's requirements directly and record storefront visual inspection as `Unverified` until a live browser audit is performed.

| ID | Source URL / Version | Classification | Expected Behavior | Route | Permission | Model / Service | Automated Test | Evidence | Status | Gap |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CAT-01 | WC 11.4.1 Managing Products | Core | Create/edit simple, variable, grouped, external, virtual, downloadable products | `/admin/products` | `products.manage` | `Product`, `CatalogService` | Pending | — | Planned | M1–M3 |
| CAT-02 | WC 11.4.1 Variable Product | Core | Attributes, term order, manual/generated variations, bulk edit, disabled combos | `/admin/products/{id}/edit` | `products.manage` | `Attribute`, `ProductVariant` | Pending | — | Planned | M2–M3 |
| CAT-03 | WC 11.4.1 Managing Products | Core | Nested categories, tags, brands, featured image, sortable gallery | `/admin/categories`, `/admin/brands` | `products.manage` | `Category`, `Brand`, `Media` | Pending | — | Planned | M2–M3 |
| CAT-04 | WC 11.4.1 Managing Products | Core | Product CSV import (dry-run, update by ID/SKU, no duplicates) & export | `/admin/products/import`, `/export` | `products.manage` | `ProductCsvService` | Pending | — | Planned | M3 |
| CAT-05 | WC 11.4.1 Managing Products | Core | Verified owner reviews, rating aggregation, moderation & spam | `/admin/reviews` | `reviews.moderate` | `Review` | Pending | — | Planned | M3 |
| CAT-06 | WC 11.4.1 Managing Products | Core | Downloadable file grants, expiry, download count, revoke/regenerate | `/account/downloads` | `customer` | `DownloadGrant` | Pending | — | Planned | M3 |
| INV-01 | WC 11.4.1 Settings/Products | Core | Parent or variant stock ownership, thresholds, backorders with notification | `/admin/inventory` | `inventory.manage` | `InventoryService` | Pending | — | Planned | M2–M3 |
| INV-02 | BD Custom | BD custom | Atomic stock reservations with expiry & row locks (prevent overselling) | Internal | Internal | `StockReservation`, `InventoryMovement` | Pending | — | Planned | M2 |
| PRC-01 | WC 11.4.1 Coupon Management | Core | Percentage, fixed cart, fixed product, free shipping, usage limits & rules | `/admin/coupons` | `marketing.manage` | `Coupon`, `PricingService` | Pending | — | Planned | M4 |
| PRC-02 | BD Custom | BD custom | Curated combos & quantity breaks with deterministic minor-unit allocation | `/admin/campaigns` | `marketing.manage` | `PricingService` | Pending | — | Planned | M4 |
| PRC-03 | WC 11.4.1 Settings/Tax | Core | Standard/reduced/zero/custom tax classes, priority, compound, rate CSV | `/admin/settings/tax` | `settings.manage` | `TaxRate`, `TaxService` | Pending | — | Planned | M4 |
| CHK-01 | WC 11.4.1 Cart/Checkout | Core | Server-persisted guest cart, login merge, separate Buy Now intent | `/cart`, `/checkout` | Public | `Cart`, `CartService` | Pending | — | Planned | M2 |
| CHK-02 | BD Custom | BD custom | One-page guest checkout, Bangladesh districts/areas, phone normalization, Bangla digits | `/checkout` | Public | `CheckoutService`, `PhoneHelper` | Pending | — | Planned | M2 |
| CHK-03 | WC 11.4.1 Checkout | Core | Tampered browser totals ignored; server recomputes & requires reconfirmation | `/checkout` | Public | `CheckoutService` | Pending | — | Planned | M2 |
| ORD-01 | WC 11.4.1 Managing Orders | Core | Order list filters, preview, bulk actions, print invoice, packing slip, export | `/admin/orders` | `orders.view` | `Order`, `OrderService` | Pending | — | Planned | M2–M5 |
| ORD-02 | WC 11.4.1 Managing Orders | Core | Manual order entry, notes (private/customer), audit timeline, core statuses | `/admin/orders/{id}` | `orders.manage` | `OrderNote`, `OrderEvent` | Pending | — | Planned | M2–M5 |
| ORD-03 | BD Custom | BD custom | Independent payment vs. fulfillment (COD unpaid until collected), courier & RTO | `/admin/couriers`, `/admin/reconciliation` | `orders.manage` | `Shipment`, `CodSettlement` | Pending | — | Planned | M5 |
| ORD-04 | WC 11.4.1 Refunds | Core | Full/partial refunds by qty/amount/tax/shipping, cap at paid, restock once | `/admin/orders/{id}/refund` | `orders.refund` | `RefundService` | Pending | — | Planned | M5 |
| PAY-01 | WC 11.4.1 Payments | Core | COD, Bank Transfer, Cheque, manual verification with unique ref | `/admin/settings/payments` | `settings.manage` | `Payment`, `PaymentService` | Pending | — | Planned | M2–M4 |
| PAY-02 | BD Custom | BD custom | bKash, Nagad, SSLCommerz Sandbox adapters (disabled in production) | `/payments/callback/{provider}` | Public signed | `PaymentProviderInterface` | Pending | — | Planned | M4 |
| SHP-01 | WC 11.4.1 Shipping | Core | Priority zones (Dhaka City / Suburbs / Outside), flat rate, free shipping, pickup | `/admin/settings/shipping` | `settings.manage` | `ShippingZone`, `ShippingService` | Pending | — | Planned | M2–M4 |
| SHP-02 | BD Custom | BD custom | Pathao, Steadfast, RedX adapter interfaces + manual CSV courier fallback | `/admin/couriers` | `warehouse.manage` | `CourierAdapterInterface` | Pending | — | Planned | M5 |
| SF-01 | Storefront Brief | BD custom | Quiet fashion editorial home: announcement, hero, categories, new arrivals, sections | `/` | Public | `HomeSection`, `StorefrontController` | Pending | — | Planned | M2–M3 |
| SF-02 | Storefront Brief | BD custom | Collection filtering (URL-backed), sorting, chips, search suggestions, pagination | `/collections/{slug}`, `/search` | Public | `CatalogQueryService` | Pending | — | Planned | M3 |
| SF-03 | Storefront Brief | BD custom | PDP gallery, variant URL/media, size guide (in/cm), sticky actions, quick view | `/products/{slug}` | Public | `Product` | Pending | — | Planned | M2–M3 |
| SF-04 | Storefront Brief | BD custom | Guest order tracking protected by order number + normalized phone / signed URL | `/track-order` | Public rate-limited | `OrderTrackingController` | Pending | — | Planned | M2 |
| ACC-01 | WC 11.4.1 My Account | Core | Dashboard, orders, reorder, addresses, wishlist, returns, downloads, profile | `/account` | `auth` | `AccountController` | Pending | — | Planned | M3 |
| ADM-01 | WP Admin Screens | WordPress UX | `#1D2327` 160px rail, 32px toolbar, `#F0F0F1` canvas, `#2271B1` actions, Help & Screen Options | `/admin` | `admin.access` | `AdminLayout` | Pending | — | Planned | M1–M2 |
| ADM-02 | WP Admin Screens | WordPress UX | Dashboard widgets, Posts, Pages, Comments, Media Library, Revisions, Trash | `/admin/posts`, `/admin/pages`, `/admin/media` | `content.manage` | `Post`, `Page`, `Media` | Pending | — | Planned | M3 |
| ADM-03 | WP Admin Screens | WordPress UX | Appearance: Themes, Customize, Menus, Homepage builder, Header, Footer | `/admin/appearance/*` | `appearance.manage` | `HomeSection`, `Menu`, `Setting` | Pending | — | Planned | M3 |
| ADM-04 | WC 11.4.1 Plugins | Platform-only | Native vetted Module Registry (no arbitrary PHP plugin uploads) | `/admin/plugins` | `settings.manage` | `ModuleRegistry` | Pending | — | Planned | M6 |
| RPT-01 | WC 11.4.1 Analytics | Core | Revenue, orders, products, variations, categories, coupons, taxes, stock, COD reconciliation | `/admin/analytics`, `/admin/reports` | `reports.view` | `ReportingService` | Pending | — | Planned | M6 |
| INT-01 | WC 11.4.1 Webhooks | Core | Versioned REST JSON API (`/api/v1`), revocable tokens, signed outgoing webhooks | `/admin/settings/advanced`, `/api/v1/*` | `integrations.manage` | `WebhookService`, `ApiToken` | Pending | — | Planned | M6 |
| SEC-01 | Security Gate | Core | 9 server-enforced roles, policies, audit trail, rate limits, privacy export/erase | `/admin/users`, `/admin/tools/*` | `users.manage` | `Role`, `AuditLog` | Pending | — | Planned | M1–M5 |
| EXT-01 | Optional Extensions | Optional extension | Subscriptions, bookings, memberships, gift cards, rewards, multi-currency, multi-vendor | Tracked separately | — | — | N/A | — | Deferred | Non-blocking |
| RES-01 | Reference Sites | Research | Desktop/mobile inspection of `ghorerbazar.com` and `zarashahjahan.com` | External | — | — | N/A | — | Unverified | Needs live browser |
