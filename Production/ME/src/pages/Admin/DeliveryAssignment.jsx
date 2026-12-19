import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { FiTruck, FiUser, FiMapPin, FiClock, FiCheck, FiRefreshCw } from 'react-icons/fi';
import { Paginator, Summary } from '../../components/superadmin/OperationsView';
import useOrderStatusSync from '../../hooks/useOrderStatusSync';
import { useRealtimeRefresh } from '../../hooks/useOrderStatusSync';
import '../../layouts/superAdmin.css';
import PageHeader from '../../components/admin/PageHeader';
import Card from '../../components/admin/Card';
import StatusBadge from '../../components/admin/StatusBadge';
import SearchBar from '../../components/admin/SearchBar';
import Modal from '../../components/admin/Modal';
import useDeliveryAssignment from '../../hooks/useDeliveryAssignment';
import deliveryService from '../../services/deliveryService';
import orderService from '../../services/orderService';
import { mapAdminDeliveryQueue } from '../../utils/adminDeliveryMapper';

const locationEvents = ['locationUpdate'];
const dateFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' });

const DeliveryAssignment = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const superAdmin = useLocation().pathname.startsWith('/super-admin/');
  const tabFromUrl = searchParams.get('tab');
  const [searchTerm, setSearchTerm] = useState(() => searchParams.get('orderId') || '');
  const [activeTab, setActiveTab] = useState(
    ['unassigned', 'active', 'completed', 'partners'].includes(tabFromUrl) ? tabFromUrl : 'unassigned'
  );
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [deliveryAmount, setDeliveryAmount] = useState('');
  const [offerHistory, setOfferHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [assignmentError, setAssignmentError] = useState('');
  const [distanceLoading, setDistanceLoading] = useState(false);
  const [distanceError, setDistanceError] = useState('');
  const [routeDistance, setRouteDistance] = useState(null);
  const [reassignmentReason, setReassignmentReason] = useState('');
  const [partnerSearch, setPartnerSearch] = useState('');
  const [area, setArea] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);
  const [partnerDetails, setPartnerDetails] = useState(null);
  const [tracking, setTracking] = useState(null);
  const sending = useRef(false);
  const offerKey = useRef(null);
  const portal = superAdmin ? '/super-admin' : '/admin';

  const {
    unassignedItems,
    activeDeliveries,
    history,
    partners,
    loading,
    actionLoading,
    error,
    refreshAll,
    sendOffer,
  } = useDeliveryAssignment({ receiving: true, orderId: searchParams.get('orderId') || undefined });
  useOrderStatusSync(() => refreshAll({ silent: true }), (event) => Boolean(event?.orderId));
  const trackingId = tracking?.id;

  const refreshTracking = useCallback(() => {
    if (trackingId) deliveryService.getShipmentDetails(trackingId).then((body) => {
      const latest = mapAdminDeliveryQueue([body?.data ?? body])[0];
      setTracking((previous) => previous?.id === latest?.id ? { ...previous, ...latest } : previous);
    }).catch(() => {});
  }, [trackingId]);

  useRealtimeRefresh(locationEvents, refreshTracking, (event) => event?.deliveryId === trackingId);
  useEffect(() => {
    if (!trackingId) return;
    refreshTracking();
    const timer = setInterval(() => { if (!document.hidden) refreshTracking(); }, 30000);
    return () => clearInterval(timer);
  }, [trackingId, refreshTracking]);
  useEffect(() => {
    const timer = setInterval(() => { if (!document.hidden) refreshAll({ silent: true }); }, 90000);
    return () => clearInterval(timer);
  }, [refreshAll]);

  useEffect(() => {
    const next = searchParams.get('tab');
    if (['unassigned', 'active', 'completed', 'partners'].includes(next) && next !== activeTab) {
      setActiveTab(next);
    }
  }, [searchParams, activeTab]);

  const availablePartners = partners.filter((partner) => partner.status === 'active');
  const isInitialLoad =
    loading &&
    unassignedItems.length === 0 &&
    activeDeliveries.length === 0 &&
    history.length === 0 &&
    partners.length === 0;

  const selectTab = (id) => {
    setActiveTab(id);
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (id === 'unassigned') next.delete('tab');
    else next.set('tab', id);
    setSearchParams(next, { replace: true });
  };

  const tabItems = {
    unassigned: unassignedItems,
    active: activeDeliveries,
    completed: history,
  };

  const currentItems = (tabItems[activeTab] || []).filter((order) => {
    const term = searchTerm.toLowerCase();
    return (!area || order.area === area)
      && (!dateFilter || (order.completedAt || order.date) && dateFormat.format(new Date(order.completedAt || order.date)) === dateFilter)
      && (
      String(order.id).toLowerCase().includes(term) ||
      String(order.orderId || '').toLowerCase().includes(term) ||
      String(order.vendor).toLowerCase().includes(term)
    );
  });

  const pages = Math.max(1, Math.ceil(currentItems.length / 12));
  const visiblePage = Math.min(page, pages);
  const visibleOrders = currentItems.slice((visiblePage - 1) * 12, visiblePage * 12);
  const visibleAreas = [...new Set((tabItems[activeTab] || []).map((entry) => entry.area).filter(Boolean))].sort();
  const assignablePartners = availablePartners.filter((partner) => (partner.name + ' ' + partner.area).toLowerCase().includes(partnerSearch.toLowerCase()));

  const filteredPartners = partners.filter((partner) => {
    const term = searchTerm.toLowerCase();
    return (
      String(partner.name || '').toLowerCase().includes(term) ||
      String(partner.phone || '').toLowerCase().includes(term) ||
      String(partner.id || '').toLowerCase().includes(term)
    );
  });

  const handleAssignDelivery = async (order) => {
    setSelectedOrder(order);
    setSelectedPartner(null);
    setPartnerSearch('');
    setReassignmentReason('');
    offerKey.current = null;
    setDeliveryAmount(order.deliveryAmount || '');
    setOfferHistory([]);
    setAssignmentError('');
    setRouteDistance(order.distanceKm ?? null);
    setDistanceError('');
    setIsAssignModalOpen(true);
    if (order.needsShipment) {
      setDistanceLoading(true);
      try {
        await deliveryService.createShipment(order.orderId);
        const refreshed = mapAdminDeliveryQueue(await deliveryService.getDeliveryQueue());
        const shipment = refreshed.find((entry) => String(entry.orderId) === String(order.orderId));
        if (shipment) setSelectedOrder({ ...order, ...shipment, needsShipment: false });
        else throw new Error('Delivery record could not be resolved.');
      } catch (error) {
        setDistanceError(error?.message || 'Warehouse or customer coordinates are unavailable.');
      } finally {
        setDistanceLoading(false);
      }
    }
  };

  useEffect(() => {
    if (!selectedOrder?.id || selectedOrder.needsShipment) return undefined;
    let active = true;
    setDistanceLoading(true);
    setDistanceError('');
    deliveryService.getDeliveryDistance(selectedOrder.id)
      .then((payload) => {
        if (!active) return;
        const route = payload?.data ?? payload;
        setRouteDistance(route?.distance ?? null);
      })
      .catch((error) => {
        if (active) {
          setRouteDistance(null);
          setDistanceError(error?.response?.data?.message || error?.message || 'Customer delivery coordinates unavailable.');
        }
      })
      .finally(() => { if (active) setDistanceLoading(false); });
    return () => { active = false; };
  }, [selectedOrder?.id, selectedOrder?.needsShipment]);

  useEffect(() => {
    if (!selectedOrder?.id || selectedOrder.needsShipment) return undefined;
    let active = true;
    setHistoryLoading(true);
    deliveryService.getOfferHistory(selectedOrder.id)
      .then((payload) => {
        if (active) setOfferHistory(payload?.data ?? payload ?? []);
      })
      .catch(() => {
        if (active) setOfferHistory([]);
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });
    return () => { active = false; };
  }, [selectedOrder]);

  const handleConfirmAssignment = async () => {
    if (!selectedOrder || !selectedPartner || sending.current) return;
    sending.current = true;
    try {
      const response = await orderService.getOrderById(selectedOrder.orderId);
      const latest = (response?.data ?? response)?.receiving;
      if (!latest?.eligible) {
        setAssignmentError('The current order, payment or warehouse receiving status does not allow assignment.');
        return;
      }
      offerKey.current ||= crypto.randomUUID();
      await sendOffer(selectedOrder, selectedPartner.id, deliveryAmount, activeTab === 'active', reassignmentReason.trim(), offerKey.current);
      setIsAssignModalOpen(false);
      setSelectedOrder(null);
      setSelectedPartner(null);
    } catch (error) {
      setAssignmentError(error?.message || 'Assignment failed. Please retry.');
    } finally {
      sending.current = false;
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title="Delivery Assignment"
        subtitle="Delivery partners, warehouse readiness, and fulfillment progress"
        actions={
          <button
            type="button"
            onClick={() => refreshAll({ silent: !isInitialLoad })}
            disabled={loading}
            className="sa-action"
          >
            <FiRefreshCw size={16} />
            Refresh
          </button>
        }
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <Summary label="Delivery overview" items={[
        ['Total partner accounts', partners.length], ['Active partner accounts', availablePartners.length],
        ['Active accounts with assignments', availablePartners.filter((row) => row.currentDeliveries > 0).length],
        ['Unassigned and eligible', unassignedItems.filter((row) => row.receiving?.eligible).length],
        ['Offers awaiting acceptance', activeDeliveries.filter((row) => row.currentOffer?.status === 'OFFERED').length],
        ['Active deliveries', activeDeliveries.length], ['Completed deliveries', history.filter((row) => ['DELIVERED', 'COMPLETED'].includes(row.backendStatus)).length],
        ['Delivery exceptions', unassignedItems.filter((row) => row.isRejectedAssignment).length + history.filter((row) => row.backendStatus === 'FAILED').length],
      ]} />

      <div className="dd-delivery-tabs" role="group" aria-label="Delivery queues">
        {[
          { id: 'unassigned', label: 'Unassigned Orders', count: unassignedItems.length },
          { id: 'active', label: 'Active Deliveries', count: activeDeliveries.length },
          { id: 'completed', label: 'Completed Deliveries', count: history.length },
          { id: 'partners', label: 'Delivery Partners', count: partners.length },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => selectTab(tab.id)}
            className="sa-action"
            aria-pressed={activeTab === tab.id}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {activeTab === 'partners' ? (
        <Card className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">All Delivery Partners</h2>
            <span className="text-xs sm:text-sm font-medium text-gray-600">{filteredPartners.length} partners</span>
          </div>
          <div className="mb-4">
            <SearchBar
              placeholder="Search delivery partners..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onClear={() => setSearchTerm('')}
            />
          </div>
          {loading && partners.length === 0 ? (
            <p className="text-sm text-gray-500">Loading partners...</p>
          ) : filteredPartners.length === 0 ? (
            <p className="text-sm text-gray-500">No delivery partners found.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {filteredPartners.map((partner) => (
                <Card key={partner.id} className="dd-delivery-card hover:shadow-md transition-shadow p-3 sm:p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm sm:text-base font-bold flex-shrink-0">
                        {partner.profileImage ? <img src={partner.profileImage} alt="" className="size-full rounded-full object-cover" /> : (partner.name || '?').charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-sm sm:text-base font-semibold text-gray-900">{partner.name}</h3>
                        <p className="text-xs text-gray-500">{partner.phone || '—'}</p>
                      </div>
                    </div>
                    <StatusBadge status={partner.status} />
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <FiMapPin size={12} />
                    <span>{partner.area}</span>
                  </div>
                  <p className="mt-2 text-sm">{partner.currentDeliveries} active assignments · {partner.totalDeliveries ?? '—'} completed</p>
                  <button className="sa-action mt-2" type="button" onClick={() => setPartnerDetails(partner)}>View partner<span className="sr-only"> {partner.name}</span></button>
                </Card>
              ))}
            </div>
          )}
        </Card>
      ) : (
      <Card className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900">
            {activeTab === 'unassigned' && 'Unassigned Orders'}
            {activeTab === 'active' && 'Active Deliveries'}
            {activeTab === 'completed' && 'Completed Deliveries'}
          </h2>
          <div className="flex items-center gap-2">
            <FiTruck size={16} className="text-orange-500" />
            <span className="text-xs sm:text-sm font-medium text-gray-600">
              {loading ? 'Loading...' : `${currentItems.length} records`}
            </span>
          </div>
        </div>

        <div className="mb-4">
          <SearchBar
            placeholder="Search orders..."
            value={searchTerm}
            onChange={(e) => { setPage(1); setSearchTerm(e.target.value); }}
            onClear={() => setSearchTerm('')}
          />
        </div>

        <div className="sa-ops-toolbar mb-4">
          <label>Delivery area<select value={area} onChange={(event) => { setPage(1); setArea(event.target.value); }}>
            <option value="">All areas</option>{visibleAreas.map((name) => <option key={name}>{name}</option>)}
          </select></label>
          <label>{activeTab === 'completed' ? 'Completion date (IST)' : 'Order date (IST)'}<input type="date" value={dateFilter}
            onChange={(event) => { setPage(1); setDateFilter(event.target.value); }} /></label>
        </div>
        {isInitialLoad ? (
          <div className="text-center py-8 sm:py-12">
            <p className="text-sm sm:text-base text-gray-500">Loading delivery data...</p>
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {visibleOrders.map((order) => (
              <div key={`${order.id}-${order.orderId}`} className="dd-delivery-card p-3 sm:p-4 border rounded-lg transition-colors">
                <div className="dd-delivery-record flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 sm:gap-3 mb-2">
                      <h3 className="text-sm sm:text-base font-bold text-gray-900">
                        {String(order.orderId || order.id).slice(-8).toUpperCase()}
                      </h3>
                      <StatusBadge status={order.status} />
                    </div>
                    <p className="text-xs sm:text-sm text-gray-700">{order.vendor}</p>
                    <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-2 text-xs sm:text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <FiMapPin size={12} />
                        <span>{order.area}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <FiTruck size={12} />
                        <span>{order.items} items</span>
                      </div>
                      {order.date && (
                        <div className="flex items-center gap-1">
                          <FiClock size={12} />
                          <span>{new Date(order.date).toLocaleDateString('en-IN')}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <FiUser size={12} />
                        <span>
                          Assigned Partner:{' '}
                          {order.assignedPartnerLabel || order.deliveryPartnerName || 'Unassigned'}
                        </span>
                      </div>
                      {order.distanceKm !== null && order.distanceKm !== undefined ? <span>Straight-line distance {order.distanceKm} {order.distanceUnit}</span> : <span>Distance unavailable</span>}
                      {order.rejectionCount > 0 ? <span className="font-semibold text-red-700">Rejected: {order.rejectionCount}</span> : null}
                    </div>
                    {order.paymentMethod && <p className="mt-2 text-sm">Payment {order.paymentMethod} · {order.paymentStatus || 'Status unavailable'}</p>}
                    {order.completedAt && <p className="mt-1 text-sm">Completed {dateFormat.format(new Date(order.completedAt))}</p>}
                    {order.updatedAt && <p className="mt-1 text-xs">Updated {new Date(order.updatedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</p>}
                    {order.isRejectedAssignment && (
                      <p className="text-xs text-red-700 mt-2 font-medium">
                        Delivery Partner Rejected
                        {order.rejectionReason ? ` — ${order.rejectionReason}` : ''}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-lg sm:text-2xl font-bold text-gray-900">₹{Number(order.amount || 0).toLocaleString('en-IN')}</p>
                    <div className="mt-2 flex flex-wrap justify-end gap-2">
                      <Link className="sa-action" to={portal + '/orders?orderId=' + encodeURIComponent(order.orderId)}>View order</Link>
                      {activeTab === 'active' && <button type="button" className="sa-action" onClick={() => setTracking(order)}>View delivery</button>}
                    </div>
                    {(activeTab === 'unassigned' || (activeTab === 'active' && order.backendStatus === 'ASSIGNED')) && (order.receiving && !order.receiving.eligible ? (
                      <div className="mt-2 text-sm">
                        <p>{order.receiving.managed && !order.receiving.fullyReceived ? 'Warehouse receiving incomplete' : 'Assignment unavailable'}</p>
                        <Link className="text-blue-700 underline" to={portal + '/supplier-allocation?orderId=' + encodeURIComponent(order.orderId)}>Go to Supplier Allocation</Link>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleAssignDelivery(order)}
                        className="mt-2 inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 h-10 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs sm:text-sm"
                      >
                        <FiTruck size={14} />
                        <span>
                          {order.isRejectedAssignment || activeTab === 'unassigned'
                            ? 'Assign Delivery Partner'
                            : 'Reassign'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!isInitialLoad && currentItems.length === 0 && (
          <div className="text-center py-8 sm:py-12">
            <FiTruck size={36} className="text-gray-300 mx-auto mb-4" />
            <p className="text-sm sm:text-base text-gray-500">
              {activeTab === 'unassigned' && 'All orders have been assigned'}
              {activeTab === 'active' && 'No active deliveries'}
              {activeTab === 'completed' && 'No completed deliveries yet'}
            </p>
          </div>
        )}
        <Paginator page={visiblePage} pages={pages} loading={loading} onPage={setPage} />
      </Card>
      )}


      <Modal presentation="drawer" isOpen={Boolean(partnerDetails)} title="Delivery partner" onClose={() => setPartnerDetails(null)}>
        {partnerDetails && <dl className="space-y-2 text-sm">
          <div><dt className="font-semibold">Name</dt><dd>{partnerDetails.name}</dd></div>
          <div><dt className="font-semibold">Registered mobile</dt><dd>{partnerDetails.phone || 'Unavailable'}</dd></div>
          <div><dt className="font-semibold">Service area</dt><dd>{partnerDetails.area}</dd></div>
          <div><dt className="font-semibold">Vehicle</dt><dd>{partnerDetails.vehicle}</dd></div>
          <div><dt className="font-semibold">Account status</dt><dd>{partnerDetails.status}</dd></div>
          <div><dt className="font-semibold">Workload</dt><dd>{partnerDetails.currentDeliveries} active · {partnerDetails.totalDeliveries ?? '—'} completed · {partnerDetails.failedDeliveries ?? '—'} failed</dd></div>
          <p>Online presence and partner-declared availability are unavailable.</p>
        </dl>}
      </Modal>
      <Modal presentation="drawer" isOpen={Boolean(tracking)} title="Delivery tracking" onClose={() => setTracking(null)}>
        {tracking && <div className="space-y-3">
          <StatusBadge status={tracking.status} />
          <p className="text-sm">{tracking.assignedPartnerLabel} · {tracking.area}</p>
          {Number.isFinite(tracking.location?.lat) && Number.isFinite(tracking.location?.lng) && tracking.locationUpdatedAt
            ? <div className="space-y-1 text-sm">
              <p>Last reported coordinates {tracking.location.lat.toFixed(5)}, {tracking.location.lng.toFixed(5)}</p>
              <p>Reported {new Date(tracking.locationUpdatedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST
                {Date.now() - Date.parse(tracking.locationUpdatedAt) > 300000 && ' · Stale'}</p>
            </div> : <p className="text-sm">Live location is unavailable for this delivery.</p>}
          <Link className="sa-action" to={portal + '/orders?orderId=' + encodeURIComponent(tracking.orderId)}>View order</Link>
        </div>}
      </Modal>
      <Modal
        presentation="drawer"
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        title={activeTab === 'active' ? 'Send Replacement Offer' : 'Send Delivery Offer'}
        size="md"
      >
        {selectedOrder && (
          <div className="space-y-4 sm:space-y-6">
            <div className="p-3 sm:p-4 bg-gray-50 rounded-lg">
              <h3 className="text-sm sm:text-base font-bold text-gray-900">
                {String(selectedOrder.orderId || selectedOrder.id).slice(-8).toUpperCase()}
              </h3>
              <p className="text-xs sm:text-sm text-gray-600">{selectedOrder.vendor}</p>
              <p className="text-xs text-gray-500 mt-1">{selectedOrder.area} • {selectedOrder.items} items</p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-gray-600">
                <span>Straight-line distance<strong className="block text-sm text-gray-900">{distanceLoading ? 'Calculating...' : routeDistance == null ? 'Unavailable' : `${routeDistance} KM`}</strong></span>
                <span>Rejected<strong className="block text-sm text-gray-900">{selectedOrder.rejectionCount || 0}</strong></span>
              </div>
              {distanceError && <p className="mt-2 text-xs text-red-700">{distanceError}</p>}
              {selectedOrder.rejectionCount >= 3 ? <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"><strong>Delivery requires attention.</strong><br />{selectedOrder.rejectionCount} partners have rejected this order. Increase the amount before sending a replacement offer.</div> : null}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search eligible delivery partner
                <input className="block w-full rounded border p-2" value={partnerSearch} onChange={(event) => setPartnerSearch(event.target.value)} />
              </label>
              <div className="space-y-2 sm:space-y-3">
                {assignablePartners.map((partner) => (
                  <div
                    key={partner.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => { setSelectedPartner(partner); offerKey.current = null; }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault(); setSelectedPartner(partner); offerKey.current = null;
                      }
                    }}
                    className={`p-3 sm:p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedPartner?.id === partner.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs sm:text-sm font-bold flex-shrink-0">
                          {partner.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs sm:text-sm font-medium text-gray-900">{partner.name}</p>
                          <p className="text-xs text-gray-600">{partner.vehicle}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-2 text-xs sm:text-sm text-gray-600">
                      <span>Current: {partner.currentDeliveries}</span>
                      <span>Area: {partner.area}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="delivery-amount" className="block text-sm font-medium text-gray-700 mb-1">Delivery amount (INR)</label>
              <input id="delivery-amount" type="number" min="1" step="0.01" value={deliveryAmount} onChange={(event) => { setDeliveryAmount(event.target.value); offerKey.current = null; }} placeholder="Enter amount" className="w-full min-h-[44px] rounded-lg border border-gray-200 px-3 text-sm" />
              <p className="mt-1 text-xs text-gray-500">Set the delivery amount based on the calculated distance. The backend validates both the amount and route.</p>
            </div>

            {activeTab === 'active' && <label className="grid gap-1 text-sm">Reason for replacing the offer
              <textarea maxLength={500} value={reassignmentReason} onChange={(event) => { setReassignmentReason(event.target.value); offerKey.current = null; }}
                className="rounded border p-2" />
            </label>}
            <div className="rounded-lg border border-gray-200 p-3">
              <h4 className="text-sm font-semibold text-gray-900">Delivery offer history</h4>
              {historyLoading ? <p className="mt-2 text-xs text-gray-500">Loading history...</p> : offerHistory.length === 0 ? <p className="mt-2 text-xs text-gray-500">No offer attempts yet.</p> : <div className="mt-2 space-y-2">{offerHistory.map((offer) => <div key={offer._id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-xs"><span>Attempt {offer.attemptNumber} · {offer.deliveryPartnerId?.name || 'Partner'}</span><span className="font-semibold">₹{Number(offer.deliveryAmount || 0).toLocaleString('en-IN')} · {offer.status}</span>{offer.rejectionReason ? <span className="w-full text-red-700">{offer.rejectionReason}</span> : null}</div>)}</div>}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
              {assignmentError && <div role="alert" className="mr-auto self-center text-sm text-red-700">{assignmentError}</div>}
              <button
                type="button"
                onClick={() => setIsAssignModalOpen(false)}
                className="px-4 sm:px-6 py-2.5 h-12 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAssignment}
                disabled={!selectedPartner || !deliveryAmount || Number(deliveryAmount) <= 0 || actionLoading || distanceLoading || (activeTab === 'active' && !reassignmentReason.trim())}
                className="px-4 sm:px-6 py-2.5 h-12 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <FiCheck size={14} className="inline mr-1 sm:mr-2" />
                {actionLoading ? 'Saving...' : 'Confirm'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DeliveryAssignment;
