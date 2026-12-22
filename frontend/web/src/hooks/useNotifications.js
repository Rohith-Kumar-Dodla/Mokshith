import { useCallback, useEffect, useRef, useState } from 'react';
import { getUserFacingErrorMessage } from '../utils/apiResponse';
import notificationService from '../services/notificationService';
import { mapNotifications } from '../utils/deliveryMapper';
import { useRealtimeRefresh } from './useOrderStatusSync';

const NOTIFICATION_EVENTS = ['notification', 'notifications:read'];
const inboxChanged = 'dailydropp:notifications-updated';
export function useNotifications({ autoLoad = true, page = 1, limit = 10, read, category } = {}) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(Boolean(autoLoad));
  const [error, setError] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pagination, setPagination] = useState(null);
  const latestRequest = useRef(0);
  const source = useRef(Symbol('notification inbox'));

  const refreshNotifications = useCallback(async () => {
    const request = ++latestRequest.current;
    setLoading(true);
    setError(null);
    try {
      const [payload, countPayload] = await Promise.all([notificationService.getNotifications({ page, limit, read, category }), notificationService.getUnreadCount()]);
      if (request !== latestRequest.current) return;
      const body = payload?.data ?? payload;
      const countBody = countPayload?.data ?? countPayload;
      setNotifications(mapNotifications(body?.notifications || body));
      setPagination(body?.pagination || null);
      setUnreadCount(Number(countBody?.unreadCount ?? body?.unreadCount ?? 0));
    } catch (loadError) {
      if (request !== latestRequest.current) return;
      setError(getUserFacingErrorMessage(loadError, 'Failed to load notifications'));
      setNotifications([]);
    } finally {
      if (request === latestRequest.current) setLoading(false);
    }
  }, [page, limit, read, category]);

  useRealtimeRefresh(NOTIFICATION_EVENTS, refreshNotifications);

  useEffect(() => {
    const token = source.current;
    const sync = (event) => { if (autoLoad && event.detail !== token) refreshNotifications(); };
    window.addEventListener(inboxChanged, sync);
    return () => {
      latestRequest.current++;
      window.removeEventListener(inboxChanged, sync);
    };
  }, [autoLoad, refreshNotifications]);

  useEffect(() => {
    if (!autoLoad) return;
    refreshNotifications();
    const timer = setInterval(() => { if (!document.hidden) refreshNotifications(); }, 120000);
    const visible = () => { if (!document.hidden) refreshNotifications(); };
    document.addEventListener('visibilitychange', visible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', visible);
    };
  }, [autoLoad, refreshNotifications]);

  const markAsRead = useCallback(async (notificationId) => {
    await notificationService.markAsRead(notificationId);
    window.dispatchEvent(new CustomEvent(inboxChanged, { detail: source.current }));
    await refreshNotifications();
  }, [refreshNotifications]);

  const markAllAsRead = useCallback(async () => {
    await notificationService.markAllAsRead();
    window.dispatchEvent(new CustomEvent(inboxChanged, { detail: source.current }));
    await refreshNotifications();
  }, [refreshNotifications]);

  return {
    notifications,
    unreadCount,
    pagination,
    loading,
    error,
    refreshNotifications,
    markAsRead,
    markAllAsRead,
  };
}

export default useNotifications;
