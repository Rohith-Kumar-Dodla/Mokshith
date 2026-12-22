import { useCallback, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageHeader from '../../components/superadmin/PageHeader';
import SearchBar from '../../components/superadmin/SearchBar';
import FilterDropdown from '../../components/superadmin/FilterDropdown';
import SupplierSummaryCard from '../SuperAdmin/SupplierSummaryCard';
import superAdminService from '../../services/superAdminService';
import { useOperationsResource } from '../../components/superadmin/OperationsView';
import { mapSupplierListResponse } from '../../utils/supplierMapper';

const statusOptions = [
  { label: 'All Status', value: 'all' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Approved', value: 'APPROVED' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Inactive', value: 'INACTIVE' },
];

export default function SupplierNetwork() {
  const [params] = useSearchParams();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(params.get('status') || 'all');
  const [page, setPage] = useState(1);
  const load = useCallback(async () => mapSupplierListResponse(await superAdminService.getSuppliers({
    page, limit: 10, search: search || undefined, status,
  })), [page, search, status]);
  const { data: result, loading, error, refresh: loadSuppliers } = useOperationsResource(load, 'Unable to load suppliers.');
  function changeStatus(value) {
    setPage(1);
    setStatus(value);
  }

  return (
    <div className="min-w-0 space-y-6">
      <PageHeader title="Suppliers" subtitle="View and manage suppliers across the network."
        actions={<Link className="sa-button" to="/super-admin/user-management?tab=suppliers&action=add">Add Supplier</Link>} />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="min-w-0 flex-1"><SearchBar placeholder="Search suppliers..." value={search} onSearch={value => { setPage(1); setSearch(value); }} /></div>
        <div className="flex flex-wrap gap-3">
          <FilterDropdown label="Status" options={statusOptions} selected={status} onSelect={changeStatus} onClear={() => changeStatus('all')} />
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>{error}</p>
          <button type="button" onClick={loadSuppliers} className="mt-3 rounded-lg border border-red-300 px-3 py-2 font-medium hover:bg-red-100">Retry</button>
        </div>
      )}

      {loading ? (
        <div role="status" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" aria-label="Loading suppliers">
          {[1, 2, 3, 4].map((key) => <div key={key} className="h-56 animate-pulse rounded-xl border border-gray-100 bg-white" />)}
        </div>
      ) : !error && result.suppliers.length === 0 ? (
        <div className="op-panel p-8 text-center"><h2 className="font-semibold text-gray-900">No suppliers found</h2><p className="mt-2 text-sm text-gray-500">Suppliers associated with the platform will appear here.</p></div>
      ) : !error && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {result.suppliers.map((supplier) => (
            <SupplierSummaryCard key={supplier.id} supplier={supplier} />
          ))}
        </div>
      )}

      {result?.pages > 1 && <nav aria-label="Supplier pagination" className="flex items-center justify-end gap-3"><button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded-lg border px-3 py-2 text-sm disabled:opacity-50">Previous</button><span className="text-sm text-gray-600">Page {result.page} of {result.pages}</span><button type="button" disabled={page >= result.pages} onClick={() => setPage((value) => value + 1)} className="rounded-lg border px-3 py-2 text-sm disabled:opacity-50">Next</button></nav>}
    </div>
  );
}
