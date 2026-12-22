import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiCalendar, FiDollarSign, FiInfo } from 'react-icons/fi';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import useDelivery from '../../hooks/useDelivery';

const money = (value) => value != null && Number.isFinite(Number(value)) ? `₹${Number(value).toLocaleString('en-IN')}` : 'Unavailable';

const Earnings = () => {
  const { history, analytics, analyticsError, loading, error } = useDelivery();
  const backend = analytics?.backend || {};
  const dailyEarnings = backend.earningsByDay?.slice(-30) || [];
  const earned = history.filter(item => item.status === 'delivered' || item.status === 'completed');
  const cards = [
    ['Today', backend.todayEarnings ?? analytics?.today?.todaysEarnings, FiDollarSign],
    ['This Week', backend.weekEarnings ?? analytics?.today?.weeklyEarnings, FiCalendar],
    ['This Month', backend.monthEarnings, FiCalendar],
    ['Total Earnings', backend.totalEarnings, FiDollarSign],
  ];

  if (loading && !analytics) return <div className="space-y-4"><div className="h-8 w-1/2 animate-pulse rounded bg-gray-200" /><div className="h-32 animate-pulse rounded-xl bg-gray-200" /></div>;
  if (error) return <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>;

  return <div className="op-page">
    <header><h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Earnings</h1><p className="mt-1 text-sm text-gray-600">Server-authoritative delivery earnings only.</p></header>
    {analyticsError ? <p role="alert" className="text-sm text-red-700">{analyticsError}</p> : (
      <div className="op-metric-grid">{cards.map(([label, value, Icon]) => <div key={label} className="op-panel p-4 sm:p-5"><div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-green-600"><Icon /></div><p className="text-sm text-gray-600">{label}</p><p className="mt-1 text-2xl font-bold text-gray-900">{money(value)}</p></div>)}</div>
    )}
    <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800"><FiInfo className="mt-0.5 shrink-0" /><p>Every delivery-level amount below comes from the stored delivery amount. Missing values are shown as unavailable and are not estimated from the order total.</p></div>
    {backend.earningsUnavailableCount > 0 ? <p className="text-sm text-amber-700">{backend.earningsUnavailableCount} historical delivery amount(s) are unavailable.</p> : null}
    {dailyEarnings.length > 0 && <section className="op-panel p-4 sm:p-5"><h2 className="text-lg font-bold">Daily earnings</h2><p className="text-sm text-gray-600 mb-4">Last 30 days with recorded delivery earnings</p><div className="h-64 min-w-0"><ResponsiveContainer width="100%" height="100%"><BarChart data={dailyEarnings}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="date" tickFormatter={date => date.slice(5)} tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip formatter={value => [money(value), 'Earnings']} /><Bar dataKey="amount" fill="#2563eb" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></section>}
    <section className="op-panel p-4 sm:p-5"><div className="mb-4 flex items-center justify-between gap-3"><div><h2 className="text-lg font-bold text-gray-900">Delivery-level earnings</h2><p className="text-sm text-gray-600">Completed deliveries and agreed fees.</p></div><Link to="/delivery/history" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600">History <FiArrowRight /></Link></div>{earned.length === 0 ? <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">No delivery earnings available yet.</div> : <div className="divide-y divide-gray-100">{earned.slice(0, 20).map((item) => <div key={item.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold text-gray-900">{item.orderRef || item.id}</p><p className="text-sm text-gray-600">{item.vendor} · {item.completedAt ? new Date(item.completedAt).toLocaleDateString('en-IN') : 'Date unavailable'}</p></div><p className="font-semibold text-green-700">{money(item.deliveryAmount)} <span className="block text-xs font-normal text-gray-500">{item.distanceKm == null ? 'Distance unavailable' : `${item.distanceKm} ${item.distanceUnit || 'km'}`}</span></p></div>)}</div>}</section>
  </div>;
};

export default Earnings;
