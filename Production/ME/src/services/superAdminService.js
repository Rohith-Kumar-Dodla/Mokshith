import api from './api';

const unwrap = (response) => response?.data ?? response;

const superAdminService = {
  getHealth: async ({ signal } = {}) => {
    const response = await api.get('/super-admin/monitoring', { signal, timeout: 8000 });
    return response.data?.data ?? response.data;
  },
  getDeleteRequests: async (params = {}) => unwrap(await api.get('/delete-requests', { params })),
  getDeleteRequest: async (id) => unwrap(await api.get(`/delete-requests/${id}`)),
  createDeleteRequest: async (data) => unwrap(await api.post('/delete-requests', data)),
  approveDeleteRequest: async (id) => unwrap(await api.patch(`/delete-requests/${id}/approve`)),
  rejectDeleteRequest: async (id, rejectionReason) => unwrap(await api.patch(`/delete-requests/${id}/reject`, { rejectionReason })),
  getTransactions: async (params = {}) => unwrap(await api.get('/super-admin/transactions', { params })),
  getReportAnalysis: async (params = {}) => unwrap(await api.get('/super-admin/report-analysis', { params })),
  getCompanyDocuments: async (params = {}) => unwrap(await api.get('/super-admin/company-documents', { params })),
  uploadCompanyDocument: async (formData) => unwrap(await api.post('/super-admin/company-documents', formData, { headers: { 'Content-Type': 'multipart/form-data' } })),
  updateCompanyDocument: async (id, formData) => unwrap(await api.patch(`/super-admin/company-documents/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })),
  downloadCompanyDocument: async (id) => api.get(`/super-admin/company-documents/${id}/file`, { responseType: 'blob' }),
  archiveCompanyDocument: async (id) => unwrap(await api.delete(`/super-admin/company-documents/${id}`)),
  getInternalStaff: async (params = {}) => unwrap(await api.get('/super-admin/internal-staff', { params })),
  createInternalStaff: async (payload) => unwrap(await api.post('/super-admin/internal-staff', payload)),
  updateInternalStaff: async (id, payload) => unwrap(await api.patch(`/super-admin/internal-staff/${id}`, payload)),
  getSupplierAllocationMetrics: async () => {
    const response = await api.get('/supplier-allocations/metrics');
    return unwrap(response);
  },
  getSupplierNetworkDashboard: async () => unwrap(await api.get('/super-admin/supplier-network/dashboard')),
  getSupplierNetworkProducts: async (params = {}) => unwrap(await api.get('/super-admin/supplier-network/products', { params })),
  getSupplierNetworkCategories: async (params = {}) => unwrap(await api.get('/super-admin/supplier-network/categories', { params })),
  getSupplierDashboardSettings: async () => unwrap(await api.get('/super-admin/supplier-network/settings')),
  updateSupplierDashboardSettings: async (payload) => unwrap(await api.patch('/super-admin/supplier-network/settings', payload)),
  getStats: async () => {
    const response = await api.get('/super-admin/stats');
    return unwrap(response);
  },

  getMetrics: async () => {
    const response = await api.get('/super-admin/metrics');
    return unwrap(response);
  },

  getAuditLogs: async (params = {}) => {
    const response = await api.get('/super-admin/audit-logs', { params });
    return unwrap(response);
  },

  getUsers: async () => {
    const response = await api.get('/super-admin/users');
    return unwrap(response);
  },

  getAdmins: async (params = {}) => {
    const response = await api.get('/super-admin/admins', { params });
    return unwrap(response);
  },

  createAdmin: async (payload) => {
    const response = await api.post('/super-admin/admins', payload);
    return unwrap(response);
  },

  updateAdmin: async (id, payload) => {
    const response = await api.patch(`/super-admin/admins/${id}`, payload);
    return unwrap(response);
  },

  deleteAdmin: async (id) => {
    const response = await api.delete(`/super-admin/admins/${id}`);
    return unwrap(response);
  },

  getDeliveryAgents: async (params = {}) => {
    const response = await api.get('/super-admin/delivery-agents', { params });
    return unwrap(response);
  },

  createDeliveryAgent: async (payload) => {
    const response = await api.post('/super-admin/delivery-agents', payload);
    return unwrap(response);
  },
  createSupplierAccount: async (payload) => {
    const response = await api.post('/super-admin/suppliers/onboard', payload);
    return unwrap(response);
  },

  updateDeliveryAgent: async (id, payload) => {
    const response = await api.patch(`/super-admin/delivery-agents/${id}`, payload);
    return unwrap(response);
  },

  deleteDeliveryAgent: async (id) => {
    const response = await api.delete(`/super-admin/delivery-agents/${id}`);
    return unwrap(response);
  },

  getConfig: async () => {
    const response = await api.get('/super-admin/config');
    return unwrap(response);
  },

  updateConfig: async (payload) => {
    const response = await api.post('/super-admin/config', payload);
    return unwrap(response);
  },
  updatePlatformConfig: async (payload) => unwrap(await api.patch('/super-admin/config/platform', payload)),

  getSuppliers: async (params = {}) => {
    const response = await api.get('/super-admin/suppliers', { params });
    return unwrap(response);
  },

  getSupplier: async (id) => {
    const response = await api.get(`/super-admin/suppliers/${id}`);
    return unwrap(response);
  },

  createSupplier: async (payload) => {
    const response = await api.post('/super-admin/suppliers', payload);
    return unwrap(response);
  },

  updateSupplier: async (id, payload) => {
    const response = await api.patch(`/super-admin/suppliers/${id}`, payload);
    return unwrap(response);
  },
  deleteSupplier: async (id) => unwrap(await api.delete(`/super-admin/suppliers/${id}`)),

  updateSupplierStatus: async (id, status) => {
    const response = await api.patch(`/super-admin/suppliers/${id}/status`, { status });
    return unwrap(response);
  },

  getSupplierProducts: async (supplierId, params = {}) => {
    const response = await api.get(`/super-admin/suppliers/${supplierId}/products`, { params });
    return unwrap(response);
  },

  getSupplierCategories: async (supplierId, params = {}) => {
    const response = await api.get(`/super-admin/suppliers/${supplierId}/categories`, { params });
    return unwrap(response);
  },

  getSupplierCategoryProducts: async (supplierId, categoryId, params = {}) => {
    const response = await api.get(
      `/super-admin/suppliers/${supplierId}/categories/${categoryId}/products`,
      { params }
    );
    return unwrap(response);
  },

  createSupplierCategoryProduct: async (supplierId, categoryId, payload) => {
    const response = await api.post(`/super-admin/suppliers/${supplierId}/categories/${categoryId}/products`, payload);
    return unwrap(response);
  },

  updateSupplierCategoryProduct: async (supplierId, categoryId, mappingId, payload) => {
    const response = await api.patch(`/super-admin/suppliers/${supplierId}/categories/${categoryId}/products/${mappingId}`, payload);
    return unwrap(response);
  },

  removeSupplierCategoryProduct: async (supplierId, categoryId, mappingId) => {
    const response = await api.delete(`/super-admin/suppliers/${supplierId}/categories/${categoryId}/products/${mappingId}`);
    return unwrap(response);
  },

  createSupplierCategory: async (supplierId, payload) => {
    const response = await api.post(`/super-admin/suppliers/${supplierId}/categories`, payload);
    return unwrap(response);
  },

  updateSupplierCategoryStatus: async (supplierId, mappingId, status) => {
    const response = await api.patch(
      `/super-admin/suppliers/${supplierId}/categories/${mappingId}/status`,
      { status }
    );
    return unwrap(response);
  },

  getCategories: async () => {
    const response = await api.get('/super-admin/categories');
    return unwrap(response);
  },

  getSupplierProduct: async (supplierId, mappingId) => {
    const response = await api.get(`/super-admin/suppliers/${supplierId}/products/${mappingId}`);
    return unwrap(response);
  },

  createSupplierProduct: async (supplierId, payload) => {
    const response = await api.post(`/super-admin/suppliers/${supplierId}/products`, payload);
    return unwrap(response);
  },

  updateSupplierProduct: async (supplierId, mappingId, payload) => {
    const response = await api.patch(`/super-admin/suppliers/${supplierId}/products/${mappingId}`, payload);
    return unwrap(response);
  },

  updateSupplierProductStatus: async (supplierId, mappingId, status) => {
    const response = await api.patch(
      `/super-admin/suppliers/${supplierId}/products/${mappingId}/status`,
      { status }
    );
    return unwrap(response);
  },

  updateSupplierProductPrice: async (supplierId, mappingId, price) => {
    const response = await api.patch(
      `/super-admin/suppliers/${supplierId}/products/${mappingId}/price`,
      { price }
    );
    return unwrap(response);
  },

  removeSupplierProduct: async (supplierId, mappingId) => {
    const response = await api.delete(`/super-admin/suppliers/${supplierId}/products/${mappingId}`);
    return unwrap(response);
  },

  getSupplierProductPriceHistory: async (supplierId, mappingId, params = {}) => {
    const response = await api.get(
      `/super-admin/suppliers/${supplierId}/products/${mappingId}/price-history`,
      { params }
    );
    return unwrap(response);
  },

  searchSupplierProducts: async (supplierId, params = {}) => {
    const response = await api.get(`/super-admin/suppliers/${supplierId}/products/search`, { params });
    return unwrap(response);
  },

  getSupplierComparison: async (productId) => {
    const response = await api.get(`/super-admin/products/${productId}/supplier-comparison`);
    return unwrap(response);
  },

  getProcurementDemand: async (params = {}) => {
    const response = await api.get('/super-admin/procurement/demand', { params });
    return unwrap(response);
  },

  getProcurementPlanByDate: async (date) => {
    const response = await api.get('/super-admin/procurement/plans', { params: { date } });
    return unwrap(response);
  },

  createProcurementPlan: async (date) => {
    const response = await api.post('/super-admin/procurement/plans', { date });
    return unwrap(response);
  },

  getProcurementPlan: async (id) => {
    const response = await api.get(`/super-admin/procurement/plans/${id}`);
    return unwrap(response);
  },

  updateProcurementPlan: async (id, payload) => {
    const response = await api.patch(`/super-admin/procurement/plans/${id}`, payload);
    return unwrap(response);
  },

  confirmProcurementPlan: async (id) => {
    const response = await api.post(`/super-admin/procurement/plans/${id}/confirm`);
    return unwrap(response);
  },

  cancelProcurementPlan: async (id) => {
    const response = await api.post(`/super-admin/procurement/plans/${id}/cancel`);
    return unwrap(response);
  },

  getProcurementPlanSupplierOptions: async (planId, productId) => {
    const response = await api.get(
      `/super-admin/procurement/plans/${planId}/products/${productId}/suppliers`
    );
    return unwrap(response);
  },

  getDemandProductSupplierAllocation: async (date, productId) => {
    const response = await api.get(
      `/super-admin/procurement/demand/${date}/products/${productId}/suppliers`
    );
    return unwrap(response);
  },

  listPurchaseRequests: async (params = {}) => {
    const response = await api.get('/super-admin/procurement/purchase-requests', { params });
    return unwrap(response);
  },

  getPurchaseRequest: async (id) => {
    const response = await api.get(`/super-admin/procurement/purchase-requests/${id}`);
    return unwrap(response);
  },

  createPurchaseRequest: async (payload) => {
    const response = await api.post('/super-admin/procurement/purchase-requests', payload);
    return unwrap(response);
  },

  updatePurchaseRequest: async (id, payload) => {
    const response = await api.patch(`/super-admin/procurement/purchase-requests/${id}`, payload);
    return unwrap(response);
  },

  submitPurchaseRequest: async (id, payload = {}) => {
    const response = await api.patch(`/super-admin/procurement/purchase-requests/${id}/submit`, payload);
    return unwrap(response);
  },

  cancelPurchaseRequest: async (id) => {
    const response = await api.patch(`/super-admin/procurement/purchase-requests/${id}/cancel`);
    return unwrap(response);
  },

  acknowledgePurchaseRequest: async (id, payload) => {
    const response = await api.patch(
      `/super-admin/procurement/purchase-requests/${id}/acknowledge`,
      payload
    );
    return unwrap(response);
  },

  receivePurchaseRequest: async (id, payload) => {
    const response = await api.patch(
      `/super-admin/procurement/purchase-requests/${id}/receive`,
      payload
    );
    return unwrap(response);
  },
};

export default superAdminService;
