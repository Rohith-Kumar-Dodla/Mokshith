import { getDefaultCartQuantity, getProductId, isProductSelectable } from './bulkAddToCartUtils';

export function getAvailableBulkTier(product) {
  if (!isProductSelectable(product)) return undefined;
  const minimum = getDefaultCartQuantity(product);
  return product.bulkPricing?.find(tier => {
    const threshold = Number(tier.minQty ?? tier.minQuantity);
    const quantity = Math.max(minimum, threshold);
    return Number.isFinite(threshold) && threshold > 0 && tier.price > 0 && tier.price < product.price
      && quantity <= Number(product.stock) && (tier.maxQty == null || quantity <= tier.maxQty);
  });
}

export function selectHomeProducts(products, limit = 6) {
  const unique = new Map();
  for (const product of products) {
    const id = getProductId(product);
    if (id && !unique.has(String(id)) && isProductSelectable(product)
      && (product.stock == null || product.stock >= getDefaultCartQuantity(product))) unique.set(String(id), product);
  }
  const diverse = (items) => {
    const seen = new Set();
    const first = [];
    const remaining = [];
    for (const item of items) {
      const category = item.categoryId || item.category || '';
      (seen.has(category) ? remaining : first).push(item);
      seen.add(category);
    }
    return first.concat(remaining).slice(0, limit);
  };
  const bulk = diverse([...unique.values()].filter(getAvailableBulkTier));
  const reserved = new Set(bulk.map(item => String(getProductId(item))));
  return { bulk, featured: diverse([...unique].filter(([id]) => !reserved.has(id)).map(([, product]) => product)) };
}
