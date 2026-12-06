import { useCallback, useEffect, useRef, useState } from 'react';
import { getUserFacingErrorMessage } from '../utils/apiResponse';
import notificationService from '../services/notificationService';
import { mapNotifications } from '../utils/deliveryMapper';
import { useRealtimeRefresh } from './useOrderStatusSync';

const NOTIFICATION_EVENTS = ['notification'];
export function useNotifications({ autoLoad = true, page = 1, limit = 20, read, category } = {}) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(Boolean(autoLoad));
  const [error, setError] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const latestRequest = useRef(0);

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
    if (autoLoad) {
      refreshNotifications();
    }
  }, [autoLoad, refreshNotifications]);

  const markAsRead = useCallback(async (notificationId) => {
    await notificationService.markAsRead(notificationId);
    await refreshNotifications();
  }, [refreshNotifications]);

  const markAllAsRead = useCallback(async () => {
    await notificationService.markAllAsRead();
    await refreshNotifications();
  }, [refreshNotifications]);

  return {
    notifications,
    unreadCount,
    loading,
    error,
    refreshNotifications,
    markAsRead,
    markAllAsRead,
  };
}

export default useNotifications;
