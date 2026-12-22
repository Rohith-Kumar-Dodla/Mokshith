import { useCallback, useEffect, useRef, useState } from 'react';
import productService from '../services/productService';
import { getUserFacingErrorMessage, unwrapApiData } from '../utils/apiResponse';
import { mapBackendProducts } from '../utils/productMapper';

const BATCH_SIZE = 30;
const empty = { products: [], facets: {}, total: null, page: 0, hasMore: false, loading: true, error: '' };

export default function useVendorCatalog(queryKey) {
  const [state, setState] = useState({ ...empty, key: queryKey });
  const pending = useRef(null);
  const load = useCallback(async (page, append = false) => {
    if (append && pending.current) return;
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    setState(previous => append && previous.key === queryKey ? { ...previous, loading: true, error: '' } : { ...empty, key: queryKey });
    const params = new URLSearchParams(queryKey);
    const query = Object.fromEntries(params);
    if (params.has('brand')) query.brand = params.getAll('brand');
    if (query.q) query.search = query.q;
    delete query.q;
    try {
      const payload = unwrapApiData(await productService.getAllProducts({ ...query, discovery: 'vendor', page, limit: BATCH_SIZE }, { signal: controller.signal }));
      if (controller.signal.aborted) return;
      const rows = payload?.products ?? payload;
      if (!Array.isArray(rows)) throw new Error('Unexpected catalogue response.');
      const mapped = mapBackendProducts(rows).filter(product => product.id);
      setState(previous => ({ key: queryKey, products: [...new Map([...(append ? previous.products : []), ...mapped].map(product => [String(product.id), product])).values()],
        facets: payload?.facets || (append ? previous.facets : {}), total: payload?.pagination?.totalItems ?? mapped.length,
        page, hasMore: payload?.pagination?.hasNextPage ?? page < (payload?.pagination?.totalPages ?? 1), loading: false, error: '' }));
    } catch (error) {
      if (!controller.signal.aborted) setState(previous => ({ ...previous, loading: false, error: getUserFacingErrorMessage(error, 'Unable to load products.') }));
    } finally {
      if (pending.current === controller) pending.current = null;
    }
  }, [queryKey]);
  useEffect(() => {
    load(1);
    return () => { pending.current?.abort(); pending.current = null; };
  }, [load]);
  const current = state.key === queryKey ? state : empty;
  return { ...current, loadMore: () => { if (current.hasMore && !current.loading) load(current.page + 1, true); },
    retry: () => load(current.page ? current.page + 1 : 1, Boolean(current.page)) };
}
