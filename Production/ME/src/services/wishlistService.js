import api from './api';

const wishlistService = {
  getWishlist: async (params) => {
    const response = await (params ? api.get('/wishlist', { params }) : api.get('/wishlist'));
    return response.data;
  },

  addToWishlist: async (productId) => {
    const response = await api.post('/wishlist/add', { productId });
    return response.data;
  },

  removeFromWishlist: async (productId) => {
    const response = await api.delete(`/wishlist/remove/${productId}`);
    return response.data;
  },

  clearWishlist: async () => {
    const response = await api.delete('/wishlist/clear');
    return response.data;
  },
};

export default wishlistService;
