import Cart from './cart.model.js';

export const findCartByUser = async (userId) =>
  Cart.findOne({ userId })
    .populate({
      path: 'items.productId',
      select: 'name price gst stock moq minOrderQty image imageUrl imagePublicId categoryId isActive bulkPricing unit packSize catalogScope',
      populate: { path: 'categoryId', select: 'name isActive procurementOnly' },
    });

export const createCart = async (data) => Cart.create(data);

export const updateCart = async (userId, data) =>
  Cart.findOneAndUpdate({ userId }, data, { new: true });
