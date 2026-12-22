import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getUserFacingErrorMessage } from '../utils/apiResponse';
import orderService from '../services/orderService';
import { computeOrderStats, mapBackendOrder } from '../utils/orderMapper';
import useOrderStatusSync from './useOrderStatusSync';

function extractOrdersPayload(response) {
  const payload = response?.data ?? response;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.orders)) return payload.orders;
  return [];
}

export function useOrders({ autoLoad = true } = {}) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(autoLoad);
  const [error, setError] = useState(null);
  const latestRequest = useRef(0);

  const loadOrders = useCallback(async ({ silent = false } = {}) => {
    const request = ++latestRequest.current;
    if (!silent) setLoading(true);
    setError(null);

    try {
      const response = await orderService.getAllOrders();
      const mappedOrders = extractOrdersPayload(response)
        .map(mapBackendOrder)
        .filter(Boolean);
      if (request === latestRequest.current) setOrders(mappedOrders);
      return mappedOrders;
    } catch (loadError) {
      if (request === latestRequest.current) {
        if (!silent) setOrders([]);
        setError(getUserFacingErrorMessage(loadError, 'Failed to load orders'));
      }
      return [];
    } finally {
      if (request === latestRequest.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoLoad) {
      loadOrders();
    }
  }, [autoLoad, loadOrders]);

  useOrderStatusSync(() => loadOrders({ silent: true }), (event) => Boolean(event?.orderId));

  const stats = useMemo(() => computeOrderStats(orders), [orders]);

  return {
    loading,
    error,
    orders,
    stats,
    loadOrders,
  };
}

export function useOrderDetails(orderId, { autoLoad = true } = {}) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(Boolean(autoLoad && orderId));
  const [error, setError] = useState(null);
  const latestRequest = useRef(0);

  const loadOrder = useCallback(async ({ silent = false } = {}) => {
    const request = ++latestRequest.current;
    if (!orderId) {
      setOrder(null);
      setLoading(false);
      return null;
    }

    if (!silent) setLoading(true);
    setError(null);

    try {
      const response = await orderService.getOrderById(orderId);
      const payload = response?.data ?? response;
      const mappedOrder = mapBackendOrder(payload);
      if (request === latestRequest.current) setOrder(mappedOrder);
      return mappedOrder;
    } catch (loadError) {
      if (request === latestRequest.current) {
        if (!silent) setOrder(null);
        setError(getUserFacingErrorMessage(loadError, 'Failed to load order'));
      }
      return null;
    } finally {
      if (request === latestRequest.current) setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    if (autoLoad) {
      loadOrder();
    }
  }, [autoLoad, loadOrder]);

  useOrderStatusSync(
    () => loadOrder({ silent: true }),
    (event) => Boolean(orderId && event?.orderId && String(event.orderId) === String(orderId)),
  );

  return {
    loading,
    error,
    order,
    loadOrder,
  };
}

export default useOrders;
