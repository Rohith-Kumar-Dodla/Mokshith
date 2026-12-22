import api from './api';

const data = (response) => response.data?.data ?? response.data;
export default {
  products: async (params) => data(await api.get('/procurement-catalog/products', { params })),
  createProduct: async (payload) => data(await api.post('/procurement-catalog/products', payload)),
  category: async (id) => data(await api.get(`/procurement-catalog/categories/${id}`)),
  createCategory: async (payload) => data(await api.post('/procurement-catalog/categories', payload)),
  staffProducts: async (params, signal) => data(await api.get('/staff-catalog/products', { params, signal })),
  staffProduct: async (id, signal) => data(await api.get(`/staff-catalog/products/${id}`, { signal })),
  previewCommercial: async (payload) => data(await api.post('/staff-catalog/products/preview', payload)),
  saveCommercial: async (id, payload) => data(await api.patch(`/staff-catalog/products/${id}`, payload)),
  saveIdentity: async (id, payload, file) => {
    if (!file) return data(await api.patch(`/staff-catalog/products/${id}/identity`, payload));
    const form = new FormData();
    Object.entries(payload).forEach(([key, value]) => form.append(key, value));
    form.append('image', file);
    return data(await api.patch(`/staff-catalog/products/${id}/identity`, form));
  },
  removeProduct: async (id, version) => data(await api.delete(`/products/${id}`, { params: { permanent: 'true', version } })),
  drafts: async (params) => data(await api.get('/staff-catalog/drafts', { params })),
  configure: async (id, payload) => data(await api.patch(`/staff-catalog/drafts/${id}`, payload)),
  publishCategory: async (id) => data(await api.patch(`/staff-catalog/categories/${id}/publish`)),
};
