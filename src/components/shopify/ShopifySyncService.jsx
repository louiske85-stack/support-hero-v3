// Shopify Storefront API sync service
// This is a pure JS module, not a React component

const PRODUCTS_QUERY = `
query Products($cursor: String) {
  products(first: 100, after: $cursor) {
    pageInfo { hasNextPage endCursor }
    edges {
      node {
        id handle title description descriptionHtml vendor productType tags
        availableForSale totalInventory
        featuredImage { url altText }
        images(first: 10) { edges { node { url altText } } }
        priceRange { minVariantPrice { amount currencyCode } maxVariantPrice { amount currencyCode } }
        variants(first: 100) {
          edges {
            node {
              id title sku availableForSale quantityAvailable
              price { amount currencyCode }
              compareAtPrice { amount currencyCode }
              weight weightUnit
              selectedOptions { name value }
            }
          }
        }
        collections(first: 20) { edges { node { id handle title } } }
      }
    }
  }
}`;

function extractId(gid) {
  if (!gid) return '';
  const parts = gid.split('/');
  return parts[parts.length - 1];
}

function calcInventoryStatus(total) {
  if (total <= 0) return 'out_of_stock';
  if (total < 10) return 'low_stock';
  return 'in_stock';
}

function mapProduct(node, integrationId, workspaceId) {
  // Debug: Logge den Produktnamen und die Raw-Daten der ersten Variante
  const firstVarRaw = node.variants?.edges?.[0]?.node;
  console.log(`[ShopifySync] Produkt: "${node.title}" | totalInventory: ${node.totalInventory} | Erste Variante quantityAvailable:`, firstVarRaw?.quantityAvailable, `(typeof: ${typeof firstVarRaw?.quantityAvailable})`);

  const variants = (node.variants?.edges || []).map(e => {
    const v = e.node;
    const opts = (v.selectedOptions || []).map(o => o.value);

    // KRITISCH: quantityAvailable direkt aus der API lesen
    // null → Inventar wird NICHT verfolgt
    // Zahl (auch 0 oder negativ) → Inventar wird verfolgt
    const rawQty = v.quantityAvailable;
    const isTracked = rawQty !== null && rawQty !== undefined;

    console.log(`  Variante: "${v.title}" | quantityAvailable: ${rawQty} (${typeof rawQty}) | isTracked: ${isTracked}`);

    return {
      variant_id: extractId(v.id),
      title: v.title || '',
      sku: v.sku || '',
      price: parseFloat(v.price?.amount) || 0,
      compare_at_price: v.compareAtPrice ? parseFloat(v.compareAtPrice.amount) : null,
      inventory_quantity: isTracked ? rawQty : null,
      inventory_tracked: isTracked,
      weight: v.weight || 0,
      weight_unit: v.weightUnit || 'KILOGRAMS',
      barcode: v.barcode || null,
      option1: opts[0] || '',
      option2: opts[1] || '',
      option3: opts[2] || '',
      is_active_for_agent: true,
    };
  });

  // Produkt-Level Bestand berechnen
  const anyTracked = variants.some(v => v.inventory_tracked === true);
  let totalInventory = null;
  let inventoryTracked = false;

  if (anyTracked) {
    inventoryTracked = true;
    totalInventory = variants
      .filter(v => v.inventory_tracked === true)
      .reduce((sum, v) => sum + Math.max(0, v.inventory_quantity), 0);
  } else {
    inventoryTracked = false;
    totalInventory = null; // EXPLIZIT null, nicht 0!
  }

  console.log(`  → Ergebnis: inventoryTracked=${inventoryTracked}, totalInventory=${totalInventory}`);

  return {
    workspace_id: workspaceId,
    integration_account_id: integrationId,
    shopify_product_id: extractId(node.id),
    title: node.title || '',
    handle: node.handle || '',
    body_html: node.descriptionHtml || '',
    vendor: node.vendor || '',
    product_type: node.productType || '',
    tags: node.tags || [],
    status: node.availableForSale ? 'active' : 'draft',
    featured_image_url: node.featuredImage?.url || '',
    images: (node.images?.edges || []).map(e => ({ url: e.node.url, alt: e.node.altText || '' })),
    price_min: parseFloat(node.priceRange?.minVariantPrice?.amount) || 0,
    price_max: parseFloat(node.priceRange?.maxVariantPrice?.amount) || 0,
    currency: node.priceRange?.minVariantPrice?.currencyCode || 'EUR',
    variant_count: variants.length,
    total_inventory: totalInventory,
    inventory_status: inventoryTracked ? calcInventoryStatus(totalInventory ?? 0) : 'in_stock',
    inventory_tracked: inventoryTracked,
    collections: (node.collections?.edges || []).map(e => ({ id: extractId(e.node.id), title: e.node.title, handle: e.node.handle })),
    variants,
    deleted_in_shopify: false,
    last_synced_at: new Date().toISOString(),
    is_active_for_agent: true,
  };
}

export async function syncShopifyProducts({ shopDomain, token, integrationId, workspaceId, base44Client, onProgress }) {
  let cursor = null;
  let hasNext = true;
  const allProducts = [];
  let pageNum = 0;

  while (hasNext) {
    pageNum++;
    let attempts = 0;
    let resp;

    while (attempts < 3) {
      try {
        resp = await fetch(`https://${shopDomain}/api/2024-01/graphql.json`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Shopify-Storefront-Access-Token': token,
          },
          body: JSON.stringify({ query: PRODUCTS_QUERY, variables: { cursor } }),
        });

        if (resp.status === 429) {
          const wait = Math.pow(2, attempts) * 1000;
          await new Promise(r => setTimeout(r, wait));
          attempts++;
          continue;
        }

        if (!resp.ok) {
          if (resp.status === 401 || resp.status === 403) {
            throw new Error('Token abgelaufen oder ungültig — bitte neu verbinden');
          }
          throw new Error(`Shopify API Fehler: ${resp.status}`);
        }
        break;
      } catch (err) {
        attempts++;
        if (attempts >= 3) throw err;
        await new Promise(r => setTimeout(r, Math.pow(2, attempts) * 1000));
      }
    }

    const data = await resp.json();
    if (data.errors) {
      throw new Error(data.errors[0]?.message || 'GraphQL-Fehler');
    }

    const products = data.data?.products;
    const edges = products?.edges || [];

    for (const edge of edges) {
      allProducts.push(mapProduct(edge.node, integrationId, workspaceId));
    }

    onProgress && onProgress(allProducts.length);
    hasNext = products?.pageInfo?.hasNextPage || false;
    cursor = products?.pageInfo?.endCursor || null;
  }

  // Upsert products
  const existingProducts = await base44Client.entities.ShopifyProduct.filter(
    { workspace_id: workspaceId, integration_account_id: integrationId }, '-created_date', 5000
  );
  const existingMap = new Map();
  existingProducts.forEach(p => existingMap.set(p.shopify_product_id, p));

  const syncedIds = new Set();
  let created = 0;
  let updated = 0;

  for (const product of allProducts) {
    syncedIds.add(product.shopify_product_id);
    const existing = existingMap.get(product.shopify_product_id);

    if (existing) {
      const { is_active_for_agent, ...updateData } = product;
      await base44Client.entities.ShopifyProduct.update(existing.id, updateData);
      updated++;
    } else {
      await base44Client.entities.ShopifyProduct.create(product);
      created++;
    }
  }

  // Mark deleted products
  let removed = 0;
  for (const existing of existingProducts) {
    if (!syncedIds.has(existing.shopify_product_id) && !existing.deleted_in_shopify) {
      await base44Client.entities.ShopifyProduct.update(existing.id, { deleted_in_shopify: true });
      removed++;
    }
  }

  return { total: allProducts.length, created, updated, removed };
}