import api from './api';

const adminService = {
  getOperationsDashboard: async (params, signal) => (await api.get('/admin/operations-dashboard', { params, signal })).data.data,
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },

  getUsers: async (params = {}, signal) => {
    const response = await api.get('/admin/users', { params, signal });
    return response.data;
  },

  updateUserStatus: async (userId, status) => {
    const response = await api.patch(`/admin/users/${userId}`, { status });
    return response.data;
  },
  deleteUser: async (id) => (await api.delete(`/users/${id}`)).data,
  updateVendorContact: async (id, data) => (await api.patch(`/admin/users/${id}/vendor-contact`, data)).data,

  approveUser: async (userId) => {
    const response = await api.post(`/admin/approve/${userId}`);
    return response.data;
  },

  rejectUser: async (userId) => {
    const response = await api.post(`/admin/reject/${userId}`);
    return response.data;
  },
};

export default adminService;
