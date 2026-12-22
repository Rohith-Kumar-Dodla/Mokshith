import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import orderService from '../../services/orderService';
import productService from '../../services/productService';
import pricingService from '../../services/pricingService';
import { useBuyAgain, useHomepageCatalog } from './useHomepageShopping';

vi.mock('../../services/orderService');
vi.mock('../../services/productService');
vi.mock('../../services/pricingService');
vi.mock('../../hooks/useOrderStatusSync', () => ({ default: vi.fn() }));

const product = (id, overrides = {}) => ({ _id: id, name: id, price: 100, stock: 20, moq: 2, isActive: true, ...overrides });
const purchase = (ids, status = 'COMPLETED') => ({ status, items: ids.map(productId => ({ productId })) });

describe('Vendor homepage data', () => {
  beforeEach(() => vi.resetAllMocks());

  it('continues through catalogue pages until it finds twelve products and qualifying offers', async () => {
    const normal = Array.from({ length: 12 }, (_, index) => product('normal-' + index));
    const offers = Array.from({ length: 11 }, (_, index) => product('offer-' + index, { bulkPricing: [{ minQuantity: 5, price: 80 }] }));
    const promotion = product('promotion', { activePromotions: [{ promotionKind: 'BULK', minimumQuantity: 4 }] });
    productService.getAllProducts.mockResolvedValueOnce({ products: normal, pagination: { hasNextPage: true } })
      .mockResolvedValueOnce({ products: [...offers, promotion, product('unavailable', { stock: 0 })], pagination: { hasNextPage: false } });
    pricingService.calculatePrice.mockResolvedValue({ final: 75, bulkEligible: true, bulkDiscountAmount: 100 });
    const { result } = renderHook(useHomepageCatalog);
    await waitFor(() => expect(result.current.offersLoading).toBe(false));
    expect(result.current.products).toHaveLength(12);
    expect(result.current.offers).toHaveLength(12);
    expect(result.current.offers.at(-1)).toMatchObject({ product: { id: 'promotion' }, tier: { minQty: 4, price: 75 } });
    expect(pricingService.calculatePrice).toHaveBeenCalledWith({ productId: 'promotion', quantity: 4, price: 100 });
    expect(productService.getAllProducts).toHaveBeenCalledTimes(2);
  });

  it('uses authenticated purchase history across pages and current stock, with no duplicate products', async () => {
    orderService.getAllOrders.mockResolvedValueOnce({ orders: [purchase(['rice', 'rice', 'missing', 'inactive']), purchase(['cancelled'], 'CANCELLED')], pagination: { pages: 2 } })
      .mockResolvedValueOnce({ orders: [purchase(['oil', 'rice', 'stockless'])], pagination: { pages: 2 } });
    productService.getProductById.mockImplementation(async id => {
      if (id === 'missing') throw { response: { status: 404 } };
      return product(id, { ...(id === 'inactive' && { isActive: false }), ...(id === 'stockless' && { stock: 1 }) });
    });
    const { result, rerender } = renderHook(({ vendorId }) => useBuyAgain(vendorId), { initialProps: { vendorId: 'vendor-a' } });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.products.map(row => row.id)).toEqual(['rice', 'oil']);
    expect(orderService.getAllOrders).toHaveBeenNthCalledWith(2, { customerView: 'eligible', page: 2, limit: 20 });
    expect(productService.getProductById.mock.calls.filter(([id]) => id === 'rice')).toHaveLength(1);
    expect(productService.getProductById).not.toHaveBeenCalledWith('cancelled');

    orderService.getAllOrders.mockResolvedValueOnce({ orders: [purchase(['beverages'])], pagination: { pages: 1 } });
    rerender({ vendorId: 'vendor-b' });
    await waitFor(() => expect(result.current.products.map(row => row.id)).toEqual(['beverages']));
    orderService.getAllOrders.mockResolvedValueOnce({ orders: [], pagination: { pages: 1 } });
    rerender({ vendorId: 'first-time-vendor' });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.products).toEqual([]);
  });
});
