import { describe, expect, it } from 'vitest';
import { getAvailableBulkTier, selectHomeProducts } from './vendorDiscovery';

const product = (id, bulk = false, overrides = {}) => ({
  id, name: 'Same display name', categoryId: id % 3, price: 120, stock: 12, moq: 2, status: 'active',
  bulkPricing: bulk ? [{ minQty: 5, price: 100 }] : [],
  ...overrides,
});

describe('Vendor home selection', () => {
  it('reserves six eligible products and caps both rows by canonical ID', () => {
    const catalog = Array.from({ length: 16 }, (_, index) => product(index + 1, index < 8));
    const { bulk, featured } = selectHomeProducts([...catalog, { ...catalog[0], id: '1' }]);
    expect(bulk).toHaveLength(6);
    expect(featured).toHaveLength(6);
    expect(new Set([...bulk, ...featured].map(item => String(item.id))).size).toBe(12);
    expect(bulk.every(getAvailableBulkTier)).toBe(true);
    expect(selectHomeProducts(catalog)).toEqual({ bulk, featured });
  });

  it('retains only available, unique inventory without padding short rows', () => {
    const valid = product(1, true);
    const unreachable = product(2, true, { stock: 4 });
    const expiredByQuantity = product(3, true, { moq: 7, bulkPricing: [{ minQty: 5, maxQty: 6, price: 100 }] });
    const unavailable = product(4, true, { status: 'out_of_stock' });
    const ordinaryOffer = product(5, false, { activePromotions: [{ promotionKind: 'SPECIAL' }] });
    const result = selectHomeProducts([valid, unreachable, expiredByQuantity, unavailable, ordinaryOffer, valid]);
    expect(result.bulk).toEqual([valid]);
    expect(result.featured).toEqual([unreachable, expiredByQuantity, ordinaryOffer]);
    expect(selectHomeProducts([ordinaryOffer]).bulk).toEqual([]);
  });
});
