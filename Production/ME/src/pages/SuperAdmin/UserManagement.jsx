import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import { useSearchParams } from 'react-router-dom';
import {
  FiUsers,
  FiUserCheck,
  FiShoppingBag,
  FiTruck,
  FiBriefcase,
  FiSearch,
  FiPlus,
} from 'react-icons/fi';
import AdminApprovals from './AdminApprovals';
import Vendors from './Vendors';
import DeliveryPartners from './DeliveryPartners';
import OtherRoles from './OtherRoles';
import PageHeader from '../../components/superadmin/PageHeader';
import '../../pages/SuperAdmin/userManagement.css';
import SearchBar from '../../components/superadmin/SearchBar';
import FilterDropdown from '../../components/superadmin/FilterDropdown';
import DataTable from '../../components/superadmin/DataTable';
import StatusBadge from '../../components/superadmin/StatusBadge';
import Modal from '../../components/superadmin/Modal';
import adminService from '../../services/adminService';
import superAdminService from '../../services/superAdminService';

const SECTION_KEYS = [
  { key: 'approvals', label: 'User Approvals', icon: FiUserCheck },
  { key: 'admins', label: 'Admin Management', icon: FiUsers },
  { key: 'vendors', label: 'Vendor Management', icon: FiShoppingBag },
  { key: 'delivery', label: 'Delivery Partners', icon: FiTruck },
  { key: 'suppliers', label: 'Supplier Management', icon: FiBriefcase },
  { key: 'other-roles', label: 'Other Roles', icon: FiUsers },
];

const VALID_TABS = new Set(SECTION_KEYS.map((s) => s.key));

const formatDate = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const AdminManagement = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionLoading, setActionLoading] = useState(false);

  const loadAdmins = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const resp = await adminService.getUsers({ role: 'ADMIN' });
      const payload = resp?.data ?? resp;
      const users = Array.isArray(payload) ? payload : payload?.users || [];
      setAdmins(users.map((u) => ({
        id: u._id || u.id,
        name: u.name || '—',
        email: u.email || '—',
        phone: u.mobile || u.phone || '—',
        status: String(u.status || 'INACTIVE').toLowerCase(),
        createdAt: u.createdAt,
        lastLogin: u.lastLogin,
      })));
    } catch (err) {
      setError(getUserFacingErrorMessage(err, 'Failed to load admins'));
      setAdmins([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdmins();
  }, [loadAdmins]);

  const runAction = async (id, action) => {
    setActionLoading(true);
    setError('');
    try {
      if (action === 'activate') await adminService.updateUserStatus(id, 'ACTIVE');
      if (action === 'deactivate') await adminService.updateUserStatus(id, 'INACTIVE');
      await loadAdmins();
    } catch (err) {
      setError(getUserFacingErrorMessage(err, 'Action failed'));
    } finally {
      setActionLoading(false);
    }
  };

  const statusOptions = [
    { label: 'All Status', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' },
    { label: 'Pending', value: 'pending' },
  ];

  const filtered = useMemo(() => admins.filter((a) => {
    const matchesSearch = a.name.toLowerCase().includes(searchTerm.toLowerCase())
      || a.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  }), [admins, searchTerm, statusFilter]);

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'status',
      label: 'Status',
      render: (v) => <StatusBadge status={v} />,
    },
    {
      key: 'createdAt',
      label: 'Created Date',
      render: (v) => formatDate(v),
    },
    {
      key: 'lastLogin',
      label: 'Last Login',
      render: (v) => formatDate(v),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex items-center gap-2">
          {row.status !== 'active' ? (
            <button
              type="button"
              disabled={actionLoading}
              onClick={() => runAction(row.id, 'activate')}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 min-h-[44px]"
            >
              Activate
            </button>
          ) : (
            <button
              type="button"
              disabled={actionLoading}
              onClick={() => runAction(row.id, 'deactivate')}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-white bg-orange-600 rounded-lg hover:bg-orange-700 disabled:opacity-50 min-h-[44px]"
            >
              Deactivate
            </button>
          )}
          <button
            type="button"
            disabled
            title="Reset password (backend not exposed)"
            className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg opacity-60 cursor-not-allowed min-h-[44px]"
          >
            Reset Password
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Admin Management"
        subtitle="Create, view and manage admin accounts."
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <div className="flex-1">
            <SearchBar placeholder="Search admins..." value={searchTerm} onSearch={setSearchTerm} />
          </div>
          <FilterDropdown
            options={statusOptions}
            selected={statusFilter}
            onSelect={setStatusFilter}
            label="Filter"
            onClear={() => setStatusFilter('all')}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden p-4 sm:p-6">
        {loading ? (
          <p className="text-sm text-gray-500">Loading admins...</p>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-gray-500">No admins found.</p>
        ) : (
          <DataTable columns={columns} data={filtered} />
        )}
      </div>
    </div>
  );
};

const SupplierManagement = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionLoading, setActionLoading] = useState(false);

  const loadSuppliers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await superAdminService.getSuppliers({ page: 1, limit: 100, search: searchTerm || undefined, status: statusFilter });
      const payload = response?.data ?? response;
      setSuppliers(Array.isArray(payload) ? payload : payload?.suppliers || []);
    } catch (err) {
      setError(getUserFacingErrorMessage(err, 'Failed to load suppliers'));
      setSuppliers([]);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, statusFilter]);

  useEffect(() => { loadSuppliers(); }, [loadSuppliers]);

  const toggleStatus = async (supplier) => {
    const nextStatus = String(supplier.status).toUpperCase() === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    setActionLoading(true);
    setError('');
    try {
      await superAdminService.updateSupplierStatus(supplier._id || supplier.id, nextStatus);
      await loadSuppliers();
    } catch (err) {
      setError(getUserFacingErrorMessage(err, 'Unable to update supplier status'));
    } finally {
      setActionLoading(false);
    }
  };

  const rows = suppliers.filter((supplier) => {
    const needle = searchTerm.toLowerCase();
    return !needle || `${supplier.supplierName || ''} ${supplier.companyName || ''} ${supplier.contactPerson || ''} ${supplier.email || ''}`.toLowerCase().includes(needle);
  });

  const columns = [
    { key: 'supplierName', label: 'Supplier' },
    { key: 'companyName', label: 'Company' },
    { key: 'contactPerson', label: 'Contact' },
    { key: 'email', label: 'Email' },
    { key: 'status', label: 'Status', render: (value) => <StatusBadge status={String(value || 'INACTIVE').toLowerCase()} /> },
    { key: 'actions', label: 'Actions', render: (_, row) => <button type="button" disabled={actionLoading} onClick={() => toggleStatus(row)} className="min-h-[44px] rounded-lg border border-gray-200 px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-50">{String(row.status).toUpperCase() === 'ACTIVE' ? 'Deactivate' : 'Activate'}</button> },
  ];

  return (
    <div className="space-y-4">
      <PageHeader title="Supplier Management" subtitle="Manage supplier accounts linked to the existing Supplier records." />
      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      <div className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="flex-1"><SearchBar placeholder="Search suppliers..." value={searchTerm} onSearch={setSearchTerm} /></div>
        <FilterDropdown options={[{ label: 'All Status', value: 'all' }, { label: 'Active', value: 'ACTIVE' }, { label: 'Inactive', value: 'INACTIVE' }]} selected={statusFilter} onSelect={setStatusFilter} label="Filter" onClear={() => setStatusFilter('all')} />
      </div>
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">{loading ? <p className="text-sm text-gray-500">Loading suppliers...</p> : rows.length === 0 ? <p className="text-sm text-gray-500">No suppliers found.</p> : <DataTable columns={columns} data={rows} />}</div>
    </div>
  );
};


const UserManagement = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const initialSection = VALID_TABS.has(tabParam) ? tabParam : 'approvals';
  const [section, setSection] = useState(initialSection);
  const [mobileOpen, setMobileOpen] = useState(false);
  const contentRef = useRef(null);

  useEffect(() => {
    const next = searchParams.get('tab');
    if (VALID_TABS.has(next) && next !== section) {
      setSection(next);
    }
  }, [searchParams, section]);

  const selectSection = (key) => {
    setSection(key);
    const next = new URLSearchParams(searchParams);
    next.set('tab', key);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="min-h-[70vh] user-management">
      <div className="space-y-4">
        <header>
          <h1 className="text-xl font-semibold text-gray-900">User Management</h1>
          <p className="text-sm text-gray-500 mt-1">Manage all platform users from a single place.</p>
        </header>

        {/* Top navigation tabs */}
        <div className="mt-3">
          {/* Desktop & Tablet: grid layout */}
          <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-6 gap-3">
            {SECTION_KEYS.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => selectSection(s.key)}
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] ${
                  section === s.key ? 'bg-blue-600 text-white' : 'bg-white border border-gray-100 text-gray-700 hover:bg-gray-50'
                }`}
                aria-current={section === s.key ? 'page' : undefined}
              >
                <s.icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                <span className="truncate">{s.label}</span>
              </button>
            ))}
          </div>

          {/* Mobile: 2x2 grid (avoids horizontal overflow and improves touch targets) */}
          <div className="sm:hidden px-4">
            <div className="grid grid-cols-2 gap-3">
              {SECTION_KEYS.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => selectSection(s.key)}
                  className={`w-full inline-flex items-center justify-center gap-2 px-3 py-3 rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] ${
                    section === s.key ? 'bg-blue-600 text-white' : 'bg-white border border-gray-100 text-gray-700'
                  }`}
                  aria-current={section === s.key ? 'page' : undefined}
                >
                  <s.icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                  <span className="text-sm">{s.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Selected section content */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden p-4 sm:p-6 transition-all">
          <div className="table-wrapper -mx-4 sm:-mx-0 px-4 sm:px-0" ref={contentRef}>
            <div key={section} className="transition-opacity duration-300 ease-in-out">
              {section === 'approvals' && <AdminApprovals />}
              {section === 'admins' && <AdminManagement />}
              {section === 'vendors' && <Vendors />}
              {section === 'delivery' && <DeliveryPartners />}
              {section === 'suppliers' && <SupplierManagement />}
              {section === 'other-roles' && <OtherRoles />}
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={mobileOpen} onClose={() => setMobileOpen(false)} title="Quick Actions">
        <div className="space-y-3">
          <button type="button" className="w-full inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg min-h-[44px]">
            <FiPlus />
            Create Admin
          </button>
          <button type="button" className="w-full inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg min-h-[44px]">
            <FiSearch />
            Search Users
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default UserManagement;

