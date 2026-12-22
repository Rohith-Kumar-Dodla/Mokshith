import { useCallback, useEffect, useRef, useState } from 'react';
import orderService from '../services/orderService';
import { getUserFacingErrorMessage, unwrapApiData } from '../utils/apiResponse';
import { mapBackendOrder } from '../utils/orderMapper';
import useOrderStatusSync from './useOrderStatusSync';

export default function usePurchaseHistory({ view = 'all', page = 1, search = '', status = '', startDate, endDate, customerSummary = false } = {}) {
  const [state, setState] = useState({ orders: [], pages: 1, loading: true, error: '' });
  const request = useRef(0);
  const load = useCallback(async ({ silent = false } = {}) => {
    const id = ++request.current;
    if (!silent) setState(previous => ({ ...previous, loading: true, error: '' }));
    try {
      const response = unwrapApiData(await orderService.getAllOrders({ customerView: view, page, limit: 10, search, status, startDate, endDate, ...(customerSummary && { customerSummary: true }) }));
      const rows = Array.isArray(response) ? response : response?.orders ?? [];
      if (id === request.current) setState({ orders: rows.map(mapBackendOrder).filter(Boolean), pages: response?.pagination?.pages ?? 1, summary: response?.summary, loading: false, error: '' });
    } catch (error) {
      if (id === request.current) setState(previous => ({ ...previous, loading: false, error: getUserFacingErrorMessage(error, 'Unable to load orders.') }));
    }
  }, [view, page, search, status, startDate, endDate, customerSummary]);
  useEffect(() => { load(); return () => { request.current += 1; }; }, [load]);
  useOrderStatusSync(() => load({ silent: true }), event => Boolean(event?.orderId));
  return { ...state, load };
}
