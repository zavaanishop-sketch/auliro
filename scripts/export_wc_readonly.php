<?php
// Strictly read-only exporter for WooCommerce (auliro.xyz) -> Auliro Laravel (custom.auliro.com)
$destRoot = '/home/u846714667/domains/auliro.com/public_html/custom/public/images/imported';
if (! is_dir($destRoot)) {
    mkdir($destRoot, 0755, true);
}

$uploadsDir = wp_upload_dir()['basedir'];
$copiedFiles = [];
$mediaMap = [];

$registerMedia = function ($attachmentId) use (&$copiedFiles, &$mediaMap, $uploadsDir, $destRoot) {
    $id = (int) $attachmentId;
    if ($id <= 0) {
        return null;
    }
    if (isset($mediaMap[$id])) {
        return $mediaMap[$id];
    }

    $file = get_attached_file($id);
    if (! $file || ! is_file($file)) {
        return null;
    }

    $rel = ltrim(str_replace($uploadsDir, '', $file), '/');
    $rel = str_replace('..', '', $rel);
    $destPath = $destRoot.'/'.$rel;
    $destDir = dirname($destPath);
    if (! is_dir($destDir)) {
        mkdir($destDir, 0755, true);
    }
    if (! is_file($destPath)) {
        @copy($file, $destPath);
    }
    if (! is_file($destPath)) {
        return null;
    }

    $info = @getimagesize($destPath);
    $alt = get_post_meta($id, '_wp_attachment_image_alt', true);
    $mime = get_post_mime_type($id) ?: ($info['mime'] ?? 'image/jpeg');

    $entry = [
        'wp_id' => $id,
        'path' => '/images/imported/'.$rel,
        'filename' => basename($destPath),
        'mime_type' => $mime,
        'size_bytes' => @filesize($destPath) ?: 0,
        'width' => $info[0] ?? null,
        'height' => $info[1] ?? null,
        'alt_text' => $alt ?: pathinfo($destPath, PATHINFO_FILENAME),
    ];
    $mediaMap[$id] = $entry;
    $copiedFiles[$rel] = true;

    return $entry;
};

// 1. Categories
$categories = [];
$cats = get_terms(['taxonomy' => 'product_cat', 'hide_empty' => false]);
if (! is_wp_error($cats)) {
    foreach ($cats as $idx => $c) {
        if ((int) $c->count === 0 && in_array($c->slug, ['clocks', 'cooking', 'furniture', 'lighting', 'toys', 'unstitch', 'uncategorized'], true)) {
            continue;
        }
        $thumbId = get_term_meta($c->term_id, 'thumbnail_id', true);
        $media = $thumbId ? $registerMedia($thumbId) : null;
        $categories[] = [
            'wp_id' => $c->term_id,
            'parent_wp_id' => $c->parent ?: null,
            'name' => html_entity_decode($c->name, ENT_QUOTES, 'UTF-8'),
            'slug' => $c->slug,
            'description' => $c->description ?: null,
            'image' => $media,
            'sort_order' => $idx,
            'count' => (int) $c->count,
        ];
    }
}

// 2. Tags
$tags = [];
$wpTags = get_terms(['taxonomy' => 'product_tag', 'hide_empty' => true]);
if (! is_wp_error($wpTags)) {
    foreach ($wpTags as $t) {
        $tags[] = [
            'wp_id' => $t->term_id,
            'name' => html_entity_decode($t->name, ENT_QUOTES, 'UTF-8'),
            'slug' => $t->slug,
        ];
    }
}

// 3. Attributes & Terms
$attributes = [];
foreach (wc_get_attribute_taxonomies() as $attr) {
    $tax = wc_attribute_taxonomy_name($attr->attribute_name);
    $terms = get_terms(['taxonomy' => $tax, 'hide_empty' => false]);
    $termList = [];
    if (! is_wp_error($terms)) {
        foreach ($terms as $tIdx => $t) {
            $swatch = get_term_meta($t->term_id, 'color', true)
                ?: get_term_meta($t->term_id, 'product_attribute_color', true)
                ?: null;
            $termList[] = [
                'name' => html_entity_decode($t->name, ENT_QUOTES, 'UTF-8'),
                'slug' => $t->slug,
                'swatch_value' => is_string($swatch) && str_starts_with($swatch, '#') ? $swatch : null,
                'sort_order' => $tIdx,
            ];
        }
    }
    $type = ($attr->attribute_type === 'color' || stripos($attr->attribute_name, 'color') !== false) ? 'color' : 'button';
    $attributes[] = [
        'name' => html_entity_decode($attr->attribute_label ?: $attr->attribute_name, ENT_QUOTES, 'UTF-8'),
        'slug' => $attr->attribute_name,
        'taxonomy' => $tax,
        'type' => $type,
        'terms' => $termList,
    ];
}

// 4. Published products + all variations
$products = [];
$wcProducts = wc_get_products([
    'status' => 'publish',
    'limit' => -1,
    'orderby' => 'date',
    'order' => 'DESC',
]);

$varCount = 0;
foreach ($wcProducts as $p) {
    $featured = $p->get_image_id() ? $registerMedia($p->get_image_id()) : null;
    $gallery = [];
    foreach ($p->get_gallery_image_ids() as $gid) {
        $gm = $registerMedia($gid);
        if ($gm) {
            $gallery[] = $gm;
        }
    }

    $catSlugs = [];
    foreach ($p->get_category_ids() as $cid) {
        $term = get_term($cid, 'product_cat');
        if ($term && ! is_wp_error($term)) {
            $catSlugs[] = $term->slug;
        }
    }
    $tagSlugs = [];
    foreach ($p->get_tag_ids() as $tid) {
        $term = get_term($tid, 'product_tag');
        if ($term && ! is_wp_error($term)) {
            $tagSlugs[] = $term->slug;
        }
    }

    $variants = [];
    if ($p->is_type('variable')) {
        foreach ($p->get_children() as $vIdx => $vid) {
            $v = wc_get_product($vid);
            if (! $v || ! $v->exists() || $v->get_status() !== 'publish') {
                continue;
            }

            $vImg = $v->get_image_id() ? $registerMedia($v->get_image_id()) : null;
            $attrs = [];
            $labelParts = [];
            foreach ($v->get_attributes() as $attrKey => $attrVal) {
                if ($attrVal === '') {
                    continue;
                }
                $cleanKey = preg_replace('/^pa_/', '', $attrKey);
                $termName = $attrVal;
                if (taxonomy_exists($attrKey)) {
                    $tObj = get_term_by('slug', $attrVal, $attrKey);
                    if ($tObj && ! is_wp_error($tObj)) {
                        $termName = html_entity_decode($tObj->name, ENT_QUOTES, 'UTF-8');
                    }
                }
                $attrs[$cleanKey] = [
                    'slug' => sanitize_title($attrVal),
                    'name' => $termName,
                ];
                $labelParts[] = $termName;
            }

            $variants[] = [
                'wp_id' => $v->get_id(),
                'sku' => $v->get_sku() ?: null,
                'title' => implode(' / ', $labelParts) ?: null,
                'regular_price' => $v->get_regular_price(),
                'sale_price' => $v->get_sale_price(),
                'price' => $v->get_price(),
                'manage_stock' => (bool) $v->get_manage_stock(),
                'stock_quantity' => $v->get_stock_quantity() !== null ? (int) $v->get_stock_quantity() : 10,
                'stock_status' => $v->get_stock_status() === 'outofstock' ? 'outofstock' : 'instock',
                'backorders' => $v->get_backorders() ?: 'no',
                'image' => $vImg,
                'attributes' => $attrs,
                'sort_order' => $vIdx,
            ];
            $varCount++;
        }
    }

    $products[] = [
        'wp_id' => $p->get_id(),
        'type' => in_array($p->get_type(), ['simple', 'variable', 'grouped', 'external'], true) ? $p->get_type() : 'simple',
        'title' => html_entity_decode($p->get_name(), ENT_QUOTES, 'UTF-8'),
        'slug' => $p->get_slug(),
        'sku' => $p->get_sku() ?: null,
        'short_description' => $p->get_short_description() ?: null,
        'description' => $p->get_description() ?: null,
        'regular_price' => $p->get_regular_price(),
        'sale_price' => $p->get_sale_price(),
        'price' => $p->get_price(),
        'manage_stock' => (bool) $p->get_manage_stock(),
        'stock_quantity' => $p->get_stock_quantity() !== null ? (int) $p->get_stock_quantity() : 10,
        'stock_status' => $p->get_stock_status() === 'outofstock' ? 'outofstock' : 'instock',
        'backorders' => $p->get_backorders() ?: 'no',
        'is_featured' => (bool) $p->is_featured(),
        'is_virtual' => (bool) $p->is_virtual(),
        'is_downloadable' => (bool) $p->is_downloadable(),
        'featured_image' => $featured,
        'gallery' => $gallery,
        'categories' => $catSlugs,
        'tags' => $tagSlugs,
        'variants' => $variants,
        'published_at' => $p->get_date_created() ? $p->get_date_created()->date('Y-m-d H:i:s') : null,
    ];
}

$payload = [
    'exported_at' => gmdate('c'),
    'source' => 'https://auliro.xyz',
    'counts' => [
        'categories' => count($categories),
        'tags' => count($tags),
        'attributes' => count($attributes),
        'products' => count($products),
        'variations' => $varCount,
        'media_copied' => count($copiedFiles),
    ],
    'categories' => $categories,
    'tags' => $tags,
    'attributes' => $attributes,
    'products' => $products,
];

file_put_contents('/tmp/auliro_export.json', json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
echo json_encode($payload['counts'], JSON_PRETTY_PRINT)."\n";
