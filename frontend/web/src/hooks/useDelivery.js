import { useCallback, useEffect, useRef, useState } from 'react';
import { getUserFacingErrorMessage } from '../utils/apiResponse';
import useOrderStatusSync from './useOrderStatusSync';

import deliveryService from '../services/deliveryService';

import {

  buildEarningsSeries,

  buildPerformanceMetrics,

  computeDeliveryAnalytics,

  mapDeliveryHistory,
  mapDeliveryOffer,

  mapNotifications,

  mapShipmentToDeliveryOrder,

  mapShipmentsToDeliveryOrders,

  mapUserToDeliveryProfile,

} from '../utils/deliveryMapper';






async function loadSafely(loader, fallback = null) {

  try {

    return await loader();

  } catch {

    return fallback;

  }

}



export function useDelivery({ autoLoad = true, assignmentQuery } = {}) {

  const [assignments, setAssignments] = useState([]);
  const [offers, setOffers] = useState([]);
  const [assignmentPage, setAssignmentPage] = useState(null);

  const [history, setHistory] = useState([]);

  const [profile, setProfile] = useState(null);

  const [notifications, setNotifications] = useState([]);

  const [analytics, setAnalytics] = useState(null);
  const [analyticsError, setAnalyticsError] = useState('');

  const [earningsSeries, setEarningsSeries] = useState([]);

  const [performanceMetrics, setPerformanceMetrics] = useState(null);

  const [loading, setLoading] = useState(Boolean(autoLoad));

  const [error, setError] = useState(null);

  const [profileError, setProfileError] = useState(null);

  const [actionLoading, setActionLoading] = useState(false);
  const hasLoadedOnceRef = useRef(false);
  const assignedRequest = useRef(0);

  const refreshAll = useCallback(async ({ silent = false } = {}) => {
    const assignmentRequest = assignmentQuery ? ++assignedRequest.current : null;
    const current = () => assignmentRequest === null || assignmentRequest === assignedRequest.current;
    if (!silent) {
      setLoading(true);
    }
    setError(null);
    setProfileError(null);
    setAnalyticsError('');



    try {
      if (assignmentQuery) {
        const [response, offerResponse] = await Promise.all([
          deliveryService.getMyAssignments(assignmentQuery), deliveryService.getMyOffers(),
        ]);
        if (!current()) return;
        const payload = response?.data ?? response;
        const offerRows = offerResponse?.data ?? offerResponse;
        setAssignments(mapShipmentsToDeliveryOrders(response));
        setOffers(Array.isArray(offerRows) ? offerRows.map(mapDeliveryOffer).filter(Boolean) : []);
        setAssignmentPage(payload?.pagination ? { ...payload.pagination, summary: payload.summary } : null);
        hasLoadedOnceRef.current = true;
        return;
      }

      const [

        assignmentsPayload,
        offersPayload,

        historyPayload,

        profilePayload,

        notificationsPayload,

        analyticsPayload,

      ] = await Promise.all([

        deliveryService.getMyAssignments(),
        deliveryService.getMyOffers(),

        deliveryService.getDeliveryHistory({ page: 1, limit: 100 }),

        deliveryService.getProfile().catch((profileLoadError) => {

          setProfileError(getUserFacingErrorMessage(profileLoadError, 'Failed to load profile'));

          return null;

        }),

        loadSafely(() => deliveryService.getNotifications(), { data: [] }),

        deliveryService.getDeliveryAnalytics().catch(error => {
          setAnalyticsError(getUserFacingErrorMessage(error, 'Unable to load delivery analytics'));
          return null;
        }),

      ]);



      const mappedAssignments = mapShipmentsToDeliveryOrders(assignmentsPayload);
      const mappedOffers = offersPayload?.data ?? offersPayload;

      const mappedHistory = mapDeliveryHistory(historyPayload);

      const mappedProfile = profilePayload

        ? mapUserToDeliveryProfile(profilePayload?.data ?? profilePayload)

        : null;

      const mappedNotifications = mapNotifications(notificationsPayload);



      if (!current()) return;
      setAssignments(mappedAssignments);
      setOffers(Array.isArray(mappedOffers) ? mappedOffers.map(mapDeliveryOffer).filter(Boolean) : []);

      setHistory(mappedHistory);

      setProfile(mappedProfile);

      setNotifications(mappedNotifications);



      const computedAnalytics = computeDeliveryAnalytics(mappedAssignments, mappedHistory);

      const apiAnalytics = analyticsPayload?.data ?? analyticsPayload;

      if (apiAnalytics && typeof apiAnalytics === 'object') {

        setAnalytics({

          today: {

            assignedOrders: apiAnalytics.activeDeliveries ?? computedAnalytics.today.assignedOrders,

            pendingDeliveries: apiAnalytics.activeDeliveries ?? computedAnalytics.today.pendingDeliveries,

            completedDeliveries: apiAnalytics.completedDeliveries ?? computedAnalytics.today.completedDeliveries,

            todaysEarnings: apiAnalytics.todayEarnings ?? computedAnalytics.today.todaysEarnings,

            weeklyEarnings: apiAnalytics.weekEarnings ?? null,
            monthlyEarnings: apiAnalytics.monthEarnings ?? apiAnalytics.earnings ?? computedAnalytics.today.monthlyEarnings,

            averageRating: apiAnalytics.averageRating ?? null,

            successRate: apiAnalytics.completionRate ?? computedAnalytics.today.successRate,

          },

          activityTimeline: computedAnalytics.activityTimeline,

          backend: apiAnalytics,

        });

      } else {

        setAnalytics(computedAnalytics);

      }

      setEarningsSeries(buildEarningsSeries(mappedHistory));

      setPerformanceMetrics(buildPerformanceMetrics(mappedAssignments, mappedHistory));
      hasLoadedOnceRef.current = true;

    } catch (loadError) {

      if (current()) setError(getUserFacingErrorMessage(loadError, 'Failed to load delivery data'));

    } finally {

      if (current() && (!silent || assignmentRequest !== null)) {
        setLoading(false);
      }

    }

  }, [assignmentQuery]);

  useOrderStatusSync(
    () => refreshAll({ silent: true }),
    (event) => Boolean(event?.orderId || event?.logisticsId || event?.shipmentId),
  );

  const refreshProfile = useCallback(async () => {

    setProfileError(null);

    try {

      const profilePayload = await deliveryService.getProfile();

      const mappedProfile = mapUserToDeliveryProfile(profilePayload?.data ?? profilePayload);

      setProfile(mappedProfile);

      return mappedProfile;

    } catch (profileLoadError) {

      const message = getUserFacingErrorMessage(profileLoadError, 'Failed to load profile');

      setProfileError(message);

      return null;

    }

  }, []);



  useEffect(() => {

    if (autoLoad) {

      refreshAll();

    }

  }, [autoLoad, refreshAll]);



  const loadShipment = useCallback(async (shipmentId) => {

    setActionLoading(true);

    setError(null);



    try {

      const payload = await deliveryService.getShipmentDetails(shipmentId);

      return mapShipmentToDeliveryOrder(payload?.data ?? payload);

    } catch (loadError) {

      const message = getUserFacingErrorMessage(loadError, 'Failed to load shipment details');

      setError(message);

      throw new Error(message);

    } finally {

      setActionLoading(false);

    }

  }, []);



  const acceptDelivery = useCallback(

    async (shipmentId) => {

      setActionLoading(true);

      setError(null);

      try {

        await deliveryService.acceptDelivery(shipmentId);

        await refreshAll({ silent: true });

      } catch (actionError) {

        const message = getUserFacingErrorMessage(actionError, 'Failed to accept delivery');

        setError(message);

        throw new Error(message);

      } finally {

        setActionLoading(false);

      }

    },

    [refreshAll]

  );



  const rejectAssignment = useCallback(

    async (shipmentId, payload = {}) => {

      setActionLoading(true);

      setError(null);

      try {

        await deliveryService.rejectAssignment(shipmentId, payload);

        await refreshAll({ silent: true });

      } catch (actionError) {

        const message = getUserFacingErrorMessage(actionError, 'Failed to reject delivery assignment');

        setError(message);

        throw new Error(message);

      } finally {

        setActionLoading(false);

      }

    },

    [refreshAll]

  );

  const acceptOffer = useCallback(async (logisticsId, offerId) => {
    setActionLoading(true);
    setError(null);
    const requestId = `offer-accept-${logisticsId}-${offerId}-${Date.now()}`;
    try {
      await deliveryService.acceptDeliveryOffer(logisticsId, offerId, requestId);
      await refreshAll({ silent: true });
    } catch (actionError) {
      const message = getUserFacingErrorMessage(actionError, 'Failed to accept delivery offer');
      setError(message);
      throw new Error(message);
    } finally {
      setActionLoading(false);
    }
  }, [refreshAll]);

  const rejectOffer = useCallback(async (logisticsId, offerId, payload) => {
    setActionLoading(true);
    setError(null);
    const requestId = `offer-reject-${logisticsId}-${offerId}-${Date.now()}`;
    try {
      await deliveryService.rejectDeliveryOffer(logisticsId, offerId, payload, requestId);
      await refreshAll({ silent: true });
    } catch (actionError) {
      const message = getUserFacingErrorMessage(actionError, 'Failed to reject delivery offer');
      setError(message);
      throw new Error(message);
    } finally {
      setActionLoading(false);
    }
  }, [refreshAll]);



  const pickUpDelivery = useCallback(

    async (shipmentId) => {

      setActionLoading(true);

      setError(null);

      try {

        await deliveryService.pickUpDelivery(shipmentId);

        await refreshAll({ silent: true });

      } catch (actionError) {

        const message = getUserFacingErrorMessage(actionError, 'Failed to mark order as picked up');

        setError(message);

        throw new Error(message);

      } finally {

        setActionLoading(false);

      }

    },

    [refreshAll]

  );



  const startDelivery = useCallback(

    async (shipmentId) => {

      setActionLoading(true);

      setError(null);

      try {

        await deliveryService.startDelivery(shipmentId);

        await refreshAll({ silent: true });

      } catch (actionError) {

        const message = getUserFacingErrorMessage(actionError, 'Failed to start delivery');

        setError(message);

        throw new Error(message);

      } finally {

        setActionLoading(false);

      }

    },

    [refreshAll]

  );



  const markAsDelivered = useCallback(

    async (shipmentId) => {

      setActionLoading(true);

      setError(null);

      try {

        await deliveryService.markAsDelivered(shipmentId);

        await refreshAll({ silent: true });

      } catch (actionError) {

        const message = getUserFacingErrorMessage(actionError, 'Failed to mark delivery as completed');

        setError(message);

        throw new Error(message);

      } finally {

        setActionLoading(false);

      }

    },

    [refreshAll]

  );



  const collectCodPayment = useCallback(

    async (shipmentId, payload) => {

      setActionLoading(true);

      setError(null);

      try {

        await deliveryService.collectCodPayment(shipmentId, payload);

        await refreshAll({ silent: true });

      } catch (actionError) {

        const message = getUserFacingErrorMessage(actionError, 'Failed to collect COD payment');

        setError(message);

        throw new Error(message);

      } finally {

        setActionLoading(false);

      }

    },

    [refreshAll]

  );



  const completeDelivery = useCallback(

    async (shipmentId, payload = {}) => {

      setActionLoading(true);

      setError(null);

      try {

        await deliveryService.completeDelivery(shipmentId, payload);

        await refreshAll({ silent: true });

      } catch (actionError) {

        const message = getUserFacingErrorMessage(actionError, 'Failed to confirm delivery');

        setError(message);

        throw new Error(message);

      } finally {

        setActionLoading(false);

      }

    },

    [refreshAll]

  );



  const updateProfile = useCallback(async (profileData) => {

    setActionLoading(true);

    setProfileError(null);

    try {

      const response = await deliveryService.updateProfile(profileData);

      const mappedProfile = mapUserToDeliveryProfile(response?.data ?? response);

      setProfile(mappedProfile);

      return mappedProfile;

    } catch (actionError) {

      const message = getUserFacingErrorMessage(actionError, 'Failed to update profile');

      setProfileError(message);

      throw new Error(message);

    } finally {

      setActionLoading(false);

    }

  }, []);



  const markNotificationRead = useCallback(async (notificationId) => {

    await deliveryService.markNotificationRead(notificationId);

    setNotifications((current) =>

      current.map((notification) =>

        notification.id === notificationId ? { ...notification, isRead: true, read: true } : notification

      )

    );

  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    await deliveryService.markAllNotificationsRead();
    setNotifications((current) => current.map((notification) => ({ ...notification, isRead: true, read: true })));
  }, []);



  return {

    assignments,
    offers,

    history,

    profile,

    notifications,

    unreadCount: notifications.filter((notification) => !notification.isRead && !notification.read).length,

    analytics,
    analyticsError,

    earningsSeries,

    performanceMetrics,

    loading,

    error,

    profileError,

    actionLoading,
    assignmentPage,

    refreshAll,

    refreshProfile,

    loadShipment,

    acceptDelivery,

    rejectAssignment,
    acceptOffer,
    rejectOffer,

    pickUpDelivery,

    startDelivery,

    markAsDelivered,

    collectCodPayment,

    completeDelivery,

    updateProfile,

    markNotificationRead,

    markAllNotificationsRead,

  };

}



export default useDelivery;

