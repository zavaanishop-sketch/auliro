# Auliro — Bangladesh Fashion Commerce (Laravel + React + Inertia)

An original, mobile-first single-merchant fashion, kidswear, and accessories storefront for Bangladesh built on **Laravel 13**, **React (JSX)**, **Inertia.js v3**, **Vite**, and **MySQL 8+ / SQLite**. Features a quiet fashion editorial storefront paired with a classic WordPress/WooCommerce-style `/admin` operator console.

> **Demo Notice**: *Auliro* is an editable demo store name. Online payments (`bKash Sandbox`) are local test simulations only and disabled in production.

## Quick Start (Windows / PowerShell)

```powershell
# 1. Install PHP dependencies (if zip extension is disabled in php.ini)
php -d extension=zip C:\ProgramData\ComposerSetup\bin\composer.phar install

# 2. Install frontend dependencies & build assets
npm.cmd install
npm.cmd run build

# 3. Environment & database
Copy-Item .env.example .env
php artisan key:generate
# Configure MySQL 8 in .env (or keep DB_CONNECTION=sqlite for local quickstart)
php artisan migrate --seed

# 4. Create your own secure Administrator account
php artisan auliro:create-admin

# 5. Start local server
php artisan serve
```

Visit:
- **Storefront**: `http://127.0.0.1:8000`
- **Admin Panel**: `http://127.0.0.1:8000/admin`
- **Order Tracking**: `http://127.0.0.1:8000/track-order`

### Local Demo Accounts (Seeded in `local`/`testing` only)
- **Admin**: `admin@auliro.local` / `AdminPass!2026`
- **Order Agent**: `agent@auliro.local` / `AgentPass!2026` (cannot access settings or issue refunds)
- **Customer**: `nusrat@auliro.local` / `CustomerPass!2026`

## Automated Tests

```powershell
php vendor/bin/phpunit tests/Feature/CommerceAcceptanceTest.php
```

Verified acceptance coverage includes:
1. Storefront Home, Collection, Kidswear, and Variable PDP rendering.
2. Bangladesh phone normalization with Bangla digits (`০১৭১২-৩৪৫৬৭৮` → `+8801712345678`).
3. Exact pricing/coupon/shipping/refund reconciliation (`2 × ৳1,000 - 10% + ৳80 = ৳1,880`; partial refund `৳900`, duplicate order/refund idempotency, restock-once).
4. Last-SKU concurrency/oversell protection.
5. RBAC enforcement (`Order Agent` blocked from `/admin/settings` and refunds).
6. Customer order ownership isolation.
7. Separate `Buy Now` intent preserving main cart, district shipping recalculation (`৳80` Dhaka vs `৳140` Sylhet), and ignoring tampered client totals.

## Documentation
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Domain modules, Mermaid ERD, state machines, pricing & rounding rules, design tokens.
- [docs/PARITY.md](docs/PARITY.md) — WooCommerce `11.4.1` functional parity checklist.
- [docs/PROGRESS.md](docs/PROGRESS.md) — Milestone progress, commands, test results, and open gaps.

## Production Deployment Checklist (PHP / MySQL Hosting)
1. Set `APP_ENV=production`, `APP_DEBUG=false`, HTTPS `APP_URL`, and MySQL 8 credentials (`utf8mb4_unicode_ci`).
2. Point webroot strictly to `public/`.
3. Run `composer install --no-dev --optimize-autoloader`, `npm run build`, `php artisan migrate --force`, `php artisan config:cache`, `php artisan route:cache`, `php artisan view:cache`.
4. Create production admin via `php artisan auliro:create-admin` (never seed demo accounts in production).
5. Configure persistent storage (`storage/app/public` + `php artisan storage:link`), queue worker (`php artisan queue:work --tries=3`), and cron scheduler (`* * * * * php /path/to/artisan schedule:run`).

---

## অপারেটর গাইড (সংক্ষিপ্ত বাংলা নির্দেশিকা)

1. **নতুন প্রোডাক্ট যোগ করা**: `/admin` → **Products** → **Add New**। টাইটেল, দাম (BDT), ক্যাটাগরি, স্ট্যাটাস (`Published`) দিন। সাইজ/কালার ভ্যারিয়েশনের জন্য **Product Type = Variable Product** নির্বাচন করে ভ্যারিয়েশন রো যোগ করুন এবং **Publish Product** ক্লিক করুন।
2. **হোমপেজ এডিট করা**: `/admin` → **Appearance › Homepage** থেকে প্রতিটি সেকশনের টাইটেল, সাবটাইটেল, অর্ডার এবং দৃশ্যমানতা পরিবর্তন করে **Save Homepage Layout** চাপুন। অ্যানাউন্সমেন্ট বার ও স্টোরের নাম `/admin/settings` থেকে বদলানো যাবে।
3. **COD অর্ডার প্রসেস করা**: `/admin` → **Orders** থেকে অর্ডারে ঢুকে **Fulfillment Status** (`confirmed` → `packing` → `dispatched` → `delivered`) এবং কুরিয়ার/ট্র্যাকিং কোড আপডেট করুন। টাকা হাতে পেলে **Record Payment / COD Collection** থেকে পেমেন্ট রেকর্ড করুন।
4. **রিফান্ড দেওয়া**: অনুমোদিত রোল (`Administrator`, `Shop Manager`, `Finance`) নিয়ে অর্ডারের ভেতর **Issue Refund** প্যানেলে পরিমাণ, কারণ এবং প্রয়োজনে **Restock returned items** টিক দিয়ে রিফান্ড করুন।
5. **রিপোর্ট ও অ্যানালিটিক্স দেখা**: `/admin` → **Analytics** থেকে Gross Sales, Discounts, Refunds, Net Sales, Shipping, Total Sales, AOV, COD Collected এবং COD Receivables রিকনসাইল অবস্থায় দেখতে পারবেন।
