import Wishlist from './wishlist.model.js';

export const findByUser = (userId) =>
  Wishlist.findOne({ userId }).populate('items.productId');

export async function findByUserPage(userId, { skip, limit }) {
  const [result] = await Wishlist.aggregate([
    { $match: { userId: Wishlist.schema.path('userId').cast(userId) } },
    { $project: { items: { $slice: ['$items', skip, limit] }, total: { $size: '$items' } } },
  ]);
  return result || { items: [], total: 0 };
}

export const findProductIds = (userId) => Wishlist.findOne({ userId }).select('items.productId').lean();

export const createWishlist = (data) => Wishlist.create(data);

export const updateWishlist = (userId, data) =>
  Wishlist.findOneAndUpdate({ userId }, data, { new: true });
