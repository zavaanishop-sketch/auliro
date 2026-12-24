<?php

namespace Database\Seeders;

use App\Models\Attribute;
use App\Models\AttributeTerm;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\DownloadableFile;
use App\Models\HomeSection;
use App\Models\Media;
use App\Models\Order;
use App\Models\OrderEvent;
use App\Models\OrderItem;
use App\Models\Page;
use App\Models\Payment;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Review;
use App\Models\Role;
use App\Models\Setting;
use App\Models\ShippingMethod;
use App\Models\ShippingZone;
use App\Models\Tag;
use App\Models\User;
use App\Support\BangladeshRegions;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(RbacSeeder::class);

        $defaults = [
            ['store', 'name', 'Auliro', 'string'],
            ['store', 'tagline', 'Quiet Fashion & Everyday Craft — Dhaka', 'string'],
            ['store', 'currency', 'BDT', 'string'],
            ['store', 'timezone', 'Asia/Dhaka', 'string'],
            ['store', 'default_locale', 'en', 'string'],
            ['store', 'phone', '+880 1700-000000', 'string'],
            ['store', 'email', 'hello@auliro.example', 'string'],
            ['store', 'address', 'House 12, Road 4, Dhanmondi, Dhaka 1205, Bangladesh', 'string'],
            ['store', 'announcement_text', 'Complimentary Dhaka City delivery on orders over ৳3,000 — Cash on Delivery available nationwide', 'string'],
            ['store', 'announcement_active', '1', 'bool'],
            ['payments', 'cod_enabled', '1', 'bool'],
            ['payments', 'bank_transfer_enabled', '1', 'bool'],
            ['payments', 'bkash_sandbox_enabled', '1', 'bool'],
            ['payments', 'nagad_sandbox_enabled', '0', 'bool'],
            ['payments', 'sslcommerz_sandbox_enabled', '0', 'bool'],
        ];
        foreach ($defaults as [$group, $key, $value, $type]) {
            Setting::setValue($group, $key, $value, $type);
        }

        if (app()->environment(['local', 'testing'])) {
            $admin = User::query()->firstOrCreate(
                ['email' => 'admin@auliro.local'],
                [
                    'name' => 'Auliro Admin',
                    'password' => Hash::make('AdminPass!2026'),
                    'phone' => '01711000001',
                    'phone_normalized' => '+8801711000001',
                    'is_active' => true,
                    'email_verified_at' => now(),
                ]
            );
            $admin->roles()->syncWithoutDetaching([Role::query()->where('slug', 'administrator')->value('id')]);

            $agent = User::query()->firstOrCreate(
                ['email' => 'agent@auliro.local'],
                [
                    'name' => 'Order Agent',
                    'password' => Hash::make('AgentPass!2026'),
                    'phone' => '01711000002',
                    'phone_normalized' => '+8801711000002',
                    'is_active' => true,
                    'email_verified_at' => now(),
                ]
            );
            $agent->roles()->syncWithoutDetaching([Role::query()->where('slug', 'order-agent')->value('id')]);

            $customer = User::query()->firstOrCreate(
                ['email' => 'nusrat@auliro.local'],
                [
                    'name' => 'Nusrat Jahan',
                    'password' => Hash::make('CustomerPass!2026'),
                    'phone' => '01712345678',
                    'phone_normalized' => '+8801712345678',
                    'is_active' => true,
                    'email_verified_at' => now(),
                ]
            );
            $customer->roles()->syncWithoutDetaching([Role::query()->where('slug', 'customer')->value('id')]);
        }

        // Shipping Zones
        $dhakaZone = ShippingZone::query()->updateOrCreate(
            ['region_type' => 'dhaka_city'],
            ['name' => 'Dhaka City', 'name_bn' => 'ঢাকা সিটি', 'districts_json' => ['Dhaka'], 'priority' => 1, 'is_active' => true]
        );
        ShippingMethod::query()->updateOrCreate(
            ['zone_id' => $dhakaZone->id, 'type' => 'flat_rate'],
            [
                'title' => 'Dhaka City Standard Delivery', 'title_bn' => 'ঢাকা সিটি ডেলিভারি',
                'cost_minor' => 8000, 'free_shipping_min_minor' => 300000,
                'cod_enabled' => true, 'estimated_days_min' => 1, 'estimated_days_max' => 2,
                'sort_order' => 1, 'is_active' => true,
            ]
        );

        $suburbZone = ShippingZone::query()->updateOrCreate(
            ['region_type' => 'dhaka_suburbs'],
            ['name' => 'Dhaka Suburbs', 'name_bn' => 'ঢাকা উপশহর', 'districts_json' => ['Gazipur', 'Narayanganj', 'Savar', 'Keraniganj'], 'priority' => 2, 'is_active' => true]
        );
        ShippingMethod::query()->updateOrCreate(
            ['zone_id' => $suburbZone->id, 'type' => 'flat_rate'],
            [
                'title' => 'Dhaka Suburbs Courier', 'title_bn' => 'ঢাকা উপশহর কুরিয়ার',
                'cost_minor' => 11000, 'free_shipping_min_minor' => 400000,
                'cod_enabled' => true, 'estimated_days_min' => 2, 'estimated_days_max' => 3,
                'sort_order' => 1, 'is_active' => true,
            ]
        );

        $outsideZone = ShippingZone::query()->updateOrCreate(
            ['region_type' => 'fallback'],
            ['name' => 'Outside Dhaka (Nationwide)', 'name_bn' => 'ঢাকার বাইরে (সারাদেশ)', 'districts_json' => BangladeshRegions::districts(), 'priority' => 10, 'is_active' => true]
        );
        ShippingMethod::query()->updateOrCreate(
            ['zone_id' => $outsideZone->id, 'type' => 'flat_rate'],
            [
                'title' => 'Nationwide Courier Delivery', 'title_bn' => 'সারাদেশে কুরিয়ার ডেলিভারি',
                'cost_minor' => 14000, 'free_shipping_min_minor' => 500000,
                'cod_enabled' => true, 'estimated_days_min' => 3, 'estimated_days_max' => 5,
                'sort_order' => 1, 'is_active' => true,
            ]
        );

        // Categories
        $catMap = [];
        foreach ([
            ['name' => 'Women', 'name_bn' => 'উইমেন', 'slug' => 'women', 'sort_order' => 1],
            ['name' => 'Men', 'name_bn' => 'মেন', 'slug' => 'men', 'sort_order' => 2],
            ['name' => 'Kidswear', 'name_bn' => 'কিডসওয়্যার', 'slug' => 'kidswear', 'sort_order' => 3],
            ['name' => 'Accessories', 'name_bn' => 'এক্সেসরিজ', 'slug' => 'accessories', 'sort_order' => 4],
            ['name' => 'New Arrivals', 'name_bn' => 'নতুন কালেকশন', 'slug' => 'new-arrivals', 'sort_order' => 5],
            ['name' => 'Festive Edit', 'name_bn' => 'উৎসবের সংগ্রহ', 'slug' => 'festive-edit', 'sort_order' => 6],
        ] as $c) {
            $catMap[$c['slug']] = Category::query()->updateOrCreate(['slug' => $c['slug']], $c);
        }

        $brand = Brand::query()->updateOrCreate(['slug' => 'auliro-studio'], ['name' => 'Auliro Studio', 'is_active' => true]);
        $tagFestive = Tag::query()->updateOrCreate(['slug' => 'festive'], ['name' => 'Festive']);
        $tagCotton = Tag::query()->updateOrCreate(['slug' => 'cotton'], ['name' => 'Cotton']);
        $tagLinen = Tag::query()->updateOrCreate(['slug' => 'linen'], ['name' => 'Linen']);

        $sizeAttr = Attribute::query()->updateOrCreate(['slug' => 'size'], ['name' => 'Size', 'type' => 'button', 'sort_order' => 1]);
        $sizeTerms = [];
        foreach (['XS', 'S', 'M', 'L', 'XL', '2-3Y', '4-5Y', '6-7Y'] as $idx => $s) {
            $sizeTerms[$s] = AttributeTerm::query()->updateOrCreate(
                ['attribute_id' => $sizeAttr->id, 'slug' => Str::slug($s)],
                ['name' => $s, 'sort_order' => $idx]
            );
        }

        $colorAttr = Attribute::query()->updateOrCreate(['slug' => 'color'], ['name' => 'Color', 'type' => 'color', 'sort_order' => 2]);
        $colorTerms = [];
        foreach ([
            ['Ivory', '#F4F1EA'],
            ['Oxblood', '#682838'],
            ['Sage', '#7C8B74'],
            ['Charcoal', '#2E2D2B'],
            ['Rosewood', '#A55A5D'],
            ['Sand', '#C9B79C'],
        ] as $idx => [$name, $hex]) {
            $colorTerms[$name] = AttributeTerm::query()->updateOrCreate(
                ['attribute_id' => $colorAttr->id, 'slug' => Str::slug($name)],
                ['name' => $name, 'swatch_value' => $hex, 'sort_order' => $idx]
            );
        }

        $dir = public_path('images/catalog');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $makeMedia = function (string $slug, string $label, string $bg, string $accent, string $categoryLabel) use ($dir): Media {
            $filePath = $dir.DIRECTORY_SEPARATOR."{$slug}.svg";
            $safeLabel = htmlspecialchars(Str::limit($label, 28, '…'), ENT_QUOTES, 'UTF-8');
            $safeCat = htmlspecialchars(strtoupper($categoryLabel), ENT_QUOTES, 'UTF-8');
            $svg = <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1200" width="900" height="1200">
  <rect width="900" height="1200" fill="{$bg}"/>
  <rect x="44" y="44" width="812" height="1112" fill="none" stroke="{$accent}" stroke-opacity="0.16" stroke-width="2"/>
  <path d="M310 380 Q450 280 590 380 L650 860 Q450 920 250 860 Z" fill="{$accent}" fill-opacity="0.10"/>
  <path d="M360 350 Q450 420 540 350" fill="none" stroke="{$accent}" stroke-opacity="0.32" stroke-width="3"/>
  <circle cx="450" cy="560" r="145" fill="none" stroke="{$accent}" stroke-opacity="0.15" stroke-width="1.5"/>
  <text x="450" y="995" text-anchor="middle" font-family="Georgia, serif" font-size="22" letter-spacing="6" fill="{$accent}" fill-opacity="0.72">{$safeCat}</text>
  <text x="450" y="1048" text-anchor="middle" font-family="Georgia, serif" font-size="30" fill="#211F1D" fill-opacity="0.82">{$safeLabel}</text>
  <text x="450" y="1098" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" letter-spacing="4" fill="#635E58" fill-opacity="0.65">AULIRO STUDIO · DHAKA</text>
</svg>
SVG;
            file_put_contents($filePath, $svg);

            return Media::query()->updateOrCreate(
                ['path' => "/images/catalog/{$slug}.svg"],
                [
                    'disk' => 'public',
                    'filename' => "{$slug}.svg",
                    'mime_type' => 'image/svg+xml',
                    'size_bytes' => strlen($svg),
                    'width' => 900,
                    'height' => 1200,
                    'alt_text' => $label,
                    'caption' => $label,
                ]
            );
        };

        $palettes = [
            ['#EFE7DF', '#682838'],
            ['#E6DFD6', '#211F1D'],
            ['#E7EAE3', '#5A6952'],
            ['#EFEAE3', '#8B4A3C'],
            ['#E4E2DF', '#4A4640'],
            ['#F1EAE4', '#9E5B5E'],
        ];

        $kidsMedia = $makeMedia('kids-muslin-dress', 'Little Blossom Muslin Frock', '#EFE7DF', '#682838', 'Kidswear');
        $kidsDress = Product::query()->updateOrCreate(
            ['slug' => 'little-blossom-muslin-frock'],
            [
                'type' => 'variable',
                'status' => 'published',
                'visibility' => 'visible',
                'title' => 'Little Blossom Muslin Frock',
                'title_bn' => 'লিটল ব্লসম মসলিন ফ্রক',
                'short_description' => 'Hand-finished breathable cotton-muslin frock for little celebrations.',
                'description' => 'Crafted in Dhaka with soft double-lined cotton muslin, concealed wooden buttons, and gentle gathered pleats for all-day comfort.',
                'sku' => 'AUL-KID-001',
                'brand_id' => $brand->id,
                'featured_media_id' => $kidsMedia->id,
                'regular_price_minor' => 245000,
                'sale_price_minor' => 195000,
                'manage_stock' => false,
                'stock_status' => 'instock',
                'is_featured' => true,
                'fabric' => '100% Soft Cotton Muslin',
                'fit' => 'Relaxed A-line',
                'care' => 'Gentle cold hand wash separately. Dry in shade.',
                'size_guide_json' => [
                    ['size' => '2-3Y', 'chest_in' => 22, 'length_in' => 21],
                    ['size' => '4-5Y', 'chest_in' => 24, 'length_in' => 24],
                    ['size' => '6-7Y', 'chest_in' => 26, 'length_in' => 27],
                ],
                'published_at' => now()->subDays(5),
            ]
        );
        $kidsDress->categories()->sync([$catMap['kidswear']->id, $catMap['new-arrivals']->id, $catMap['festive-edit']->id]);
        $kidsDress->tags()->sync([$tagFestive->id, $tagCotton->id]);

        foreach ([
            ['Ivory', '2-3Y', 'AUL-KID-001-IV-23', 6, 195000],
            ['Ivory', '4-5Y', 'AUL-KID-001-IV-45', 4, 195000],
            ['Ivory', '6-7Y', 'AUL-KID-001-IV-67', 0, 195000],
            ['Rosewood', '2-3Y', 'AUL-KID-001-RW-23', 5, 205000],
            ['Rosewood', '4-5Y', 'AUL-KID-001-RW-45', 3, 205000],
            ['Rosewood', '6-7Y', 'AUL-KID-001-RW-67', 2, 205000],
        ] as $idx => [$color, $size, $sku, $qty, $saleMinor]) {
            $v = ProductVariant::query()->updateOrCreate(
                ['sku' => $sku],
                [
                    'product_id' => $kidsDress->id,
                    'title' => "{$color} / {$size}",
                    'regular_price_minor' => 245000,
                    'sale_price_minor' => $saleMinor,
                    'manage_stock' => true,
                    'stock_quantity' => $qty,
                    'stock_status' => $qty > 0 ? 'instock' : 'outofstock',
                    'backorders' => 'no',
                    'media_id' => $kidsMedia->id,
                    'is_active' => true,
                    'is_default' => $idx === 0,
                    'sort_order' => $idx,
                ]
            );
            $v->attributeTerms()->sync([
                $colorTerms[$color]->id => ['attribute_id' => $colorAttr->id],
                $sizeTerms[$size]->id => ['attribute_id' => $sizeAttr->id],
            ]);
        }

        $catalog = [
            ['Ivory Handloom Jamdani Kurta', 'আইভরি জামদানি কুর্তা', 'women', 'variable', 385000, 325000, 'Cotton Jamdani'],
            ['Oxblood Raw Silk Co-ord', 'অক্সব্লাড র-সিল্ক কো-অর্ড', 'women', 'variable', 520000, null, 'Raw Silk Blend'],
            ['Sage Linen Everyday Tunic', 'সেজ লিনেন টিউনিক', 'women', 'variable', 240000, 199000, 'Pure Linen'],
            ['Charcoal Embroidered Kaftan', 'চারকোল এমব্রয়ডার্ড কাফতান', 'women', 'variable', 420000, 360000, 'Viscose Georgette'],
            ['Sand Khadi Pleated Dress', 'স্যান্ড খাদি ড্রেস', 'women', 'variable', 340000, null, 'Handspun Khadi'],
            ['Monsoon Cotton Saree — Mist', 'মনসুন কটন শাড়ি', 'women', 'simple', 295000, 245000, 'Combed Cotton'],
            ['Zari Border Organza Dupatta', 'অর্গানজা দুপাট্টা', 'accessories', 'simple', 165000, 135000, 'Pure Organza'],
            ['Men Ivory Texture Panjabi', 'মেন আইভরি পাঞ্জাবি', 'men', 'variable', 320000, 275000, 'Slub Cotton'],
            ['Men Oxblood Festive Panjabi', 'মেন অক্সব্লাড পাঞ্জাবি', 'men', 'variable', 360000, null, 'Jacquard Cotton'],
            ['Men Sage Linen Shirt', 'মেন সেজ লিনেন শার্ট', 'men', 'variable', 225000, 185000, 'European Linen'],
            ['Men Charcoal Band Collar Shirt', 'মেন ব্যান্ড কলার শার্ট', 'men', 'variable', 210000, null, 'Oxford Cotton'],
            ['Men Sand Tailored Kabli Set', 'মেন কাবলি সেট', 'men', 'variable', 480000, 420000, 'Cotton Blend'],
            ['Boys Heritage Cotton Panjabi', 'বয়েজ কটন পাঞ্জাবি', 'kidswear', 'variable', 165000, 145000, 'Soft Cotton'],
            ['Kids Striped Linen Kurta Set', 'কিডস লিনেন কুর্তা সেট', 'kidswear', 'variable', 190000, null, 'Linen Cotton'],
            ['Kids Embroidered Festive Vest', 'কিডস ফেস্টিভ ভেস্ট', 'kidswear', 'simple', 135000, 110000, 'Matka Silk'],
            ['Handcrafted Leather Tote — Espresso', 'লেদার টোট ব্যাগ', 'accessories', 'simple', 440000, 390000, 'Full-grain Leather'],
            ['Woven Jute Clutch — Ivory', 'জুট ক্লাচ ব্যাগ', 'accessories', 'simple', 145000, null, 'Natural Jute'],
            ['Minimal Brass Hoop Earrings', 'ব্রাস হুপ ইয়ারিংস', 'accessories', 'simple', 85000, 65000, 'Hand-cast Brass'],
            ['Block-Print Silk Scarf', 'সিল্ক স্কার্ফ', 'accessories', 'simple', 120000, 99000, 'Mulberry Silk'],
            ['Leather Slide Sandals — Tan', 'লেদার স্যান্ডেল', 'accessories', 'simple', 220000, null, 'Genuine Leather'],
            ['Classic Cotton Stole — Sand', 'কটন স্টোল', 'accessories', 'simple', 100000, null, 'Breathable Cotton'],
            ['Auliro Festive Duo Gift Box', 'উৎসব গিফট বক্স', 'festive-edit', 'grouped', 580000, 495000, 'Curated Bundle'],
            ['Auliro Seasonal Lookbook & Styling Guide (PDF)', 'স্টাইলিং গাইড (ডিজিটাল)', 'accessories', 'simple', 25000, null, 'Digital Download'],
        ];

        $productIndex = 2;
        foreach ($catalog as [$title, $titleBn, $catSlug, $type, $regMinor, $saleMinor, $fabric]) {
            $slug = Str::slug($title);
            [$bg, $accent] = $palettes[$productIndex % count($palettes)];
            $media = $makeMedia($slug, $title, $bg, $accent, $catSlug);
            $isDigital = str_contains($title, 'PDF');

            $product = Product::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    'type' => $type === 'grouped' ? 'grouped' : $type,
                    'status' => 'published',
                    'visibility' => 'visible',
                    'title' => $title,
                    'title_bn' => $titleBn,
                    'short_description' => "Thoughtfully tailored {$fabric} piece designed for effortless wear in Bangladesh.",
                    'description' => "Made in small batches by skilled artisans using {$fabric}. Designed with clean seams, breathable drape, and lasting comfort.",
                    'sku' => 'AUL-'.str_pad((string) $productIndex, 3, '0', STR_PAD_LEFT),
                    'brand_id' => $brand->id,
                    'featured_media_id' => $media->id,
                    'regular_price_minor' => $regMinor,
                    'sale_price_minor' => $saleMinor,
                    'manage_stock' => $type !== 'variable' && ! $isDigital,
                    'stock_quantity' => $isDigital ? 0 : 12,
                    'stock_status' => 'instock',
                    'is_virtual' => $isDigital,
                    'is_downloadable' => $isDigital,
                    'is_featured' => $productIndex <= 8,
                    'fabric' => $fabric,
                    'fit' => 'Relaxed tailored fit',
                    'care' => $isDigital ? 'Instant download after order confirmation.' : 'Gentle wash or dry clean.',
                    'published_at' => now()->subDays($productIndex),
                ]
            );

            $attachCats = [$catMap[$catSlug]->id];
            if ($productIndex <= 10) {
                $attachCats[] = $catMap['new-arrivals']->id;
            }
            $product->categories()->sync($attachCats);
            $product->tags()->sync([$tagLinen->id]);

            if ($type === 'variable') {
                $sizes = $catSlug === 'kidswear' ? ['2-3Y', '4-5Y', '6-7Y'] : ['S', 'M', 'L', 'XL'];
                foreach ($sizes as $sIdx => $sName) {
                    $v = ProductVariant::query()->updateOrCreate(
                        ['sku' => "AUL-{$productIndex}-{$sName}"],
                        [
                            'product_id' => $product->id,
                            'title' => $sName,
                            'regular_price_minor' => $regMinor,
                            'sale_price_minor' => $saleMinor,
                            'manage_stock' => true,
                            'stock_quantity' => $sIdx === 3 ? 2 : 8,
                            'stock_status' => 'instock',
                            'media_id' => $media->id,
                            'is_active' => true,
                            'is_default' => $sIdx === 1,
                            'sort_order' => $sIdx,
                        ]
                    );
                    $v->attributeTerms()->sync([$sizeTerms[$sName]->id => ['attribute_id' => $sizeAttr->id]]);
                }
            }

            if ($isDigital) {
                DownloadableFile::query()->updateOrCreate(
                    ['product_id' => $product->id, 'name' => 'Auliro Lookbook 2026 PDF'],
                    ['file_path' => 'downloads/auliro-lookbook-2026.pdf', 'sort_order' => 0]
                );
            }

            $productIndex++;
        }

        Coupon::query()->updateOrCreate(
            ['code' => 'WELCOME10'],
            [
                'type' => 'percent',
                'percent_bps' => 1000,
                'description' => '10% off your first Auliro order',
                'min_spend_minor' => 100000,
                'is_active' => true,
            ]
        );
        Coupon::query()->updateOrCreate(
            ['code' => 'SAVE200'],
            [
                'type' => 'fixed_cart',
                'amount_minor' => 20000,
                'description' => '৳200 off orders above ৳2,500',
                'min_spend_minor' => 250000,
                'is_active' => true,
            ]
        );

        Review::query()->updateOrCreate(
            ['product_id' => $kidsDress->id, 'author_name' => 'Farhana Karim'],
            [
                'rating' => 5,
                'body' => 'Extremely soft muslin fabric and accurate sizing. My daughter wore it comfortably all day.',
                'is_verified_owner' => true,
                'status' => 'approved',
            ]
        );

        foreach ([
            [
                'type' => 'hero',
                'title' => 'Quiet Tailoring for Everyday Dhaka',
                'title_bn' => 'প্রতিদিনের ঢাকায় মার্জিত পোশাক',
                'subtitle' => 'Breathable handloom cotton, soft muslin, and considered silhouettes for women, men, and little ones.',
                'config_json' => ['cta_label' => 'Shop Collection', 'cta_url' => '/collections/new-arrivals'],
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'type' => 'categories',
                'title' => 'Shop by Category',
                'title_bn' => 'ক্যাটাগরি অনুযায়ী দেখুন',
                'sort_order' => 2,
                'is_active' => true,
            ],
            [
                'type' => 'new_arrivals',
                'title' => 'New Arrivals',
                'title_bn' => 'নতুন কালেকশন',
                'subtitle' => 'Latest small-batch releases',
                'sort_order' => 3,
                'is_active' => true,
            ],
            [
                'type' => 'editorial_split',
                'title' => 'Little Celebrations',
                'title_bn' => 'ছোটদের উৎসব',
                'subtitle' => 'Double-lined cotton muslin and soft heirloom dyes crafted for gentle skin.',
                'config_json' => ['cta_label' => 'Explore Kidswear', 'cta_url' => '/collections/kidswear'],
                'sort_order' => 4,
                'is_active' => true,
            ],
            [
                'type' => 'best_sellers',
                'title' => 'Featured Edit',
                'title_bn' => 'নির্বাচিত সংগ্রহ',
                'sort_order' => 5,
                'is_active' => true,
            ],
            [
                'type' => 'help_strip',
                'title' => 'Service Promise',
                'sort_order' => 6,
                'is_active' => true,
            ],
        ] as $s) {
            HomeSection::query()->updateOrCreate(['type' => $s['type']], $s);
        }

        foreach ([
            ['About Auliro', 'about', 'Auliro is a contemporary Bangladesh fashion house dedicated to quiet craftsmanship, natural fabrics, and dependable nationwide service.'],
            ['Contact Us', 'contact', 'Reach our Dhaka studio daily from 10:00 AM to 8:00 PM at +880 1700-000000 or hello@auliro.example.'],
            ['FAQs', 'faqs', 'Cash on Delivery is available across Bangladesh. Size exchanges are supported within 7 days of delivery for unworn items with original tags.'],
            ['Delivery & Exchange Policy', 'delivery-exchange', 'Dhaka City delivery takes 1–2 working days (৳80). Dhaka Suburbs 2–3 days (৳110). Outside Dhaka 3–5 days (৳140).'],
            ['Privacy Policy', 'privacy-policy', 'We collect only the details required to fulfill your order and provide delivery updates.'],
        ] as [$title, $slug, $content]) {
            Page::query()->updateOrCreate(['slug' => $slug], [
                'title' => $title,
                'content' => $content,
                'status' => 'published',
                'published_at' => now(),
            ]);
        }

        if (Order::query()->count() === 0) {
            $sampleOrder = Order::query()->create([
                'order_number' => 'AUL-261223-0001AB',
                'status' => 'processing',
                'payment_status' => 'unpaid',
                'fulfillment_status' => 'confirmed',
                'currency' => 'BDT',
                'subtotal_minor' => 195000,
                'discount_minor' => 0,
                'shipping_minor' => 8000,
                'tax_minor' => 0,
                'total_minor' => 203000,
                'payment_method' => 'cod',
                'payment_method_title' => 'Cash on Delivery',
                'shipping_zone_id' => $dhakaZone->id,
                'shipping_method_title' => 'Dhaka City Standard Delivery',
                'customer_name' => 'Nusrat Jahan',
                'customer_phone' => '01712345678',
                'customer_phone_normalized' => '+8801712345678',
                'customer_email' => 'nusrat@auliro.local',
                'district' => 'Dhaka',
                'area' => 'Dhanmondi',
                'shipping_address' => 'House 18, Road 7A, Dhanmondi',
                'tracking_token' => Str::random(32),
                'confirmed_at' => now()->subHours(2),
            ]);
            OrderItem::query()->create([
                'order_id' => $sampleOrder->id,
                'product_id' => $kidsDress->id,
                'variant_id' => $kidsDress->variants()->first()?->id,
                'sku' => 'AUL-KID-001-IV-23',
                'title' => $kidsDress->title,
                'variant_label' => 'Ivory / 2-3Y',
                'image_url' => $kidsMedia->url,
                'quantity' => 1,
                'unit_price_minor' => 195000,
                'subtotal_minor' => 195000,
                'total_minor' => 195000,
            ]);
            Payment::query()->create([
                'order_id' => $sampleOrder->id,
                'provider' => 'cod',
                'method_type' => 'offline',
                'status' => 'pending',
                'amount_minor' => 203000,
                'currency' => 'BDT',
            ]);
            OrderEvent::query()->create([
                'order_id' => $sampleOrder->id,
                'event_type' => 'order_created',
                'description' => 'Sample demo order created for initial walkthrough.',
                'created_at' => now()->subHours(3),
            ]);
        }
    }
}
