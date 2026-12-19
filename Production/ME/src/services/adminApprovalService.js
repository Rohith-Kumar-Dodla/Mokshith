import api from './api';

const adminApprovalService = {
  getAll: async () => {
    const response = await api.get('/admin-approvals');
    return response.data;
  },

  getPending: async () => {
    const response = await api.get('/admin-approvals/pending');
    return response.data;
  },

  approve: async (id) => {
    const response = await api.patch(`/admin-approvals/${id}/approve`);
    return response.data;
  },

  reject: async (id, rejectionReason) => {
    const endpoint = `/admin-approvals/${id}/reject`;
    const response = rejectionReason ? await api.patch(endpoint, { rejectionReason }) : await api.patch(endpoint);
    return response.data;
  },
};

export default adminApprovalService;
