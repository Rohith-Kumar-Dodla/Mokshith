import { useEffect, useState } from 'react';
import orderService from '../../services/orderService';
import productService from '../../services/productService';
import pricingService from '../../services/pricingService';
import useOrderStatusSync from '../../hooks/useOrderStatusSync';
import { getUserFacingErrorMessage, unwrapApiData } from '../../utils/apiResponse';
import { getDefaultCartQuantity, isProductSelectable } from '../../utils/bulkAddToCartUtils';
import { mapBackendProduct } from '../../utils/productMapper';
import { getAvailableBulkTier } from '../../utils/vendorDiscovery';

const SHELF_SIZE = 12;
const CATALOG_PAGE_SIZE = 24;
const HISTORY_PAGE_SIZE = 20;

export function availableForPurchase(product) {
  return Boolean(product?.id && isProductSelectable(product) && Number(product.stock) >= getDefaultCartQuantity(product));
}

async function resolveBulkOffer(product) {
  const tier = getAvailableBulkTier(product);
  if (tier) return { product, tier };
  const minimums = (product.activePromotions || [])
    .filter(promotion => promotion.promotionKind === 'BULK')
    .map(promotion => Math.max(getDefaultCartQuantity(product), Number(promotion.minimumQuantity || 1)))
    .filter(quantity => quantity <= product.stock);
  if (!minimums.length) return null;
  for (const quantity of [...new Set(minimums)].sort((a, b) => a - b)) {
    const quote = unwrapApiData(await pricingService.calculatePrice({ productId: product.id, price: product.price, quantity }));
    if (quote?.bulkEligible && quote.bulkDiscountAmount > 0) return { product, tier: { minQty: quantity, price: quote.final, quote } };
  }
  return null;
}

const initialCatalog = { products: [], offers: [], loading: true, offersLoading: true, error: '', offersError: '' };

export function useHomepageCatalog() {
  const [state, setState] = useState(initialCatalog);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const products = new Map();
    const offers = [];
    setState(initialCatalog);
    async function load() {
      let page = 1;
      try {
        while (!signal.aborted && (products.size < SHELF_SIZE || offers.length < SHELF_SIZE)) {
          const payload = unwrapApiData(await productService.getAllProducts({ page, limit: CATALOG_PAGE_SIZE }, { signal, bustCache: revision > 0 }));
          if (signal.aborted) return;
          const rows = payload?.products ?? payload;
          if (!Array.isArray(rows)) throw new Error('Unexpected catalogue response.');
          const candidates = [];
          for (const row of rows) {
            const product = mapBackendProduct(row);
            if (!availableForPurchase(product) || products.has(String(product.id))) continue;
            products.set(String(product.id), product);
            candidates.push(product);
          }
          const hasNext = payload?.pagination?.hasNextPage ?? page < (payload?.pagination?.totalPages ?? 1);
          setState(previous => ({ ...previous, products: [...products.values()].slice(0, SHELF_SIZE),
            loading: products.size < SHELF_SIZE && hasNext }));
          for (let index = 0; index < candidates.length && offers.length < SHELF_SIZE && !signal.aborted; index += 4) {
            const resolved = await Promise.allSettled(candidates.slice(index, index + 4).map(resolveBulkOffer));
            if (signal.aborted) return;
            offers.push(...resolved.flatMap(result => result.status === 'fulfilled' && result.value ? [result.value] : []));
            const failure = resolved.find(result => result.status === 'rejected');
            setState(previous => ({ ...previous, offers: offers.slice(0, SHELF_SIZE), offersLoading: offers.length < SHELF_SIZE && (hasNext || index + 4 < candidates.length),
              offersError: failure ? getUserFacingErrorMessage(failure.reason, 'Some offer prices could not be verified.') : previous.offersError }));
          }
          if (!hasNext) break;
          page += 1;
        }
        if (!signal.aborted) setState(previous => ({ ...previous, loading: false, offersLoading: false }));
      } catch (error) {
        if (!signal.aborted) setState(previous => ({ ...previous, loading: false, offersLoading: false,
          error: previous.products.length ? '' : getUserFacingErrorMessage(error, 'Unable to load products.'),
          offersError: getUserFacingErrorMessage(error, 'Unable to load bulk offers.') }));
      }
    }
    load();
    return () => controller.abort();
  }, [revision]);
  return { ...state, retry: () => setRevision(value => value + 1) };
}

export function recentPurchasedIds(orders, seen) {
  const ids = [];
  for (const order of orders) {
    if (!['DELIVERED', 'COMPLETED'].includes(String(order.status).toUpperCase())) continue;
    for (const item of order.items || []) {
      const id = item.productId?._id || item.productId?.id || item.productId;
      if (typeof id !== 'string' || !id || seen.has(id)) continue;
      seen.add(id);
      ids.push(id);
    }
  }
  return ids;
}

export function useBuyAgain(vendorId) {
  const [state, setState] = useState({ products: [], loading: true, error: '' });
  const [revision, setRevision] = useState(0);
  useOrderStatusSync(() => setRevision(value => value + 1), event => ['DELIVERED', 'COMPLETED'].includes(event?.status || event?.orderStatus));
  useEffect(() => {
    let cancelled = false;
    const seen = new Set();
    const products = [];
    setState({ products: [], loading: true, error: '' });
    async function load() {
      try {
        let page = 1;
        while (!cancelled && products.length < SHELF_SIZE) {
          const payload = unwrapApiData(await orderService.getAllOrders({ customerView: 'eligible', page, limit: HISTORY_PAGE_SIZE }));
          if (cancelled) return;
          const rows = payload?.orders ?? payload;
          if (!Array.isArray(rows)) throw new Error('Unexpected purchase history response.');
          const ids = recentPurchasedIds(rows, seen);
          for (let index = 0; index < ids.length && products.length < SHELF_SIZE && !cancelled; index += 4) {
            const resolved = await Promise.all(ids.slice(index, index + 4).map(async id => {
              try {
                const product = mapBackendProduct(unwrapApiData(await productService.getProductById(id)));
                return availableForPurchase(product) ? product : null;
              } catch (error) {
                if (error.response?.status === 404) return null;
                throw error;
              }
            }));
            products.push(...resolved.filter(Boolean));
          }
          if (page >= (payload?.pagination?.pages ?? 1)) break;
          page += 1;
        }
        if (!cancelled) setState({ products: products.slice(0, SHELF_SIZE), loading: false, error: '' });
      } catch (error) {
        if (!cancelled) setState({ products: [], loading: false, error: getUserFacingErrorMessage(error, 'Unable to load previous purchases.') });
      }
    }
    if (vendorId) load();
    else setState({ products: [], loading: false, error: '' });
    return () => { cancelled = true; };
  }, [vendorId, revision]);
  return { ...state, retry: () => setRevision(value => value + 1) };
}
