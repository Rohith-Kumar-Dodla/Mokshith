import api from './api';

const unwrap = (response) => response?.data?.data ?? response?.data ?? response;
const cleanParams = (params = {}) => Object.fromEntries(
  Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ''),
);
export default {
  listQueue: async (params = {}, signal) => unwrap(await api.get('/supplier-allocations', { params: cleanParams(params), signal })),
  getMetrics: async () => unwrap(await api.get('/supplier-allocations/metrics')),
  getForOrder: async (orderId, signal) => unwrap(await api.get(`/supplier-allocations/order/${orderId}`, { signal })),
  allocate: async (payload) => unwrap(await api.post('/supplier-allocations', payload)),
  change: async (id, payload) => unwrap(await api.patch(`/supplier-allocations/${id}`, payload)),
  createRequests: async (customerOrderId) => unwrap(await api.post('/supplier-allocations/requests', { customerOrderId })),
  sendWhatsApp: async (id, { draftOnly } = {}) => unwrap(await api.post(`/supplier-orders/${id}/send-whatsapp`, null, { params: { draftOnly } })),
  markWhatsAppOpened: async (id) => unwrap(await api.post(`/supplier-orders/${id}/whatsapp-opened`)),
  sendEmail: async (id) => unwrap(await api.post(`/supplier-orders/${id}/send-email`)),
  composeEmail: async (id) => unwrap(await api.post(`/supplier-orders/${id}/compose-email`)),
  recordCommunicationFailure: async (id, body) => unwrap(await api.post(`/supplier-orders/${id}/communication-failure`, body)),
  receive: async (id, payload, evidence) => {
    let body = payload;
    if (evidence) {
      body = new FormData();
      body.append('payload', JSON.stringify(payload));
      body.append('evidence', evidence);
    }
    return unwrap(await api.post(`/supplier-orders/${id}/receipts`, body));
  },
  getReceiptEvidence: async (id, evidenceId) => (await api.get(
    `/supplier-orders/${id}/receipt-evidence/${evidenceId}`, { responseType: 'blob' },
  )).data,
};
