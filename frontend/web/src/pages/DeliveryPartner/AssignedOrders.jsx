import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DeliveryCard from '../../components/delivery/DeliveryCard';
import SearchBar from '../../components/delivery/SearchBar';
import FilterPanel from '../../components/delivery/FilterPanel';
import useDelivery from '../../hooks/useDelivery';
import DeliveryOfferCard from '../../components/delivery/DeliveryOfferCard';
import { Paginator } from '../../components/superadmin/OperationsView';

const AssignedOrders = () => {
  const [searchParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const statusFromUrl = searchParams.get('status');
  const [filters, setFilters] = useState({
    status: statusFromUrl || 'all',
    priority: 'all',
    date: '',
  });
  const assignmentQuery = useMemo(() => ({ page, limit: 10, includeHistory: true, search: searchTerm.trim() || undefined, ...filters }), [page, searchTerm, filters]);
  const { assignments, assignmentPage, offers, loading, error, actionLoading, acceptOffer, rejectOffer, refreshAll } = useDelivery({ assignmentQuery });

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshAll({ silent: true });
      }
    }, 30000);

    return () => window.clearInterval(intervalId);
  }, [refreshAll]);
  useEffect(() => {
    if (statusFromUrl) {
      setPage(1);
      setFilters((prev) => ({ ...prev, status: statusFromUrl }));
    }
  }, [statusFromUrl]);

  const handleSearch = (term) => {
    setPage(1);
    setSearchTerm(term);
  };

  const handleFilterChange = (key, value) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleClearFilters = () => {
    setPage(1);
    setFilters({
      status: 'all',
      priority: 'all',
      date: '',
    });
    setSearchTerm('');
  };

  const filteredOrders = assignmentPage ? assignments : assignments.filter((order) => {
    const matchesSearch =
      searchTerm === '' ||
      String(order.id).toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(order.vendor).toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(order.deliveryLocation).toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filters.status === 'all' || order.status === filters.status;
    const matchesPriority = filters.priority === 'all' || order.priority === filters.priority;
    const matchesDate =
      filters.date === '' ||
      String(order.assignedTime || '').startsWith(filters.date);

    return matchesSearch && matchesStatus && matchesPriority && matchesDate;
  });

  const stats = assignmentPage?.summary || {
    total: assignments.length,
    assigned: assignments.filter((o) => o.status === 'assigned').length,
    accepted: assignments.filter((o) => o.status === 'accepted').length,
    pickedUp: assignments.filter((o) => o.status === 'picked_up').length,
    outForDelivery: assignments.filter((o) => o.status === 'out_for_delivery').length,
  };
  const pages = Math.max(1, assignmentPage?.totalPages || 1);
  useEffect(() => {
    if (assignmentPage?.currentPage === page && page > pages) setPage(pages);
  }, [assignmentPage, page, pages]);

  if (loading && assignments.length === 0) {
    return (
      <div className="op-page">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Assigned Deliveries</h1>
          <p className="text-sm text-slate-600 mt-1">Loading assigned orders...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="op-page">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Assigned Deliveries</h1>
          <p className="text-xs sm:text-sm text-red-600 mt-1">{error} <button type="button" onClick={() => refreshAll()}>Try again</button></p>
        </div>
      </div>
    );
  }

  return (
    <div className="op-page">
      <div>
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Assigned Deliveries</h1>
        <p className="text-sm text-slate-600 mt-1">View and manage your assigned orders</p>
      </div>
      {error ? <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

      <div className="op-metric-grid">
        <div className="sa-metric">
          <p className="text-xs sm:text-sm text-gray-600">Total</p>
          <p className="text-lg sm:text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="sa-metric">
          <p className="text-xs sm:text-sm text-gray-600">Assigned</p>
          <p className="text-lg sm:text-2xl font-bold text-blue-600">{stats.assigned}</p>
        </div>
        <div className="sa-metric">
          <p className="text-xs sm:text-sm text-gray-600">Accepted</p>
          <p className="text-lg sm:text-2xl font-bold text-indigo-600">{stats.accepted}</p>
        </div>
        <div className="sa-metric">
          <p className="text-xs sm:text-sm text-gray-600">Picked Up</p>
          <p className="text-lg sm:text-2xl font-bold text-purple-600">{stats.pickedUp}</p>
        </div>
        <div className="sa-metric">
          <p className="text-xs sm:text-sm text-gray-600">Out for Delivery</p>
          <p className="text-lg sm:text-2xl font-bold text-orange-600">{stats.outForDelivery}</p>
        </div>
      </div>

      <div className="dd-partner-tabs" role="group" aria-label="Delivery status">
        {[["all", "All"], ["assigned", "New / Pending"], ["accepted", "Accepted"], ["picked_up", "Picked Up"], ["out_for_delivery", "On the Way"], ["delivered", "Completed"], ["failed", "Cancelled / Failed"]].map(([key, label]) => <button key={key} type="button" aria-pressed={filters.status === key} onClick={() => handleFilterChange('status', key)}>{label}</button>)}
      </div>
      <div className="op-fields grid grid-cols-1 gap-3 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SearchBar
            placeholder="Search by order ID, vendor, or location..."
            onSearch={handleSearch}
            className="w-full"
          />
        </div>
        <FilterPanel
          filters={filters}
          onFilterChange={handleFilterChange}
          onClear={handleClearFilters}
        />
      </div>

      {filteredOrders.length === 0 ? (
        <div className="op-panel p-8 sm:p-12 text-center">
          <p className="text-sm sm:text-base text-gray-500">No orders found</p>
          <p className="text-xs sm:text-sm text-gray-400 mt-2">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="op-delivery-grid">
          {filteredOrders.map((order) => {
            const offer = offers.find(item => item.status === 'OFFERED' && item.logisticsId === order.id);
            return offer ? <DeliveryOfferCard key={order.id} offer={offer} actionLoading={actionLoading}
              onAccept={() => acceptOffer(offer.logisticsId, offer.offerId)}
              onReject={payload => rejectOffer(offer.logisticsId, offer.offerId, payload)} /> : <DeliveryCard key={order.id} order={order} />;
          })}
        </div>
      )}
      <Paginator page={page} pages={pages} total={assignmentPage?.totalItems} loading={loading} onPage={setPage} />
    </div>
  );
};

export default AssignedOrders;
