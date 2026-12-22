import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import productService from '../services/productService';
import useVendorCatalog from './useVendorCatalog';

vi.mock('../services/productService');
const batch = (start, count) => Array.from({ length: count }, (_, index) => ({ _id: String(start + index), name: 'Product ' + (start + index), price: 10, stock: 10 }));

it('appends 30-item pages without duplicates and discards stale searches', async () => {
  productService.getAllProducts.mockResolvedValueOnce({ products: batch(0, 30), pagination: { hasNextPage: true, totalItems: 59 } })
    .mockResolvedValueOnce({ products: batch(29, 30), pagination: { hasNextPage: false, totalItems: 59 } });
  const { result, rerender } = renderHook(({ query }) => useVendorCatalog(query), { initialProps: { query: 'q=rice&sort=price_low' } });
  await waitFor(() => expect(result.current.products).toHaveLength(30));
  act(() => { result.current.loadMore(); result.current.loadMore(); });
  await waitFor(() => expect(result.current.products).toHaveLength(59));
  expect(result.current.hasMore).toBe(false);
  expect(productService.getAllProducts).toHaveBeenCalledTimes(2);
  expect(productService.getAllProducts.mock.calls[1][0]).toMatchObject({ discovery: 'vendor', page: 2, limit: 30, search: 'rice', sort: 'price_low' });
  let resolveStale;
  productService.getAllProducts.mockImplementationOnce(() => new Promise(resolve => { resolveStale = resolve; }))
    .mockResolvedValueOnce({ products: batch(100, 1), pagination: { hasNextPage: false, totalItems: 1 } });
  rerender({ query: 'q=oil' });
  await waitFor(() => expect(resolveStale).toBeDefined());
  rerender({ query: 'q=flour' });
  await waitFor(() => expect(result.current.products[0]?.id).toBe('100'));
  await act(async () => resolveStale({ products: batch(200, 3), pagination: { hasNextPage: false } }));
  expect(result.current.products.map(product => product.id)).toEqual(['100']);
});
