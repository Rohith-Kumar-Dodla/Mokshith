import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiBell, FiPackage, FiTruck, FiClock, FiCheckCircle, FiDollarSign } from 'react-icons/fi';
import DeliveryOfferCard from '../../components/delivery/DeliveryOfferCard';
import DeliveryCard from '../../components/delivery/DeliveryCard';
import TimelineTracker from '../../components/delivery/TimelineTracker';
import StatusBadge from '../../components/delivery/StatusBadge';
import useDelivery from '../../hooks/useDelivery';

const money = (value) => value != null && Number.isFinite(Number(value)) ? `₹${Number(value).toLocaleString('en-IN')}` : 'Unavailable';
const display = (value) => value || 'Unavailable';

const DeliveryDashboard = () => {
  const { assignments = [], offers = [], history = [], profile, analytics, analyticsError, loading, error, actionLoading, acceptOffer, rejectOffer } = useDelivery();
  const pendingOffers = offers.filter((offer) => offer.status === 'OFFERED');
  const activeDelivery = assignments.find((delivery) => ['accepted', 'picked_up', 'out_for_delivery', 'delivered'].includes(delivery.status));
  const summary = analyticsError ? null : analytics?.backend;
  const pending = summary?.statusBreakdown?.filter(({ _id }) => ['PENDING', 'ASSIGNED'].includes(_id)).reduce((sum, row) => sum + row.count, 0);
  const metrics = [
    ['Total Orders', summary?.totalDeliveries, FiPackage],
    ['Active Orders', summary && pending != null ? summary.activeDeliveries - pending : null, FiTruck],
    ['Pending Orders', pending, FiClock],
    ['Completed Orders', summary?.completedDeliveries, FiCheckCircle],
    ['Total Earnings', money(summary?.totalEarnings), FiDollarSign],
  ];
  const recent = [...new Map([...assignments, ...history].map(item => [item.id, item])).values()]
    .sort((a, b) => new Date(b.raw?.updatedAt || b.assignedTime || b.date || 0) - new Date(a.raw?.updatedAt || a.assignedTime || a.date || 0)).slice(0, 3);

  if (loading && !analytics) return <div className="space-y-4"><div className="h-8 w-2/3 animate-pulse rounded bg-gray-200" /><div className="h-40 animate-pulse rounded-xl bg-gray-200" /><div className="h-32 animate-pulse rounded-xl bg-gray-200" /></div>;

  return (
    <div className="op-page">
      <header className="op-page-heading">
        <div><h1>{profile?.name || 'Delivery Partner'}</h1><p>Here is what needs your attention today.</p></div>
        <Link aria-label="View Assigned Orders" to="/delivery/assigned-orders" className="sa-button"><FiTruck /> View Assigned Orders ({assignments.length}) <FiArrowRight /></Link>
      </header>

      {error ? <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
      {analyticsError && <p role="alert" className="text-sm text-red-700">{analyticsError}</p>}

      <section aria-label="Delivery overview" className="dd-partner-metrics">
        {metrics.map(([label, value, Icon]) => <article className="op-panel dd-partner-metric" key={label}><span className="dd-partner-icon"><Icon /></span><p>{label}</p><strong>{value ?? 'Unavailable'}</strong></article>)}
      </section>
      {pendingOffers.length > 0 ? <section aria-labelledby="pending-offers" className="space-y-3"><div className="flex items-end justify-between gap-3"><div><h2 id="pending-offers" className="text-lg font-bold text-gray-900">Pending offers</h2><p className="text-sm text-gray-600">Review the server-provided route and earnings before responding.</p></div><Link to="/delivery/assigned-orders" className="text-sm font-semibold text-blue-600">View all</Link></div><div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{pendingOffers.slice(0, 2).map((offer) => <DeliveryOfferCard key={offer.offerId || offer._id} offer={offer} actionLoading={actionLoading} onAccept={() => acceptOffer(offer.logisticsId, offer.offerId || offer._id)} onReject={(payload) => rejectOffer(offer.logisticsId, offer.offerId || offer._id, payload)} />)}</div></section> : <section className="rounded-xl border border-dashed border-gray-300 bg-white p-5 text-center"><FiBell className="mx-auto mb-2 text-gray-400" /><p className="font-semibold text-gray-800">No pending offers</p><p className="mt-1 text-sm text-gray-500">New assignments will appear here when available.</p></section>}

      <section aria-labelledby="active-delivery"><div className="mb-3 flex items-end justify-between gap-3"><div><h2 id="active-delivery" className="text-lg font-bold text-gray-900">Active delivery</h2><p className="text-sm text-gray-600">Your next valid action is available from the details page.</p></div><Link to="/delivery/assigned-orders" className="text-sm font-semibold text-blue-600">All deliveries</Link></div>{activeDelivery ? <div className="op-panel p-4 sm:p-5"><div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-blue-600">Order reference</p><h3 className="mt-1 text-lg font-bold text-gray-900">{activeDelivery.orderRef || activeDelivery.id}</h3><p className="text-sm text-gray-600">{display(activeDelivery.customerName || activeDelivery.vendor)}</p></div><StatusBadge status={activeDelivery.status} /></div><div className="mt-4 grid grid-cols-1 gap-3 text-sm min-[480px]:grid-cols-3"><div><p className="text-gray-500">Pickup</p><p className="font-medium">{display(activeDelivery.pickupLocation)}</p></div><div><p className="text-gray-500">Estimated delivery</p><p className="font-medium">{activeDelivery.estimatedDelivery ? new Date(activeDelivery.estimatedDelivery).toLocaleString('en-IN') : 'Unavailable'}</p></div><div><p className="text-gray-500">Destination</p><p className="font-medium text-gray-900">{display(activeDelivery.deliveryLocation)}</p></div><div><p className="text-gray-500">Distance</p><p className="font-medium text-gray-900">{activeDelivery.distanceKm == null ? 'Unavailable' : `${activeDelivery.distanceKm} ${activeDelivery.distanceUnit || 'km'}`}</p></div><div><p className="text-gray-500">Delivery earnings</p><p className="font-semibold text-green-700">{money(activeDelivery.deliveryAmount)}</p></div></div><Link to={`/delivery/order-details/${activeDelivery.id}`} className="sa-button mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold md:w-auto">Open active delivery <FiArrowRight /></Link><div className="mt-4"><TimelineTracker order={activeDelivery} currentStatus={activeDelivery.status} isCod={activeDelivery.paymentMethod === 'COD'} paymentPaid={activeDelivery.paymentStatus === 'PAID'} /></div></div> : <div className="rounded-xl border border-dashed border-gray-300 bg-white p-5 text-center"><FiPackage className="mx-auto mb-2 text-gray-400" /><p className="font-semibold text-gray-800">No active delivery</p><p className="mt-1 text-sm text-gray-500">Accept an offer to start a delivery.</p></div>}</section>
      <section className="space-y-3"><h2 className="text-lg font-bold">Recent deliveries</h2>{recent.length ? <div className="op-delivery-grid">{recent.map(order => <DeliveryCard key={order.id} order={order} />)}</div> : <p className="op-panel p-5 text-sm text-gray-500">No deliveries yet.</p>}</section>
      {summary && <section className="op-panel p-5"><h2 className="text-lg font-bold mb-3">Delivery performance</h2><dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm"><div><dt>Total deliveries</dt><dd className="text-xl font-bold">{summary.totalDeliveries}</dd></div><div><dt>Successful</dt><dd className="text-xl font-bold">{summary.completedDeliveries}</dd></div><div><dt>Rejected offers</dt><dd className="text-xl font-bold">{summary.rejectedOffers ?? 'Unavailable'}</dd></div><div><dt>Failed / cancelled</dt><dd className="text-xl font-bold">{summary.failedDeliveries}</dd></div><div><dt>Offer acceptance rate</dt><dd className="text-xl font-bold">{summary.acceptanceRate == null ? 'Unavailable' : `${summary.acceptanceRate}%`}</dd></div><div><dt>Average delivery time</dt><dd className="text-xl font-bold">{summary.averageDeliveryMinutes == null ? 'Unavailable' : `${summary.averageDeliveryMinutes} min`}</dd></div></dl></section>}
    </div>
  );
};

export default DeliveryDashboard;
